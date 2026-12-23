/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, SETTINGS } from "./constants.js";
import { CriticalConfiguration } from "./critical-data-model.js";

// Static names for default entries
const DEFAULT_PC_NAME = "Default Player Character";
const DEFAULT_ADV_NAME = "Default Adversary";

/**
 * Settings Integration Manager
 * Manages critical configurations in Foundry VTT module settings
 */
export class CriticalSettingsManager {
    /**
     * Gets all critical configurations from settings
     * @returns {CriticalConfiguration[]}
     */
    static getConfigurations() {
        try {
            const data = game.settings.get(MODULE_ID, SETTINGS.configurations) || [];
            return data.map(d => CriticalConfiguration.fromJSON(d));
        } catch (error) {
            console.error("Failed to load configurations:", error);
            ui.notifications.error("Failed to load configurations");
            return [];
        }
    }

    /**
     * Saves configurations to module settings
     * @param {CriticalConfiguration[]} configs
     * @returns {Promise<void>}
     */
    static async saveConfigurations(configs) {
        try {
            const data = configs.map(c => c.toJSON());
            await game.settings.set(MODULE_ID, SETTINGS.configurations, data);
        } catch (error) {
            console.error("Failed to save configurations:", error);
            ui.notifications.error("Failed to save configuration");
            throw error;
        }
    }

    /**
     * Adds new configuration and saves
     * @param {CriticalConfiguration} config
     * @returns {Promise<void>}
     */
    static async addConfiguration(config) {
        const configs = this.getConfigurations();
        configs.push(config);
        await this.saveConfigurations(configs);
    }

    /**
     * Updates configuration and saves
     * @param {string} id
     * @param {Object} updates
     * @returns {Promise<void>}
     */
    static async updateConfiguration(id, updates) {
        const configs = this.getConfigurations();
        const index = configs.findIndex(c => c.id === id);
        
        if (index !== -1) {
            Object.assign(configs[index], updates);
            configs[index].updatedAt = Date.now();
            await this.saveConfigurations(configs);
        }
    }

    /**
     * Deletes configuration and saves
     * @param {string} id
     * @returns {Promise<void>}
     */
    static async deleteConfiguration(id) {
        const configs = this.getConfigurations();
        const filtered = configs.filter(c => c.id !== id);
        await this.saveConfigurations(filtered);
    }

    /**
     * Initializes default entries if they don't exist
     * @returns {Promise<void>}
     */
    static async initializeDefaults() {
        const configs = this.getConfigurations();
        
        const hasDefaultPC = configs.some(c => c.id === "default-player-character");
        const hasDefaultAdv = configs.some(c => c.id === "default-adversary");
        
        if (!hasDefaultPC) {
            const defaultPC = new CriticalConfiguration({
                id: "default-player-character",
                name: DEFAULT_PC_NAME,
                type: "Player Character",
                triggerType: "Action and Reaction",
                userId: "all",
                isDefault: true
            });
            configs.unshift(defaultPC);
            
            // Migrate global PC settings to default entry
            await this.migrateGlobalSettingsToDefault("default-player-character", "pc");
        }
        
        if (!hasDefaultAdv) {
            const defaultAdv = new CriticalConfiguration({
                id: "default-adversary",
                name: DEFAULT_ADV_NAME,
                type: "Adversary",
                triggerType: "Action and Reaction",
                adversaryId: "all",
                isDefault: true
            });
            // Insert after default PC
            const pcIndex = configs.findIndex(c => c.id === "default-player-character");
            configs.splice(pcIndex + 1, 0, defaultAdv);
            
            // Migrate global adversary settings to default entry
            await this.migrateGlobalSettingsToDefault("default-adversary", "adversary");
        }
        
        if (!hasDefaultPC || !hasDefaultAdv) {
            await this.saveConfigurations(configs);
        }
    }
    
    /**
     * Gets the static name for a default entry
     * @param {string} id - The default entry ID
     * @returns {string}
     */
    static getDefaultName(id) {
        if (id === "default-player-character") return DEFAULT_PC_NAME;
        if (id === "default-adversary") return DEFAULT_ADV_NAME;
        return null;
    }

    /**
     * Migrates global settings to a default entry
     * @param {string} configId - The default entry ID
     * @param {string} globalKey - The key in global settings (pc or adversary)
     * @returns {Promise<void>}
     */
    static async migrateGlobalSettingsToDefault(configId, globalKey) {
        const allSettings = game.settings.get(MODULE_ID, SETTINGS.entrySettings);
        
        // Skip if already migrated
        if (allSettings[configId]) {
            return;
        }
        
        // Get global settings
        const textSettings = game.settings.get(MODULE_ID, SETTINGS.text);
        const fxSettings = game.settings.get(MODULE_ID, SETTINGS.fx);
        const soundSettings = game.settings.get(MODULE_ID, SETTINGS.sound);
        const artSettings = game.settings.get(MODULE_ID, SETTINGS.art);
        
        // Determine sound key (duality for pc, adversary for adversary)
        const soundKey = globalKey === "pc" ? "duality" : "adversary";
        
        // Copy global settings to default entry
        allSettings[configId] = {
            text: textSettings[globalKey] || null,
            fx: fxSettings[globalKey] || null,
            sound: soundSettings[soundKey] || null,
            art: artSettings[globalKey] || null
        };
        
        await game.settings.set(MODULE_ID, SETTINGS.entrySettings, allSettings);
    }

