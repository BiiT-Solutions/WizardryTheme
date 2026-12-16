import {ElementRef} from '@angular/core';

export function expectSafeOptionTooltip(component: {
  slider: ElementRef;
  tooltip: ElementRef;
  data: Array<{value: string | number}>;
  progressScript(): void;
}): void {
  vi.mocked(component.progressScript).mockRestore();
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '1';
  slider.value = '0';
  const tooltip = document.createElement('div');
  component.slider = new ElementRef(slider);
  component.tooltip = new ElementRef(tooltip);
  component.data[0].value = '<img src=x onerror=alert(1)>';

  component.progressScript();

  expect(tooltip.textContent).toBe('<img src=x onerror=alert(1)>');
  expect(tooltip.querySelector('img')).toBeNull();
}
