/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { getSoundPath, listAudioFiles } from "./effect-player.js";
import { EntryConfigWindow } from "./entry-config-window.js";

export class CritSoundConfig extends EntryConfigWindow {
    static SLOT = "sound";

    static DEFAULTS = { enabled: true, multiSound: false, volume: 90 };

    static DEFAULT_OPTIONS = {
        window: { title: "Critical Sound Configuration" }
    };

    static PARTS = {
        content: { template: `modules/${MODULE_ID}/templates/crit-sound-config.hbs` }
    };

    async _onRender(context, options) {
        await super._onRender(context, options);

        this.element.querySelector("input[name='enabled']").addEventListener("change", (event) => {
            this.element.querySelector(".sound-group").style.display = event.target.checked ? "" : "none";
        });

        this.element.querySelector("input[name='multiSound']").addEventListener("change", (event) => {
            const isFolder = event.target.checked;
            const filePicker = this.element.querySelector("file-picker[name='soundPath']");
            filePicker.setAttribute("type", isFolder ? "folder" : "audio");
            filePicker.closest(".form-group").querySelector("label").textContent = isFolder ? "Folder Path" : "Sound Path";
            this.element.querySelector(".field-hint").textContent = isFolder
                ? "Folder containing audio files. A random sound will be played."
                : "Audio played when a critical occurs.";
        });
    }

    async preview() {
        const sound = await super.preview();
        if (sound.enabled && !(await getSoundPath(sound))) ui.notifications.warn("No valid sound file found");
        return sound;
    }

    async save(sound) {
        // Stored with the entry because players may not browse folders, so their clients pick from this list.
        sound.soundFiles = [];
        if (sound.multiSound && sound.soundPath) {
            try {
                sound.soundFiles = await listAudioFiles(sound.soundPath);
                if (!sound.soundFiles.length) ui.notifications.warn("No audio files found in the selected folder.");
            } catch (error) {
                console.error("Could not list the sound folder:", error);
            }
        }
        await super.save(sound);
    }
}
