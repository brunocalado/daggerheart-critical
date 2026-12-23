/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { findConfiguration } from "./configuration-matcher.js";
import { MODULE_ID } from "./constants.js";
import { playEffect } from "./effect-player.js";
import { logDebug } from "./helpers.js";

/** Messages whose effect waits for the Dice So Nice animation to finish. */
const pendingMessages = new Set();

/** Level ups already played, because the system may update the same level data more than once. */
const recentLevelUps = new Set();

/** How long to wait, in milliseconds, for a party update that a GM client has to make. */
const PARTY_DATA_TIMEOUT = 5000;

export function registerTriggers() {
    Hooks.on("createChatMessage", onCreateMessage);
    Hooks.on("diceSoNiceRollComplete", onDiceComplete);
    Hooks.on("preUpdateChatMessage", onPreUpdateMessage);
    Hooks.on("updateChatMessage", onUpdateMessage);
    Hooks.on("updateActor", onUpdateActor);
    // The system fires this once on every client: locally for the starter, through its socket for everyone else.
    Hooks.on(CONFIG.DH.HOOKS.hooksConfig.tagTeamStart, onTagTeamStart);
    Hooks.on(CONFIG.DH.HOOKS.hooksConfig.groupRollStart, onGroupRollStart);
}

function play({ type, trigger, targetId, tags, user }) {
    const config = findConfiguration({ type, trigger, targetId, tags });
    logDebug("Trigger:", { type, trigger, targetId, tags, config });
    if (config) playEffect({ type, configId: config.id, user });
}

/** Plays a chat roll's trigger: aimed at the adversary that rolled, or at the message's author. */
function triggerForMessage(message, trigger) {
    const user = message.author;
    if (message.type === "adversaryRoll") {
        // A roll that came from no action, such as a reaction, has no action actor.
        const adversary = message.system.actionActor ?? message.speakerActor;
        const tags = Object.keys(adversary?.system.tags ?? {});
        play({ type: "adversary", trigger, targetId: message.speaker.actor, tags, user });
    } else play({ type: "duality", trigger, targetId: user?.id, user });
}

/** Plays a party trigger on every client, aimed at the player whose character is `actorId`. */
function triggerForCharacter(trigger, actorId) {
    const user = game.users.find(u => !u.isGM && u.character?.id === actorId);
    play({ type: "duality", trigger, targetId: user?.id, user });
}

/** The trigger a chat roll answers to, or null. */
function getRollTrigger(messageType, roll) {
    if (roll?.isCritical) return roll.options.actionType ?? "action";
    if (messageType === "adversaryRoll" && roll?.d20.total === 1) return "fumble";
    return null;
}

function onCreateMessage(message) {
    const trigger = getRollTrigger(message.type, message.system?.roll);
    if (!trigger) return;
    if (game.modules.get("dice-so-nice")?.active) pendingMessages.add(message.id);
    else triggerForMessage(message, trigger);
}

function onDiceComplete(messageId) {
    if (!pendingMessages.delete(messageId)) return;
    const message = game.messages.get(messageId);
    const trigger = getRollTrigger(message?.type, message?.system?.roll);
    if (trigger) triggerForMessage(message, trigger);
}

/** A reroll rewrites the message's rolls. Sends the outcome it replaces to every client with the update. */
function onPreUpdateMessage(message, changes, options) {
    if (!("rolls" in changes) || !message.system?.roll) return;
    // The system rerolls a single die on the live roll before saving it, so only the source still has the old result.
    const previous = foundry.dice.Roll.fromJSON(message.toObject().rolls[0]);
    options[MODULE_ID] = { previousTrigger: getRollTrigger(message.type, previous) };
}

/** Plays a reroll that changed the outcome. The system updates the message only after its own dice animation. */
function onUpdateMessage(message, changes, options) {
    if (!("rolls" in changes)) return;
    const trigger = getRollTrigger(message.type, message.system?.roll);
    if (trigger && trigger !== options[MODULE_ID]?.previousTrigger) triggerForMessage(message, trigger);
}

/** A level up plays only for the player of the character that leveled up. */
function onUpdateActor(actor, changes) {
    if (!changes.system?.levelData?.level) return;
    if (game.user.isGM || actor.id !== game.user.character?.id) return;

    const { current, changed } = actor.system.levelData.level;
    const key = `${actor.id}-${changed}`;
    if (changed <= current || recentLevelUps.has(key)) return;
    recentLevelUps.add(key);
    setTimeout(() => recentLevelUps.delete(key), 5000);

    play({ type: "duality", trigger: "levelup", targetId: game.user.id });
}

/**
 * Resolves with what `read` returns for the party, waiting for its update when needed. A player's start fires the system
 * hook before the GM's client has saved the party, so the data may arrive after the hook. Without a GM it never comes.
 * @param {Actor} party
 * @param {(party: Actor) => string|null|undefined|false} read
 * @returns {Promise<string|null>}
 */
function waitForPartyData(party, read) {
    const ready = read(party);
    if (ready) return Promise.resolve(ready);
    return new Promise(resolve => {
        const finish = data => {
            clearTimeout(timer);
            Hooks.off("updateActor", hookId);
            resolve(data);
        };
        const hookId = Hooks.on("updateActor", actor => {
            const data = actor.id === party.id && read(actor);
            if (data) finish(data);
        });
        const timer = setTimeout(() => finish(null), PARTY_DATA_TIMEOUT);
    });
}

async function onTagTeamStart({ partyId } = {}) {
    const party = game.actors.get(partyId);
    if (!party) return;
    const initiatorId = await waitForPartyData(party, ({ system: { tagTeam } }) =>
        Object.keys(tagTeam.members).length >= 2 && tagTeam.initiator?.memberId);
    if (initiatorId) triggerForCharacter("tagteamopen", initiatorId);
}

async function onGroupRollStart({ partyId } = {}) {
    const party = game.actors.get(partyId);
    if (!party) return;
    const leaderId = await waitForPartyData(party, ({ system }) => system.groupRoll.leader?.id);
    if (leaderId) triggerForCharacter("grouprollopen", leaderId);
}
