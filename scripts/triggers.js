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

export function registerTriggers() {
    Hooks.on("createChatMessage", onCreateMessage);
    Hooks.on("diceSoNiceRollComplete", onDiceComplete);
    Hooks.on("preUpdateChatMessage", onPreUpdateMessage);
    Hooks.on("updateChatMessage", onUpdateMessage);
    Hooks.on("updateActor", onUpdateActor);
    // The system fires this once on every client: locally for the starter, through its socket for everyone else.
    Hooks.on(CONFIG.DH.HOOKS.hooksConfig.tagTeamStart, onTagTeamStart);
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

function onTagTeamStart({ partyId } = {}) {
    const tagTeam = game.actors.get(partyId)?.system.tagTeam;
    if (!tagTeam?.initiator || Object.keys(tagTeam.members).length < 2) return;
    triggerForCharacter("tagteamopen", tagTeam.initiator.memberId);
}
