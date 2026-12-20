import { NAME, TYPE } from './const';
import { TileConfirmButtons } from './feature';

export * from './model';
export { pickStrings, STRINGS } from './i18n';

declare const __VERSION__: string;

if (typeof window !== 'undefined' && window.customElements && !customElements.get(TYPE)) {
  customElements.define(TYPE, TileConfirmButtons);
  const w = window as unknown as { customCardFeatures?: any[] };
  w.customCardFeatures = w.customCardFeatures || [];
  w.customCardFeatures.push({
    type: TYPE,
    name: NAME,
    supported: () => true,
    configurable: true,
  });
  console.info(`%c ${NAME} %c ${__VERSION__} `, 'color:#fff;background:#03a9f4;font-weight:bold', 'color:#03a9f4');
}
