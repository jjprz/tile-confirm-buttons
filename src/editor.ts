import { TYPE } from './const';
import { t } from './i18n';
import { FeatureConfig, HomeAssistant } from './types';

/** Visual editor with Home Assistant's own form and selectors. */
export function editorSchema(hass: HomeAssistant | undefined) {
  const field = (key: string, selector: Record<string, any>, helper?: string) => ({
    label: t(hass, key),
    ...(helper ? { description: t(hass, helper) } : {}),
    selector,
  });
  return [
    { name: 'confirm', selector: { boolean: {} } },
    { name: 'confirm_seconds', selector: { number: { min: 1, max: 60, mode: 'box', unit_of_measurement: 's' } } },
    { name: 'more_info_after_open', selector: { number: { min: 1, max: 600, mode: 'box', unit_of_measurement: 's' } } },
    {
      name: 'buttons',
      selector: {
        object: {
          multiple: true,
          label_field: 'label',
          description_field: 'entity',
          fields: {
            icon: field('icon', { icon: {} }),
            label: field('label', { text: {} }, 'label_helper'),
            entity: field('entity', { entity: {} }),
            tap_action: field('tap_action', { ui_action: { default_action: 'toggle' } }),
            hold_action: field('hold_action', { ui_action: { default_action: 'more-info' } }),
            color: field('color', { ui_color: { default_color: 'state', include_state: true } }),
            confirm: field('confirm', { boolean: {} }),
            confirm_text: field('confirm_text', { text: {} }),
            confirm_text_short: field('confirm_text_short', { text: {} }, 'confirm_text_short_helper'),
          },
        },
      },
    },
  ];
}

const HELPERS: Record<string, string> = {
  confirm: 'confirm_helper',
  more_info_after_open: 'more_info_after_open_helper',
  buttons: 'buttons_helper',
};

class TileConfirmButtonsEditor extends HTMLElement {
  private _config?: FeatureConfig;
  private _hass?: HomeAssistant;
  private _form?: HTMLElement & Record<string, any>;

  set hass(hass: HomeAssistant) {
    this._hass = hass;
    this._render();
  }

  setConfig(config: FeatureConfig) {
    this._config = config;
    this._render();
  }

  private _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form') as HTMLElement & Record<string, any>;
      this._form.computeLabel = (s: { name: string }) => t(this._hass, s.name);
      this._form.computeHelper = (s: { name: string }) => (HELPERS[s.name] ? t(this._hass, HELPERS[s.name]) : undefined);
      this._form.addEventListener('value-changed', (ev: Event) => {
        ev.stopPropagation();
        const value = { ...(ev as CustomEvent).detail.value };
        // Remove empty options so the YAML stays short.
        for (const key of Object.keys(value)) {
          if (value[key] === '' || value[key] === undefined || value[key] === null) delete value[key];
          if (key === 'confirm' && value[key] === false) delete value[key];
          if (key === 'buttons' && Array.isArray(value[key]) && !value[key].length) delete value[key];
        }
        this._config = { ...value, type: `custom:${TYPE}` };
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.append(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = editorSchema(this._hass);
    this._form.data = this._config;
  }
}

if (!customElements.get(`${TYPE}-editor`)) customElements.define(`${TYPE}-editor`, TileConfirmButtonsEditor);
