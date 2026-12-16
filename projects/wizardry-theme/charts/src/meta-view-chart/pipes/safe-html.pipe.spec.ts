import { SafeHtmlPipe } from './safe-html.pipe';

describe('SafeHtmlPipe', () => {
  it('create an instance', () => {
    const pipe = new SafeHtmlPipe();
    expect(pipe).toBeTruthy();
  });

  it('sanitizes the element outer html', () => {
    const pipe = new SafeHtmlPipe();
    const element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    element.innerHTML = '<path d="M0 0 L1 1" onload="alert(1)"></path>';

    const result = pipe.transform(element);

    expect(result).toContain('<path');
    expect(result).not.toContain('onload');
  });
});
