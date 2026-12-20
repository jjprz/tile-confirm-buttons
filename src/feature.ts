import { CONFIRM_SECONDS, DONE_SECONDS, HOLD_MS, PATHS, TYPE } from './const';
import { t } from './i18n';
import { buildButtons, cssColor, isActive, opensCover, stateColor } from './model';
import { STYLES } from './styles';
import { Button, FeatureConfig, HassEntity, HomeAssistant } from './types';

type Phase = { phase: 'confirm' | 'done'; index: number } | null;

const sheet = typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype
  ? (() => { const s = new CSSStyleSheet(); s.replaceSync(STYLES); return s; })()
  : undefined;

// One timer for all rows: a later opening replaces an earlier one.
let moreInfoTimer: number | undefined;

export class TileConfirmButtons extends HTMLElement {
  private _config?: FeatureConfig;
  private _hass?: HomeAssistant;
  private _context?: { entity_id?: string };
  private _legacyStateObj?: HassEntity;
  private _phase: Phase = null;
  private _timer?: number;
  private _group?: HTMLElement;

  static getStubConfig() {
    return { type: `custom:${TYPE}` };
  }

  static async getConfigElement() {
    await import('./editor');
    return document.createElement(`${TYPE}-editor`);
  }

  setConfig(config: FeatureConfig) {
    if (!config) throw new Error('Invalid configuration');
    this._config = config;
    this._render();
  }

  set hass(hass: HomeAssistant) {
    const watched = [this._entityId, ...(this._config?.buttons || []).map((b) => b.entity)];
    const changed = !this._hass || watched.some((e) => e && hass.states[e] !== this._hass!.states[e]);
    this._hass = hass;
    if (changed) this._render();
  }

  set context(context: { entity_id?: string }) {
    this._context = context;
    this._render();
  }

  /** Home Assistant before 2025.x passed the entity instead of the context. */
  set stateObj(stateObj: HassEntity) {
    this._legacyStateObj = stateObj;
    this._render();
  }

  private get _entityId(): string | undefined {
    return this._context?.entity_id || this._legacyStateObj?.entity_id;
  }

  private get _stateObj(): HassEntity | undefined {
    const id = this._entityId;
    return id ? this._hass?.states[id] : undefined;
  }

  disconnectedCallback() {
    clearTimeout(this._timer);
    this._phase = null;
  }

  // Like _setButtonState of Home Assistant's more-info-lock.
  private _setPhase(phase: Phase, seconds?: number) {
    clearTimeout(this._timer);
    this._phase = phase;
    if (seconds) this._timer = window.setTimeout(() => this._setPhase(null), seconds * 1000);
    this._render();
  }

  private _press(button: Button, index: number) {
    const asking = this._phase?.phase === 'confirm' && this._phase.index === index;
    if (button.confirm && !asking) {
      this._setPhase({ phase: 'confirm', index }, this._config!.confirm_seconds || CONFIRM_SECONDS);
      return;
    }
    const stateObj = this._stateObj;
    const opens = opensCover(button, stateObj);
    if (button.coverService) {
      this._hass!.callService('cover', button.coverService, { entity_id: stateObj!.entity_id });
    } else {
      this._action(button, 'tap');
    }
    if (button.confirm) this._setPhase({ phase: 'done', index }, DONE_SECONDS);
    const delay = this._config!.more_info_after_open;
    if (delay && opens && stateObj) showMoreInfoLater(stateObj.entity_id, delay);
  }

  private _action(button: Button, action: 'tap' | 'hold') {
    this.dispatchEvent(new CustomEvent('hass-action', {
      bubbles: true,
      composed: true,
      detail: {
        config: { entity: button.actionEntity, tap_action: button.tap_action, hold_action: button.hold_action },
        action,
      },
    }));
  }

  private _button(content: Node, button: Button, index: number, phase?: 'confirm'): HTMLElement {
    const el = document.createElement('ha-control-button') as HTMLElement & { label: string; disabled: boolean };
    el.label = phase ? button.question : button.ariaLabel;
    el.disabled = !phase && !button.enabled;
    el.append(content);

    let holdTimer: number | undefined;
    let held = false;
    const canHold = !phase && button.hold_action && button.hold_action.action !== 'none';
    if (canHold) {
      const cancel = () => clearTimeout(holdTimer);
      el.addEventListener('pointerdown', () => {
        held = false;
        holdTimer = window.setTimeout(() => {
          held = true;
          this._action(button, 'hold');
        }, HOLD_MS);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => el.addEventListener(type, cancel));
      el.addEventListener('contextmenu', (ev) => ev.preventDefault());
    }
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (held) {
        held = false;
        return;
      }
      this._press(button, index);
    });
    return el;
  }

  private _render() {
    if (!this._config || !this._hass) return;
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      if (sheet) root.adoptedStyleSheets = [sheet];
      else {
        const style = document.createElement('style');
        style.textContent = STYLES;
        root.append(style);
      }
      this._group = document.createElement('ha-control-button-group');
      root.append(this._group);
    }
    const group = this._group!;
    group.replaceChildren();

    buildButtons(this._hass, this._config, this._stateObj).forEach((button, index) => {
      const phase = this._phase?.index === index ? this._phase.phase : undefined;

      if (phase === 'done') {
        const done = document.createElement('div');
        done.className = 'done';
        const icon = document.createElement('ha-svg-icon') as HTMLElement & { path: string };
        icon.path = PATHS.check;
        done.append(icon, t(this._hass, 'done'));
        group.append(done);
        return;
      }

      let content: HTMLElement;
      if (phase === 'confirm') {
        content = document.createElement('span');
        content.className = 'text';
        content.textContent = button.question;
        const short = button.questionShort;
        // If it does not fit (narrow tile), the short question: "Open?".
        if (short) requestAnimationFrame(() => {
          if (content.scrollWidth > content.clientWidth) content.textContent = short;
        });
      } else if (button.label) {
        content = document.createElement('span');
        content.className = 'text';
        content.textContent = button.label;
      } else if (button.path) {
        content = document.createElement('ha-svg-icon');
        (content as HTMLElement & { path: string }).path = button.path;
      } else {
        content = document.createElement('ha-icon');
        (content as HTMLElement & { icon?: string }).icon = button.icon;
      }

      const el = this._button(content, button, index, phase);
      if (phase === 'confirm') el.classList.add('confirm');
      else if (button.entity) {
        const s = this._hass!.states[button.entity];
        if (isActive(s)) {
          el.classList.add('active');
          el.style.setProperty('--button-active-color',
            button.color && button.color !== 'state' ? cssColor(button.color) : stateColor(s!));
        } else el.classList.add('inactive');
      }
      group.append(el);
    });
  }
}

/** Opens the cover's details later, unless it is closed again. Not tied to the card: works after changing views. */
function showMoreInfoLater(entityId: string, seconds: number) {
  clearTimeout(moreInfoTimer);
  moreInfoTimer = window.setTimeout(() => {
    const ha = document.querySelector('home-assistant') as (HTMLElement & { hass?: HomeAssistant }) | null;
    if (!ha || ha.hass?.states[entityId]?.state === 'closed') return;
    ha.dispatchEvent(new CustomEvent('hass-more-info', {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }));
  }, seconds * 1000);
}
