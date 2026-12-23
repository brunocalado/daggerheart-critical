/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { CriticalSettingsManager } from "./critical-settings-manager.js";

/**
 * The entry an event plays: one aimed at this user or adversary, then one for a tag the adversary has, then one for
 * all of them, then the default entry.
 * @param {object} event
 * @param {"duality"|"adversary"} event.type
 * @param {string} event.trigger     One of the values of CriticalConfiguration#getRollTypes.
 * @param {string} [event.targetId]  The id of the user, or of the adversary's actor.
 * @param {string[]} [event.tags]    The slugs of the adversary's tags.
 * @returns {CriticalConfiguration|null}
 */
export function findConfiguration({ type, trigger, targetId, tags = [] }) {
    const isAdversary = type === "adversary";
    const entries = CriticalSettingsManager.getConfigurations().filter(c =>
        c.type === (isAdversary ? "Adversary" : "Player Character") && c.getRollTypes().includes(trigger));
    // Entries store the adversary's UUID; the chat speaker carries only the actor id.
    const target = c => (isAdversary ? c.adversaryId?.split(".").pop() : c.userId) || "all";
    const custom = entries.filter(c => !c.isDefault);
    return custom.find(c => target(c) === targetId)
        ?? custom.find(c => target(c) === "all" && tags.includes(c.adversaryTag))
        ?? custom.find(c => target(c) === "all" && !c.adversaryTag)
        ?? entries.find(c => c.isDefault)
        ?? null;
}
