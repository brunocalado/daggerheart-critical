/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { EntryConfigWindow } from "./entry-config-window.js";

export class CritTextConfig extends EntryConfigWindow {
    static SLOT = "text";

    static DEFAULTS = {
        content: "CRITICAL",
        fontFamily: "Bangers",
        fontSize: "large",
        letterSpacing: "wide",
        backgroundColor: "#000000",
        fill: "none",
        usePlayerColor: false,
        useImage: false,
        imagePath: "",
        imageSize: "large",
        duration: 0
    };

    static DEFAULT_OPTIONS = {
        window: { title: "Critical Text Configuration" }
    };

    static PARTS = {
        content: { template: `modules/${MODULE_ID}/templates/crit-text-config.hbs` }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        return Object.assign(context, {
            fonts: {
                "Bangers": "Bangers",
                "Black Ops One": "Black Ops One",
                "Cinzel Decorative": "Cinzel Decorative",
                "Creepster": "Creepster",
                "Eater": "Eater",
                "Luckiest Guy": "Luckiest Guy",
                "MedievalSharp": "MedievalSharp",
                "Metal Mania": "Metal Mania",
                "Nosifer": "Nosifer",
                "Pirata One": "Pirata One",
                "Press Start 2P": "Press Start 2P",
                "Rye": "Rye",
                "Shojumaru": "Shojumaru",
                "Special Elite": "Special Elite",
                "Signika": "Signika"
            },
            fontSizes: {
                medium: "Medium",
                normal: "Normal",
                large: "Large",
                "extra-large": "Extra Large",
                huge: "Huge",
                massive: "Massive",
                giant: "Giant"
            },
            letterSpacings: {
                "tight": "Tight",
                "normal": "Normal",
                "wide": "Wide",
                "extra-wide": "Extra Wide"
            },
            fills: {
                none: "None",
                box: "Box",
                band: "Band",
                full: "Full Screen"
            },
            imageSizes: {
                small: "Small",
                medium: "Medium",
                normal: "Normal",
                large: "Large",
                "extra-large": "Extra Large",
                huge: "Huge",
                massive: "Massive",
                giant: "Giant"
            }
        });
    }

    async _onRender(context, options) {
        await super._onRender(context, options);

        const toggle = (selector, visible) => {
            this.element.querySelector(selector).style.display = visible ? "" : "none";
        };
        this.element.querySelector("input[name='usePlayerColor']").addEventListener("change", (event) => {
            toggle(".color-group", !event.target.checked);
        });
        this.element.querySelector("input[name='useImage']").addEventListener("change", (event) => {
            toggle(".image-group", event.target.checked);
            toggle(".text-group", !event.target.checked);
        });
    }

    readForm(settings) {
        settings.duration ??= 0;
        return settings;
    }
}
