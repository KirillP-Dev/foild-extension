# Foild for Scryfall

A Chrome extension that shows the cards on [Scryfall](https://scryfall.com)'s card pages in foil. The card leans away from the mouse, and the foil moves with it.

The foils come from [Foild](https://github.com/KirillP-Dev/Foild), the Android app.

## Install

1. Download the `.zip` file of the [latest release](https://github.com/KirillP-Dev/foild-extension/releases/latest) and unzip it to a folder that can stay where it is.
2. Open `chrome://extensions` and turn on Developer mode at the top right.
3. Press "Load unpacked" and choose the folder that has `manifest.json` in it.
4. Open or reload a card page, such as https://scryfall.com/card/fdn/391.

The button with the star next to the card steps through its foils.

## Build

Clone [foild-core](https://github.com/KirillP-Dev/foild-core) next to this folder and run `./build.sh`. The version of foild-core that a release was made with is in `CORE_VERSION`.

## License

You may use, change and share this for free for any noncommercial purpose, under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Pass on that license and the line in [NOTICE](NOTICE) with it.

The license doesn't cover the names, symbols and artwork of Wizards of the Coast, or the shapes from the [Mana font](https://github.com/andrewgioia/mana) by Andrew Gioia (MIT). This is unofficial Fan Content, not made or endorsed by Wizards of the Coast or Scryfall.
