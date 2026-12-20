# Tile Confirm Buttons

[Español](README.es.md) · [Changelog](CHANGELOG.md)

A row of buttons for Home Assistant **tile cards** that looks exactly like the built-in features, with an optional **tap-twice confirmation** copied from the "Open door" button of Home Assistant's lock dialog. Made for the buttons you don't want to press by accident while scrolling: a garage door, a gate, a server restart…

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/example-dark.png">
  <img alt="Tile Confirm Buttons: garage door at rest, asking for confirmation and done; light, script and position buttons" src="img/example-light.png">
</picture>

## Features

- **Built-in look.** It uses Home Assistant's own buttons (`ha-control-button`) and the same styles as its card features. At rest, the cover buttons are identical, pixel for pixel, to the built-in "Cover open/close" feature.
- **Confirmation like a lock.** The first tap turns only that button into "Really open?" in the theme's warning color. A second tap within 5 seconds acts, and the button shows "✓ Done" in green for 2 seconds. Same colors, texts and timings as the lock dialog. If the question does not fit (narrow tile), a short one is used ("Open?").
- **Any button, any action.** Each button takes the usual `tap_action` and `hold_action` of Home Assistant: toggle, more info, perform action, navigate, URL… Buttons can show an icon or a text.
- **Colors from the state, no CSS.** Give a button an `entity` and it is colored like the tile icon: the inactive color when off, and the state color when on (lights with their real color). No more styles per button.
- **Open the details after opening.** With `more_info_after_open`, the cover's details open a few seconds after you open it, so closing it again is one tap away (unless it is already closed).
- **Your language.** Texts that exist in Home Assistant come from Home Assistant itself. The rest are in English (the default), Spanish, Catalan, Galician, Basque, French, German, Italian, Portuguese (Portugal and Brazil) and Dutch.
- **Visual editor** with Home Assistant's own selectors, including a list of buttons.
- Small and fast: no dependencies, one file of about 8 KB compressed.

## Installation

### Marketplace (HACS)

[![Open in your Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jjprz&repository=tile-confirm-buttons&category=plugin)

Search for **Tile Confirm Buttons**, install it and reload the browser.

Until it is listed, add `https://github.com/jjprz/tile-confirm-buttons` as a custom repository of type **Dashboard**.

### Manual

1. Download `tile-confirm-buttons.js` from the [latest release](https://github.com/jjprz/tile-confirm-buttons/releases/latest) and copy it to `/config/www/`.
2. Add it under **Settings → Dashboards → ⋮ → Resources** as `/local/tile-confirm-buttons.js` (JavaScript module).

Requires Home Assistant 2025.11 or newer.

## Usage

It is a **feature** of the tile card (and of any card that takes features). In the tile card editor, choose **Add feature → Tile Confirm Buttons**, or in YAML:

```yaml
type: tile
entity: cover.garage_door
features:
  - type: custom:tile-confirm-buttons
    confirm: true
    more_info_after_open: 20
```

Without `buttons`, a cover gets its open, stop and close buttons (only the ones it supports, disabled when they do nothing, like the built-in feature).

### Your own buttons

```yaml
type: tile
entity: light.kitchen
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - icon: mdi:led-strip
        entity: light.kitchen_strip       # tap toggles it, hold opens its details
      - icon: mdi:ceiling-light
        entity: light.kitchen_ceiling
```

```yaml
type: tile
entity: cover.blinds
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - label: 0 %
        tap_action:
          action: perform-action
          perform_action: cover.set_cover_position
          target:
            entity_id: cover.blinds
          data:
            position: 0
      - label: 50 %
        tap_action:
          action: perform-action
          perform_action: cover.set_cover_position
          target:
            entity_id: cover.blinds
          data:
            position: 50
```

```yaml
type: tile
entity: sensor.server_uptime
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - icon: mdi:restart
        confirm: true
        confirm_text: Really restart?
        confirm_text_short: Restart?
        tap_action:
          action: perform-action
          perform_action: homeassistant.restart
```

## Options

### Row

| Option | Default | Description |
|---|---|---|
| `buttons` | cover buttons | List of buttons (see below). Without it, the open / stop / close buttons of the tile's cover. |
| `confirm` | `false` | Ask for confirmation on every button of the row. Each button can override it. |
| `confirm_seconds` | `5` | Seconds to confirm before the button goes back to normal. |
| `more_info_after_open` | off | Covers: seconds after opening to open the cover's details, unless it is closed again by then. It also works after changing views. |

### Button

| Option | Default | Description |
|---|---|---|
| `icon` | | Icon, e.g. `mdi:garage`. |
| `label` | | Text, shown instead of the icon. |
| `entity` | | Colors the button with its state, like the tile icon. Target of the default actions. |
| `tap_action` | `toggle` | Any Home Assistant action. Acts on the button's `entity`, or on the tile's entity if the button has none. |
| `hold_action` | `more-info` | Any Home Assistant action, after holding for half a second. |
| `color` | state color | Color when on: a theme color name (`amber`, `red`…) or any CSS color. |
| `confirm` | row's `confirm` | Ask for confirmation on this button. |
| `confirm_text` | "Are you sure?" | The question shown on the first tap. |
| `confirm_text_short` | "Sure?" | Used when the question does not fit. |

For cover buttons, the questions are Home Assistant's "Really open?" and this feature's "Really close it?" and "Really stop it?", each with a short form.

## Notes

- Home Assistant's own `confirmation` option of the actions still works, but it opens a dialog; this feature's confirmation stays on the button.
- The tile's own icon tap is not affected: if you want it to ask too, use `confirmation` in its `icon_tap_action`, or set it to `more-info`.

## Development

```sh
npm ci
npm run build   # dist/tile-confirm-buttons.js
npm test        # build + unit tests
npx tsc --noEmit -p .
```

| File | Contents |
|---|---|
| `src/tile-confirm-buttons.ts` | Entry: registers the element and the feature. |
| `src/feature.ts` | The element: drawing, confirmation, hold, actions. |
| `src/model.ts` | Pure logic: cover buttons, defaults, colors (tested in `test/`). |
| `src/editor.ts` | Visual editor with `ha-form`. |
| `src/i18n.ts`, `src/strings.json` | Texts: Home Assistant's first, then this feature's. |
| `src/styles.ts` | Styles, as Home Assistant's card features and lock dialog. |

Translations are welcome: add a language to `src/strings.json` with every key of `en`.

## License

MIT, except the parts adapted from the Home Assistant frontend (the cover button rules and state colors in `src/model.ts`, and the styles in `src/styles.ts`), which are licensed under the Apache License 2.0 (see [LICENSE-APACHE](LICENSE-APACHE)).
