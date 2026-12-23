# 💥 Critical 💥

## for Daggerheart

When the Hope and Fear dice match, or an adversary rolls a critical on the d20, Critical plays a full-screen moment for everyone at the table: a title across the screen, a sound, and an effect such as a screen shake, shattering glass or confetti. With Dice So Nice, the effect waits until the dice stop rolling.

<p align="center"><img width="900" src="docs/preview.webp" alt="Critical"></p>

<p align="center"><img width="900" src="docs/settings.webp" alt="Settings"></p>

Watch a video demo: [Youtube](https://youtu.be/y5GEFZrrJ58)

[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Donate-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/mestredigital) [![More Modules](https://img.shields.io/badge/Foundry%20VTT-More%20Modules-red?style=for-the-badge&logo=gamepad)](https://mestredigital.online/pages/projetos-en)

## What triggers an effect

- A player character's critical: the Hope and Fear dice show the same number. You can limit it to action rolls, reaction rolls, or both.
- An adversary's critical on the d20, using that adversary's own critical threshold. Reactions need a natural 20.
- An adversary's fumble, a natural 1 on the d20.
- A character leveling up. Only the player of that character sees it.
- The start of a Tag Team or a Group Roll.

A reroll that turns the result into a critical or a fumble counts too.

The default setup covers player and adversary criticals, with a heroic fanfare for the players and a tense sting for the adversaries. Fumbles, level ups, Tag Teams and Group Rolls are off until you add a configuration for them.

## What you can change

Each configuration applies to all players or to one player, or to all adversaries, to those with a tag, or to one adversary, so a player can have a critical of their own and a boss can have a different one from the rest. In each configuration you set:

- The text that crosses the screen, or an image or video in its place. The text has 14 fonts to choose from, with size, letter spacing, and the option of using the player's color.
- An extra piece of art, with its size, position and duration.
- The screen effect: shake, shattering glass, a colored border, a pulse, or confetti, each with its own intensity and duration.
- The sound and its volume.

## How to set it up

1. Open **Game Settings**, then **Configure Settings**, and find Critical in the module list. Only the GM can open it.
2. Click **Configure Criticals**.
3. Click **Add Configuration**, choose Player Character or Adversary, and pick who it is for. For a single adversary, drag the adversary from the Actors tab onto the configuration. For a group of them, choose one of the tags you gave them on their Daggerheart sheets.
4. Choose the **Trigger Type**: Action and Reaction, Only Action or Only Reaction, Fumble for adversaries, Level Up, Tag Team Open or Group Roll Open for player characters.
5. Use the buttons on the row to set the text, the effect, the sound and the art. The preview button plays it on your screen.
6. Click **Save Changes**.

## Installation

Install it from the Foundry VTT module browser, or use this manifest link:

```js
https://github.com/brunocalado/daggerheart-critical/releases/latest/download/module.json
```

It needs Foundry VTT v14 and the Daggerheart system 2.14.1 or later. Dice So Nice is recommended but not required.

## ⚖️ Credits & License

* **Code License:** GNU GPLv3.

* **sfx-critical:** [https://pixabay.com/service/license-summary/](https://pixabay.com/service/license-summary/)

* **Font Modification Notice:** The font files included in this module have been modified from their original Source form. Specifically, the original TrueType Font (.ttf) files were compressed and converted to Web Open Font Format 2 (.woff2) to optimize performance and reduce loading times within the Foundry VTT environment. All original copyright, trademark, and attribution notices have been retained.

* **License Files:** [licenses](https://github.com/brunocalado/daggerheart-critical/tree/main/docs/licenses)

**Disclaimer:** This module is an independent creation and is not affiliated with Darrington Press.

# 🧰 My Daggerheart Modules

| Module | Description |
| :--- | :--- |
| 💀 [**Adversary Manager**](https://github.com/brunocalado/daggerheart-advmanager) | Scale adversaries instantly and build balanced encounters. |
| 🖼️ [**Art Mapper**](https://github.com/brunocalado/dh-assets) | Automatically assigns artwork to system compendiums, actors, tokens, and custom module content — keeping your visuals organized and up to date. |
| 💥 [**Critical**](https://github.com/brunocalado/daggerheart-critical) | Animated criticals. |
| 💠 [**Custom Stat Tracker**](https://github.com/brunocalado/dh-new-stat-tracker) | Add custom trackers to actors. |
| ☠️ [**Death Moves**](https://github.com/brunocalado/daggerheart-death-moves) | Enhances the Death Move moment with a dramatic interface and full automation. |
| 📏 [**Distances**](https://github.com/brunocalado/daggerheart-distances) | Visualizes combat ranges with customizable rings and hover calculations. |
| 📦 [**Extra Content**](https://github.com/brunocalado/daggerheart-extra-content) | Homebrew content pack. |
| 😱 [**Fear Tracker**](https://github.com/brunocalado/daggerheart-fear-tracker) | Adds an animated slider bar with configurable fear tokens to the UI. |
| 🧟 [**Horde**](https://github.com/brunocalado/dh-horde) | Explode single horde tokens into dozens of individual tokens and manage their movement and stats automatically. |
| 🎁 [**Mystery Box**](https://github.com/brunocalado/dh-mystery-box) | Introduces mystery box mechanics for random loot and surprises. |
| 📝 [**Nice Sheets**](https://github.com/brunocalado/dh-nice-sheets) | An alternative character sheet with a resource sidebar, ranked trait plaques, and the character's art filling the background. |
| ⚡ [**Quick Actions**](https://github.com/brunocalado/daggerheart-quickactions) | Quick access to common mechanics like Falling Damage, Downtime, etc. |
| 📜 [**Quick Rules**](https://github.com/brunocalado/daggerheart-quickrules) | Fast and accessible reference guide for the core rules. |
| 🤖 [**Resource Macros**](https://github.com/brunocalado/daggerheart-fear-macros) | Automatically executes macros when the Fear, Hope, Stress, HP, or Armor resources change. |
| 🎲 [**Stats**](https://github.com/brunocalado/daggerheart-stats) | Tracks dice rolls from GM and Players. |
| 🧠 [**Stats Toolbox**](https://github.com/brunocalado/dh-statblock-importer) | Import actors using a statblock. |
| 🛒 [**Store**](https://github.com/brunocalado/daggerheart-store) | A dynamic, interactive, and fully configurable in-game store. |
| 🔍 [**Unidentified**](https://github.com/brunocalado/dh-unidentified) | Obfuscates item names and descriptions until they are identified by the players. |
| 🌌 [**Void**](https://github.com/brunocalado/the-void-unofficial) | Unofficial module that brings The Void playtesting content — experimental classes, subclasses, ancestries, communities, adversaries, loot, weapons, and more. |

# 🗺️ Adventures

| Adventure | Description |
| :--- | :--- |
| ✨ [**I Wish**](https://github.com/brunocalado/i-wish-daggerheart-adventure) | A wealthy merchant is cursed; one final expedition may be the only hope. |
| 💣 [**Suicide Squad**](https://github.com/brunocalado/suicide-squad-daggerheart-adventure) | Criminals forced to serve a ruthless master in a land on the brink of war. |
