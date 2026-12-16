/** Replaces tooltip content with plain text and returns its styled element. */
export function setSliderTooltipText(tooltip: HTMLElement, value: string | number): HTMLSpanElement {
  const text = tooltip.ownerDocument.createElement('span');
  text.textContent = String(value);
  tooltip.replaceChildren(text);
  return text;
}
