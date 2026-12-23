/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { CriticalConfigurationModal } from "./critical-config-modal.js";
import { CriticalSettingsManager } from "./critical-settings-manager.js";
import { registerTriggers } from "./triggers.js";

Hooks.once("init", () => {
    // Register Handlebars helpers
    Handlebars.registerHelper("eq", function(a, b) {
        return a === b;
    });

    Handlebars.registerHelper("ne", function(a, b) {
        return a !== b;
    });

    // Pre-load overlay template to avoid async fetch on first render
    foundry.applications.handlebars.loadTemplates([`modules/${MODULE_ID}/templates/crit-splash.hbs`]);

    CriticalSettingsManager.registerSettings();

    game.settings.registerMenu(MODULE_ID, "critConfigModal", {
        name: "Configure Criticals",
        label: "Configure Criticals",
        hint: "Centralized interface to manage all critical configurations for players and adversaries.",
        icon: "fas fa-cog",
        type: CriticalConfigurationModal,
        restricted: true
    });
});

Hooks.once("ready", async () => {
    registerTriggers();
    await CriticalSettingsManager.initializeDefaults();
});
