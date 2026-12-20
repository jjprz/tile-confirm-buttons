// Unit tests: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser globals so the module can be loaded in Node.
globalThis.HTMLElement = class {};

const m = await import('../dist/tile-confirm-buttons.js');
const e = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });
const hass = { states: {}, localize: (k) => ({ 'ui.card.lock.open_door_confirm': 'Really open?', 'ui.card.cover.open_cover': 'Open cover' }[k] || k), locale: { language: 'en' } };
const es = { ...hass, localize: () => '', locale: { language: 'es' } };

test('a cover gets open / stop / close like the built-in feature', () => {
  const garage = e('cover.garage', 'closed', { supported_features: 3, current_position: 0, device_class: 'garage' });
  const b = m.buildButtons(hass, { type: 'x' }, garage);
  assert.deepEqual(b.map((x) => x.coverService), ['open_cover', 'close_cover']);
  assert.deepEqual(b.map((x) => x.enabled), [true, false]);
  assert.equal(b[0].question, 'Really open?');
  assert.equal(b[0].questionShort, 'Open?');
  assert.equal(b[0].confirm, false);
  assert.equal(m.buildButtons(hass, { type: 'x', confirm: true }, garage)[0].confirm, true);
  const gate = e('cover.gate', 'open', { supported_features: 11, device_class: 'gate' });
  assert.equal(m.buildButtons(hass, { type: 'x' }, gate).length, 3);
});

test('cover abilities follow Home Assistant', () => {
  assert.deepEqual(m.coverAbilities(e('cover.a', 'opening', { current_position: 40 })), { open: false, close: true, stop: true });
  assert.deepEqual(m.coverAbilities(e('cover.a', 'open', {})), { open: false, close: true, stop: true });
  assert.deepEqual(m.coverAbilities(e('cover.a', 'unavailable', {})), { open: false, close: false, stop: false });
  assert.deepEqual(m.coverAbilities(e('cover.a', 'open', { assumed_state: true })), { open: true, close: true, stop: true });
});

test('configured buttons default to toggle and more info, like a tile', () => {
  const [a, b] = m.buildButtons(hass, { type: 'x', confirm: true, buttons: [{ icon: 'mdi:lamp', entity: 'light.a' }, { label: '25 %', confirm: false }] });
  assert.deepEqual(a.tap_action, { action: 'toggle' });
  assert.deepEqual(a.hold_action, { action: 'more-info' });
  assert.equal(a.confirm, true);
  assert.deepEqual(b.tap_action, { action: 'none' });
  // Without its own entity, a button acts on the tile's entity, but is not colored by it.
  const [c] = m.buildButtons(hass, { type: 'x', buttons: [{ icon: 'mdi:x' }] }, e('switch.tile', 'on'));
  assert.equal(c.actionEntity, 'switch.tile');
  assert.equal(c.entity, undefined);
  assert.deepEqual(c.hold_action, { action: 'more-info' });
  assert.equal(b.confirm, false);
  assert.equal(b.label, '25 %');
});

test('confirmation texts', () => {
  const [a, b] = m.buildButtons(es, { type: 'x', buttons: [{ entity: 'script.a' }, { confirm_text: '¿Realmente moverla?' }] });
  assert.equal(a.question, '¿Seguro?');
  assert.equal(b.question, '¿Realmente moverla?');
  assert.equal(b.questionShort, undefined);
});

test('colors', () => {
  assert.equal(m.stateColor(e('light.a', 'on', { rgb_color: [255, 120, 40] })), 'rgb(255, 120, 40)');
  assert.equal(m.stateColor(e('switch.a', 'on')), 'var(--state-switch-on-color, var(--state-switch-active-color, var(--state-active-color)))');
  assert.equal(m.cssColor('amber'), 'var(--amber-color)');
  assert.equal(m.cssColor('#ffc107'), '#ffc107');
  assert.equal(m.isActive(e('script.a', 'on')), true);
  assert.equal(m.isActive(e('light.a', 'off')), false);
});

test('which presses open the cover', () => {
  const closed = e('cover.g', 'closed', { supported_features: 3 });
  const open = e('cover.g', 'open', { supported_features: 3 });
  assert.equal(m.opensCover({ coverService: 'open_cover' }, open), true);
  assert.equal(m.opensCover({ coverService: 'close_cover' }, closed), false);
  assert.equal(m.opensCover({ tap_action: { action: 'perform-action', perform_action: 'script.toggle_garage' } }, closed), true);
  assert.equal(m.opensCover({ tap_action: { action: 'perform-action', perform_action: 'script.toggle_garage' } }, open), false);
  assert.equal(m.opensCover({ tap_action: { action: 'perform-action', perform_action: 'cover.close_cover' } }, closed), false);
  assert.equal(m.opensCover({ tap_action: { action: 'toggle' } }, e('light.a', 'off')), false);
});

test('every language has every text of English', () => {
  const keys = Object.keys(m.STRINGS.en).sort();
  for (const [lang, texts] of Object.entries(m.STRINGS)) assert.deepEqual(Object.keys(texts).sort(), keys, lang);
  assert.equal(m.pickStrings('pt-BR').confirm_generic, 'Tem certeza?');
  assert.equal(m.pickStrings('de-CH').confirm_close, 'Wirklich schließen?');
  assert.equal(m.pickStrings('xx').confirm_close, 'Really close it?');
});
