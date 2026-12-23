/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

/** Every trigger type: which kind of entry offers it, and the events it answers to. The keys are stored in worlds. */
export const TRIGGER_TYPES = {
    "Action and Reaction": { for: ["Player Character", "Adversary"], events: ["action", "reaction"] },
    "Only Action": { for: ["Player Character", "Adversary"], events: ["action"] },
    "Only Reaction": { for: ["Player Character", "Adversary"], events: ["reaction"] },
    "Fumble": { for: ["Adversary"], events: ["fumble"] },
    "Level Up": { for: ["Player Character"], events: ["levelup"] },
    "Tag Team Open": { for: ["Player Character"], events: ["tagteamopen"] },
    "Group Roll Open": { for: ["Player Character"], events: ["grouprollopen"] }
};

/**
 * Critical Configuration Data Model
 * Represents a single critical configuration entry
 */
export class CriticalConfiguration {
    constructor(data = {}) {
        this.id = data.id || foundry.utils.randomID();
        this.name = data.name || "New Critical";
        this.type = data.type || "Player Character";
        this.triggerType = data.triggerType || "Action and Reaction";
        this.userId = data.userId || "all";
        this.adversaryId = data.adversaryId || null;
        /** The slug of a Daggerheart tag. Narrows an entry for all adversaries, so it only counts without an adversaryId. */
        this.adversaryTag = data.adversaryTag || "";
        this.isDefault = data.isDefault || false;
        this.createdAt = data.createdAt || Date.now();
        this.updatedAt = data.updatedAt || Date.now();
    }

    /**
     * Converts to JSON-serializable object
     * @returns {Object}
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            triggerType: this.triggerType,
            userId: this.userId,
            adversaryId: this.adversaryId,
            adversaryTag: this.adversaryTag,
            isDefault: this.isDefault,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Creates instance from JSON data
     * @param {Object} data
     * @returns {CriticalConfiguration}
     */
    static fromJSON(data) {
        return new CriticalConfiguration(data);
    }

    /**
     * The events this entry's trigger type answers to
     * @returns {string[]}
     */
    getRollTypes() {
        return TRIGGER_TYPES[this.triggerType]?.events ?? ["action", "reaction"];
    }
}
