/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { CriticalSettingsManager } from "./critical-settings-manager.js";
import { playEffect } from "./effect-player.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** A window that edits one slot of one configuration entry. */
export class EntryConfigWindow extends HandlebarsApplicationMixin(ApplicationV2) {
    /** The slot of the entry's settings this window edits: "text", "fx", "sound" or "art". */
    static SLOT;

    /** Values for the fields the saved settings may lack. */
    static DEFAULTS = {};

    static DEFAULT_OPTIONS = {
        tag: "form",
        position: { width: 500, height: "auto" },
        form: { handler: EntryConfigWindow.#onSubmit, closeOnSubmit: true },
        actions: { preview: EntryConfigWindow.#onPreview }
    };

    constructor({ configId, ...options }) {
        super({ ...options, id: `${MODULE_ID}-${new.target.SLOT}-${configId}` });
        this.configId = configId;
    }

    /** The side the entry plays on. */
    get entryType() {
        const entry = CriticalSettingsManager.getConfigurations().find(c => c.id === this.configId);
        return entry?.type === "Adversary" ? "adversary" : "duality";
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const { SLOT, DEFAULTS } = this.constructor;
        const saved = CriticalSettingsManager.getEffectSettings(this.configId, this.entryType)[SLOT];
        context.config = foundry.utils.mergeObject(DEFAULTS, saved ?? {}, { inplace: false });
        return context;
    }

    async _onRender(context, options) {
        await super._onRender(context, options);
        for (const slider of this.element.querySelectorAll(".range-slider")) {
            slider.addEventListener("input", () => slider.nextElementSibling.textContent = slider.value);
        }
    }

    /**
     * Turns the form's values into the settings to store.
     * @param {object} settings
     * @returns {object}
     */
    readForm(settings) {
        return settings;
    }

    async save(settings) {
        await CriticalSettingsManager.saveConfigSettings(this.configId, this.constructor.SLOT, settings);
    }

    /**
     * Plays the entry with this window's unsaved values.
     * @returns {Promise<object>} The values played.
     */
    async preview() {
        const { object } = new foundry.applications.ux.FormDataExtended(this.element);
        const settings = this.readForm(foundry.utils.expandObject(object));
        await playEffect({
            type: this.entryType,
            configId: this.configId,
            overrides: { [this.constructor.SLOT]: settings }
        });
        return settings;
    }

    static async #onSubmit(event, form, formData) {
        await this.save(this.readForm(foundry.utils.expandObject(formData.object)));
        ui.notifications.info(`${this.title} saved`);
    }

    static async #onPreview() {
        await this.preview();
    }
}
