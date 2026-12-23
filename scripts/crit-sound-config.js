/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, SETTINGS } from "./constants.js";
import { CriticalSettingsManager } from "./critical-settings-manager.js";
import { getSoundPath, playEffect } from "./effect-player.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CritSoundConfig extends HandlebarsApplicationMixin(ApplicationV2) {
    constructor(options = {}) {
        super(options);
        this.configId = options.configId || null;
    }

    static DEFAULT_OPTIONS = {
        tag: "form",
        window: { title: "Critical Sound Configuration" },
        position: { width: 500, height: "auto" },
        form: { handler: CritSoundConfig.formHandler, closeOnSubmit: true }
    };

    get id() {
        // Generate unique ID based on configId
        return this.configId 
            ? `daggerheart-crit-sound-config-${this.configId}`
            : "daggerheart-crit-sound-config";
    }

    static get PARTS() {
        return { content: { template: `modules/${MODULE_ID}/templates/crit-sound-config.hbs` } };
    }

    async _prepareContext(options) {
        // Get config-specific settings if configId is provided
        let configSettings = null;
        if (this.configId) {
            configSettings = CriticalSettingsManager.getConfigSettings(this.configId, "sound");
        }
        
        // Fallback to global settings if no config-specific settings
        if (!configSettings) {
            const settings = game.settings.get(MODULE_ID, SETTINGS.sound);
            configSettings = settings.duality || {};
        }

        const config = foundry.utils.mergeObject({
            enabled: true,
            multiSound: false,
            soundPath: `modules/${MODULE_ID}/assets/sfx/pc-orchestral-win.mp3`,
            volume: 90
        }, configSettings);

        return { 
            config,
            configId: this.configId // Pass configId to template
        };
    }

    _onRender(context, options) {
        // Toggle sound path visibility
        this.element.querySelector("input[name='enabled']")?.addEventListener("change", (event) => {
            const group = this.element.querySelector(".sound-group");
            if (group) group.style.display = event.target.checked ? "" : "none";
        });

        // Toggle multi-sound mode
        this.element.querySelector("input[name='multiSound']")?.addEventListener("change", (event) => {
            const filePicker = this.element.querySelector("file-picker[name='soundPath']");
            const label = this.element.querySelector(".sound-group label");
            const hint = this.element.querySelector(".field-hint");
            
            if (filePicker) {
                filePicker.setAttribute("type", event.target.checked ? "folder" : "audio");
            }
            if (label) {
                label.innerHTML = event.target.checked ? "Folder Path" : "Sound Path";
            }
            if (hint) {
                hint.textContent = event.target.checked 
                    ? "Folder containing audio files. A random sound will be played."
                    : "Audio played when a critical occurs.";
            }
        });

        // Volume slider sync
        this.element.querySelector("input[name='volume']")?.addEventListener("input", (event) => {
            const valueDisplay = this.element.querySelector(".form-group:has(input[name='volume']) .range-value");
            if (valueDisplay) {
                valueDisplay.textContent = event.target.value;
            }
        });

        // Preview button
        this.element.querySelector(".crit-preview-btn")?.addEventListener("click", async (event) => {
            event.preventDefault();
            
            const formData = new foundry.applications.ux.FormDataExtended(this.element);
            const sound = foundry.utils.expandObject(formData.object);
            sound.enabled ??= false;
            sound.multiSound ??= false;
            await playEffect({ type: "duality", configId: this.configId, overrides: { sound } });
            if (sound.enabled && !(await getSoundPath(sound))) ui.notifications.warn("No valid sound file found");
        });
    }

    static async formHandler(event, form, formData) {
        const object = foundry.utils.expandObject(formData.object);
        object.enabled ??= false;
        object.multiSound ??= false;
        
        // Get configId from hidden field in form
        const configId = object._configId;
        delete object._configId; // Remove from saved data

        // Pre-cache audio file list so non-GM clients can pick randomly without FilePicker access.
        if (object.multiSound && object.soundPath) {
            try {
                const FilePickerClass = foundry.applications?.apps?.FilePicker ?? FilePicker;
                const result = await FilePickerClass.browse("data", object.soundPath.replace(/\/$/, ""));
                const audioExtensions = [".mp3", ".ogg", ".wav", ".webm", ".flac", ".m4a"];
                object.soundFiles = (result?.files ?? []).filter(f =>
                    audioExtensions.includes(f.substring(f.lastIndexOf(".")).toLowerCase())
                );
                if (!object.soundFiles.length) ui.notifications.warn("No audio files found in the selected folder.");
            } catch (e) {
                console.error("Could not cache sound file list:", e);
                object.soundFiles = [];
            }
        } else {
            object.soundFiles = [];
        }

        if (configId) {
            // Save to config-specific settings
            await CriticalSettingsManager.saveConfigSettings(configId, "sound", object);
            ui.notifications.info("Sound configuration saved for this entry");
            
            // Trigger refresh of main config modal if it's open
            const mainModal = Object.values(ui.windows).find(w => w.id === "daggerheart-critical-config-modal");
            if (mainModal) {
                mainModal.render();
            }
        } else {
            // Fallback to global settings
            const settings = game.settings.get(MODULE_ID, SETTINGS.sound);
            settings.duality = object;
            await game.settings.set(MODULE_ID, SETTINGS.sound, settings);
            ui.notifications.info("Global sound configuration saved");
        }
    }
}
