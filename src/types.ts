export type HassEntity = {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
};

export type HomeAssistant = {
  states: Record<string, HassEntity>;
  locale?: { language: string };
  language?: string;
  callService: (domain: string, service: string, data?: Record<string, any>) => Promise<any>;
  localize?: (key: string, ...args: any[]) => string;
};

/** A Home Assistant action, as in any card (`tap_action`, `hold_action`). */
export type ActionConfig = { action: string; [key: string]: any };

export type ButtonConfig = {
  icon?: string;
  label?: string;
  entity?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  color?: string;
  confirm?: boolean;
  confirm_text?: string;
  confirm_text_short?: string;
};

export type FeatureConfig = {
  type: string;
  buttons?: ButtonConfig[];
  confirm?: boolean;
  confirm_seconds?: number;
  more_info_after_open?: number;
};

/** A button ready to draw: built from the config or from the cover's features. */
export type Button = {
  /** SVG path (cover buttons) or `mdi:` icon (configured buttons). */
  path?: string;
  icon?: string;
  label?: string;
  /** Accessible name. */
  ariaLabel: string;
  /** Colors the button (only the button's own entity). */
  entity?: string;
  /** Target of the default actions: the button's entity or the tile's. */
  actionEntity?: string;
  color?: string;
  enabled: boolean;
  confirm: boolean;
  question: string;
  questionShort?: string;
  /** Cover buttons call a cover action directly. */
  coverService?: 'open_cover' | 'close_cover' | 'stop_cover';
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
};
