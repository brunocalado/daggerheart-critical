/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { CritFX } from "./crit-fx.js";
import { CritOverlay } from "./crit-overlay.js";
import { CriticalSettingsManager } from "./critical-settings-manager.js";

/**
 * Plays an effect on this client: the overlay, the screen effect and the sound.
 * @param {object} options
 * @param {"duality"|"adversary"} options.type
 * @param {string} options.configId      The configuration entry to play.
 * @param {User} [options.user]          Whose color "use player color" takes.
 * @param {object} [options.overrides]   Unsaved slots, for the previews of the config windows.
 */
export async function playEffect({ type, configId, user = game.user, overrides = {} }) {
    const { text, fx, sound, art } = { ...CriticalSettingsManager.getEffectSettings(configId, type), ...overrides };
    new CritOverlay({ type, userColor: user?.color?.toString() ?? "#ffffff", text, art }).render({ force: true });
    CritFX.play(fx);
    await playSound(sound);
}

async function playSound(sound) {
    if (!sound?.enabled) return;
    const src = await getSoundPath(sound);
    if (src) foundry.audio.AudioHelper.play({ src, volume: (sound.volume ?? 90) / 100, autoplay: true, loop: false }, false);
}

/**
 * The file a sound configuration plays: its own, or a random one from its folder.
 * @returns {Promise<string|null>}
 */
export async function getSoundPath(sound) {
    if (!sound.soundPath) return null;
    if (!sound.multiSound) return sound.soundPath;

    let files = sound.soundFiles;
    if (!files?.length) {
        // Folders saved before the file list was stored with them. Only a GM may browse, so players get no sound.
        try {
            files = await listAudioFiles(sound.soundPath);
        } catch (error) {
            console.error("Could not list the sound folder:", error);
            return null;
        }
    }
    return files[Math.floor(Math.random() * files.length)] ?? null;
}

/**
 * @param {string} folder  A folder of the user data directory.
 * @returns {Promise<string[]>}
 */
export async function listAudioFiles(folder) {
    const { files } = await foundry.applications.apps.FilePicker.implementation.browse("data", folder.replace(/\/$/, ""));
    return files.filter(file => foundry.audio.AudioHelper.hasAudioExtension(file));
}
