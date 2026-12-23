/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { EntryConfigWindow } from "./entry-config-window.js";

/** What each effect starts with when the entry never saved it. */
const EFFECT_OPTIONS = {
    shake: { duration: 600 },
    shatter: { count: 300 },
    border: { color: "#ff0000" },
    pulsate: { duration: 600, iterations: 4, intensity: 2 }
};

export class CritConfig extends EntryConfigWindow {
    static SLOT = "fx";

    static DEFAULTS = { type: "none", options: {} };

    static DEFAULT_OPTIONS = {
        window: { title: "Critical FX Configuration" }
    };

    static PARTS = {
        content: { template: `modules/${MODULE_ID}/templates/crit-config.hbs` }
    };

    /** The effect picked in the open form, whose fields are shown before it is saved. */
    #pickedType = null;

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const { config } = context;
        config.type = this.#pickedType ?? config.type;
        for (const [key, value] of Object.entries(EFFECT_OPTIONS[config.type] ?? {})) config.options[key] ??= value;

        return Object.assign(context, {
            effects: {
                none: "None",
                shake: "Screen Shake",
                shatter: "Glass Shatter",
                border: "Screen Border",
                pulsate: "Pulsate",
                confetti: "Confetti"
            },
            confettiIntensities: {
                1: "Very Weak",
                2: "Weak",
                3: "Normal",
                4: "Strong",
                5: "Very Strong"
            }
        });
    }

    async _onRender(context, options) {
        await super._onRender(context, options);
        this.element.querySelector("select[name='type']").addEventListener("change", (event) => {
            this.#pickedType = event.target.value;
            this.render();
        });
    }

    readForm(settings) {
        settings.options ??= {};
        return settings;
    }
}
