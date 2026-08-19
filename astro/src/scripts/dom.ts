export const $ = <T extends Element = Element>(sel: string, root: ParentNode = document): T | null => root.querySelector<T>(sel);

export const $$ = <T extends Element = Element>(sel: string, root: ParentNode = document): T[] =>
  Array.prototype.slice.call(root.querySelectorAll<T>(sel));

export const REDUCED = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Register a handler that runs on every Astro navigation, including the first load. */
export const onPageLoad = (fn: () => void): void => {
  document.addEventListener("astro:page-load", fn);
};
