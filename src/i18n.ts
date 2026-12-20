import { HomeAssistant } from './types';

import strings from './strings.json';

/** Texts Home Assistant already translates into every language it supports. */
export const HA_KEYS: Record<string, string> = {
  confirm_open: 'ui.card.lock.open_door_confirm',
  done: 'ui.card.lock.open_door_done',
  open: 'ui.card.cover.open_cover',
  close: 'ui.card.cover.close_cover',
  stop: 'ui.card.cover.stop_cover',
  icon: 'ui.panel.lovelace.editor.card.generic.icon',
  entity: 'ui.panel.lovelace.editor.card.generic.entity',
  color: 'ui.panel.lovelace.editor.card.tile.color',
  tap_action: 'ui.panel.lovelace.editor.card.generic.tap_action',
  hold_action: 'ui.panel.lovelace.editor.card.generic.hold_action',
};

/** Fallbacks for the Home Assistant texts, if an old version lacks them. */
const HA_FALLBACK: Record<string, string> = {
  confirm_open: 'Really open?',
  done: 'Done',
  open: 'Open',
  close: 'Close',
  stop: 'Stop',
  icon: 'Icon',
  entity: 'Entity',
  color: 'Color',
  tap_action: 'Tap behavior',
  hold_action: 'Hold behavior',
};

/** Only the texts that are specific to this feature. English is the default. */
export const STRINGS: Record<string, Record<string, string>> = strings;

export function language(hass?: HomeAssistant): string {
  return (hass?.locale?.language || hass?.language || 'en').toLowerCase();
}

/** Picks "pt-br", then "pt", then English. */
export function pickStrings(lang: string): Record<string, string> {
  const l = lang.toLowerCase();
  return STRINGS[l] || STRINGS[l.split('-')[0]] || STRINGS.en;
}

export function t(hass: HomeAssistant | undefined, key: string): string {
  const haKey = HA_KEYS[key];
  if (haKey) {
    const text = hass?.localize?.(haKey);
    return text && text !== haKey ? text : HA_FALLBACK[key];
  }
  return pickStrings(language(hass))[key] ?? STRINGS.en[key] ?? key;
}