    /** Registers the module's settings with Foundry. */
    static registerSettings() {
        game.settings.register(MODULE_ID, SETTINGS.configurations, {
            scope: "world",
            config: false,
            type: Array,
            default: []
        });

        game.settings.register(MODULE_ID, SETTINGS.entrySettings, {
            scope: "world",
            config: false,
            type: Object,
            default: {}
        });

        game.settings.register(MODULE_ID, SETTINGS.sound, {
            scope: "world",
            config: false,
            type: Object,
            default: {
                duality: {
                    enabled: true,
                    soundPath: `modules/${MODULE_ID}/assets/sfx/pc-orchestral-win.mp3`
                },
                adversary: {
                    enabled: true,
                    soundPath: `modules/${MODULE_ID}/assets/sfx/adv-critical-tension-impact.mp3`
                }
            }
        });

        game.settings.register(MODULE_ID, SETTINGS.debug, {
            name: "Enable Debug Mode",
            hint: "Prints debug info to console (F12).",
            scope: "world",
            config: true,
            type: Boolean,
            default: false
        });

        game.settings.register(MODULE_ID, SETTINGS.fx, {
            scope: "world",
            config: false,
            type: Object,
            default: {
                pc: { type: "none", options: {} },
                adversary: { type: "none", options: {} }
            }
        });

        game.settings.register(MODULE_ID, SETTINGS.art, {
            scope: "world",
            config: false,
            type: Object,
            default: {}
        });

        game.settings.register(MODULE_ID, "critUserOverrides", {
            scope: "world",
            config: false,
            type: Object,
            default: {}
        });

        game.settings.register(MODULE_ID, SETTINGS.text, {
            scope: "world",
            config: false,
            type: Object,
            default: {
                pc: {
                    content: "CRITICAL!",
                    fontFamily: "Bangers",
                    fontSize: "large",
                    letterSpacing: "wide",
                    color: "#ffcc00",
                    backgroundColor: "#000000",
                    fill: "none",
                    usePlayerColor: false,
                    useImage: false,
                    imagePath: "",
                    imageSize: "large"
                },
                adversary: {
                    content: "CRITICAL!",
                    fontFamily: "Bangers",
                    fontSize: "large",
                    letterSpacing: "wide",
                    color: "#ff0000",
                    backgroundColor: "#000000",
                    fill: "none",
                    usePlayerColor: false,
                    useImage: false,
                    imagePath: "",
                    imageSize: "large"
                }
            }
        });
    }

    /**
     * Gets settings for a specific configuration
     * @param {string} configId
     * @param {string} settingType - "text", "fx", "sound", or "art"
     * @returns {Object}
     */
    static getConfigSettings(configId, settingType) {
        const allSettings = game.settings.get(MODULE_ID, SETTINGS.entrySettings);
        return allSettings[configId]?.[settingType] || null;
    }

    /**
     * What an entry plays: its own saved settings, or the world defaults of its side for the slots it never saved.
     * @param {string} configId
     * @param {"duality"|"adversary"} type
     * @returns {{text: object|null, fx: object|null, sound: object|null, art: object|null}}
     */
    static getEffectSettings(configId, type) {
        const entry = game.settings.get(MODULE_ID, SETTINGS.entrySettings)[configId] ?? {};
        const side = type === "adversary" ? "adversary" : "pc";
        const soundSide = type === "adversary" ? "adversary" : "duality";
        return {
            text: entry.text ?? game.settings.get(MODULE_ID, SETTINGS.text)[side] ?? null,
            fx: entry.fx ?? game.settings.get(MODULE_ID, SETTINGS.fx)[side] ?? null,
            sound: entry.sound ?? game.settings.get(MODULE_ID, SETTINGS.sound)[soundSide] ?? null,
            art: entry.art ?? game.settings.get(MODULE_ID, SETTINGS.art)[side] ?? null
        };
    }

    /**
     * Saves settings for a specific configuration
     * @param {string} configId
     * @param {string} settingType - "text", "fx", "sound", or "art"
     * @param {Object} settings
     * @returns {Promise<void>}
     */
    static async saveConfigSettings(configId, settingType, settings) {
        const allSettings = game.settings.get(MODULE_ID, SETTINGS.entrySettings);
        
        if (!allSettings[configId]) {
            allSettings[configId] = {};
        }
        
        allSettings[configId][settingType] = settings;
        
        await game.settings.set(MODULE_ID, SETTINGS.entrySettings, allSettings);
    }
}
