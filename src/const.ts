export const TYPE = 'tile-confirm-buttons';
export const NAME = 'Tile Confirm Buttons';

/** Same timings as the "Open door" button of Home Assistant's lock dialog. */
export const CONFIRM_SECONDS = 5;
export const DONE_SECONDS = 2;

export const HOLD_MS = 500;

/** Cover features (CoverEntityFeature). */
export const COVER_OPEN = 1;
export const COVER_CLOSE = 2;
export const COVER_STOP = 8;

/** Material Design Icons paths used by Home Assistant's cover buttons. */
export const PATHS = {
  arrowUp: 'M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z',
  arrowDown: 'M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z',
  arrowExpandHorizontal: 'M9,11H15V8L19,12L15,16V13H9V16L5,12L9,8V11M2,20V4H4V20H2M20,20V4H22V20H20Z',
  arrowCollapseHorizontal:
    'M13,20V4H15.03V20H13M10,20V4H12.03V20H10M5,8L9.03,12L5,16V13H2V11H5V8M20,16L16,12L20,8V11H23V13H20V16Z',
  stop: 'M18,18H6V6H18V18Z',
  check: 'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z',
};

/** Covers that open sideways get horizontal arrows, as in Home Assistant. */
export const HORIZONTAL_COVERS = ['awning', 'door', 'gate', 'curtain'];

/** States shown with the entity's active color. */
export const ACTIVE_STATES = [
  'on', 'open', 'opening', 'closing', 'unlocked', 'unlocking', 'open', 'cleaning', 'returning',
  'playing', 'paused', 'buffering', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only',
  'home', 'active', 'mowing', 'armed_away', 'armed_home', 'armed_night', 'armed_vacation',
  'armed_custom_bypass', 'triggered',
];

/** Theme color names, as in the Tile card's `color` option. */
export const THEME_COLORS = [
  'primary', 'accent', 'red', 'pink', 'purple', 'deep-purple', 'indigo', 'blue', 'light-blue',
  'cyan', 'teal', 'green', 'light-green', 'lime', 'yellow', 'amber', 'orange', 'deep-orange',
  'brown', 'light-grey', 'grey', 'dark-grey', 'blue-grey', 'black', 'white', 'disabled',
];
