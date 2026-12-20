# Changelog

## 1.0.0

First version.

- Row of buttons for tile cards with the built-in look (`ha-control-button`, same styles as Home Assistant's card features).
- Without `buttons`, the open / stop / close buttons of the tile's cover, like the built-in "Cover open/close" feature.
- Optional tap-twice confirmation (`confirm`, per row or per button), copied from the "Open door" button of the lock dialog: warning color, "Really open?", 5 seconds to confirm and "✓ Done" for 2 seconds. Short question when the long one does not fit.
- Buttons with icon or text, `tap_action` and `hold_action` like any card, and colors from the state of their `entity`.
- `more_info_after_open`: opens the cover's details some seconds after opening it, unless it is closed again.
- Visual editor with Home Assistant's selectors.
- Texts in English (default), Spanish, Catalan, Galician, Basque, French, German, Italian, Portuguese (Portugal and Brazil) and Dutch; Home Assistant's own texts where they exist.
