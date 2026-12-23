/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { EntryConfigWindow } from "./entry-config-window.js";

export class CritArtConfig extends EntryConfigWindow {
    static SLOT = "art";

    static DEFAULTS = { imagePath: "", artSize: "normal", offsetX: 0, offsetY: 0, duration: 0 };

    static DEFAULT_OPTIONS = {
        window: { title: "Critical Art Configuration" }
    };

    static PARTS = {
        content: { template: `modules/${MODULE_ID}/templates/crit-art-config.hbs` }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        context.sizes = {
            "small": "Small",
            "medium": "Medium",
            "normal": "Normal",
            "large": "Large",
            "extra-large": "Extra Large",
            "huge": "Huge",
            "massive": "Massive",
            "giant": "Giant"
        };
        return context;
    }

    readForm(settings) {
        settings.duration ??= 0;
        // The window only offers offsets from the middle; the overlay still honours other positions saved long ago.
        settings.position = "middle";
        settings.positionY = "middle";
        return settings;
    }
}
