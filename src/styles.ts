// Same rules as Home Assistant's card features (cardFeatureStyles), plus the
// confirm and done looks of the "Open door" button of its lock dialog.
export const STYLES = `
  :host { display: block; }
  ha-control-button-group {
    --control-button-group-spacing: var(--feature-button-spacing);
    --control-button-group-thickness: var(--feature-height);
  }
  ha-control-button-group > ha-control-button {
    --control-button-padding: 0px;
    flex-basis: 20px;
    min-width: 0;
  }
  ha-control-button {
    --control-button-border-radius: var(--feature-border-radius);
    --control-button-focus-color: var(--feature-color);
  }
  ha-control-button.active {
    --control-button-icon-color: var(--button-active-color);
    --control-button-background-color: var(--button-active-color);
  }
  /* Buttons with an entity look like the tile icon: off, its inactive color (icon and
     background); on, its state color. */
  ha-control-button.inactive {
    --control-button-icon-color: var(--state-inactive-color);
    --control-button-background-color: var(--state-inactive-color);
  }
  ha-control-button.confirm {
    --control-button-background-color: var(--warning-color);
  }
  .text {
    font-size: var(--ha-font-size-m, 14px);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 8px;
  }
  .done {
    display: flex;
    flex: 1;
    flex-basis: 20px;
    min-width: 0;
    height: 100%;
    align-items: center;
    justify-content: center;
    gap: var(--ha-space-2, 8px);
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    color: var(--success-color);
    white-space: nowrap;
    overflow: hidden;
  }
`;
