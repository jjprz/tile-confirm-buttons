// Pure logic, without the DOM (tested in test/).
import {
  ACTIVE_STATES, COVER_CLOSE, COVER_OPEN, COVER_STOP, HORIZONTAL_COVERS, PATHS, THEME_COLORS,
} from './const';
import { t } from './i18n';
import { Button, ButtonConfig, FeatureConfig, HassEntity, HomeAssistant } from './types';

const domainOf = (entityId: string) => entityId.split('.')[0];

/** Like Home Assistant's canOpen / canClose / canStop. */
export function coverAbilities(s: HassEntity) {
  const a = s.attributes;
  const unavailable = s.state === 'unavailable';
  const assumed = a.assumed_state === true;
  const pos = a.current_position;
  const fullyOpen = pos !== undefined ? pos === 100 : s.state === 'open';
  const fullyClosed = pos !== undefined ? pos === 0 : s.state === 'closed';
  return {
    open: !unavailable && (assumed || (!fullyOpen && s.state !== 'opening')),
    close: !unavailable && (assumed || (!fullyClosed && s.state !== 'closing')),
    stop: !unavailable,
  };
}

/** The open / stop / close buttons of a cover, like the built-in "cover-open-close" feature. */
export function coverButtons(hass: HomeAssistant, s: HassEntity, confirm: boolean): Button[] {
  const f = s.attributes.supported_features || 0;
  const can = coverAbilities(s);
  const sideways = HORIZONTAL_COVERS.includes(s.attributes.device_class);
  const buttons: Button[] = [];
  if (f & COVER_OPEN) buttons.push({
    path: sideways ? PATHS.arrowExpandHorizontal : PATHS.arrowUp, ariaLabel: t(hass, 'open'),
    enabled: can.open, confirm, coverService: 'open_cover',
    question: t(hass, 'confirm_open'), questionShort: t(hass, 'confirm_open_short'),
  });
  if (f & COVER_STOP) buttons.push({
    path: PATHS.stop, ariaLabel: t(hass, 'stop'), enabled: can.stop, confirm, coverService: 'stop_cover',
    question: t(hass, 'confirm_stop'), questionShort: t(hass, 'confirm_stop_short'),
  });
  if (f & COVER_CLOSE) buttons.push({
    path: sideways ? PATHS.arrowCollapseHorizontal : PATHS.arrowDown, ariaLabel: t(hass, 'close'),
    enabled: can.close, confirm, coverService: 'close_cover',
    question: t(hass, 'confirm_close'), questionShort: t(hass, 'confirm_close_short'),
  });
  return buttons;
}

/**
 * A configured button. Defaults as in Home Assistant: tap toggles and hold opens the details of the
 * button's entity, or of the tile's entity if the button has none. Only the button's own entity colors it.
 */
export function configButton(hass: HomeAssistant, b: ButtonConfig, rowConfirm: boolean, tileEntity?: string): Button {
  const target = b.entity || tileEntity;
  return {
    icon: b.icon,
    label: b.label,
    ariaLabel: b.label || b.entity || b.icon || '',
    entity: b.entity,
    actionEntity: target,
    color: b.color,
    enabled: true,
    confirm: b.confirm ?? rowConfirm,
    question: b.confirm_text || t(hass, 'confirm_generic'),
    questionShort: b.confirm_text_short || (b.confirm_text ? undefined : t(hass, 'confirm_generic_short')),
    tap_action: b.tap_action ?? (target ? { action: 'toggle' } : { action: 'none' }),
    hold_action: b.hold_action ?? (target ? { action: 'more-info' } : { action: 'none' }),
  };
}

export function buildButtons(hass: HomeAssistant, config: FeatureConfig, stateObj?: HassEntity): Button[] {
  const confirm = config.confirm === true;
  if (config.buttons?.length) return config.buttons.map((b) => configButton(hass, b, confirm, stateObj?.entity_id));
  if (stateObj && domainOf(stateObj.entity_id) === 'cover') return coverButtons(hass, stateObj, confirm);
  return [];
}

export function isActive(s?: HassEntity): boolean {
  return !!s && ACTIVE_STATES.includes(s.state);
}

/** A theme color name ("amber") or any CSS color, as the Tile card's `color`. */
export function cssColor(color: string): string {
  return THEME_COLORS.includes(color) ? `var(--${color}-color)` : color;
}

/** Like Home Assistant's stateColorCss: lights with their real color, the rest with the theme's state colors. */
export function stateColor(s: HassEntity): string {
  const rgb = s.attributes.rgb_color;
  if (domainOf(s.entity_id) === 'light' && Array.isArray(rgb)) return `rgb(${rgb.join(', ')})`;
  const d = domainOf(s.entity_id);
  return `var(--state-${d}-${s.state}-color, var(--state-${d}-active-color, var(--state-active-color)))`;
}

/** Whether pressing this button opens the tile's cover (to show its details later). */
export function opensCover(button: Button, stateObj?: HassEntity): boolean {
  if (!stateObj || domainOf(stateObj.entity_id) !== 'cover') return false;
  if (button.coverService) return button.coverService === 'open_cover';
  const a = button.tap_action;
  const service = a?.perform_action || a?.service || '';
  if (['cover.close_cover', 'cover.stop_cover'].includes(service)) return false;
  return ['closed', 'closing'].includes(stateObj.state);
}
