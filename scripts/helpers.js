/*!
 * Daggerheart: Critical
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, SETTINGS } from "./constants.js";

/** Logs to the console while the "Enable Debug Mode" setting is on. */
export function logDebug(...args) {
    if (game.settings.get(MODULE_ID, SETTINGS.debug)) console.log("DH-CRIT DEBUG |", ...args);
}
