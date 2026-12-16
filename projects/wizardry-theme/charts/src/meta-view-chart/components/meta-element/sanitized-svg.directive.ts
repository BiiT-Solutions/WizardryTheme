import {Directive, ElementRef, Input} from '@angular/core';
import DOMPurify from 'dompurify';

/**
 * Renders a sanitized SVG fragment without disabling Angular's HTML sanitizer.
 * The supplied element is untrusted: DOMPurify removes scriptable SVG content
 * before any nodes are attached to the document.
 */
@Directive({
  selector: '[biitSanitizedSvg]',
  standalone: false
})
export class SanitizedSvgDirective {
  constructor(private readonly element: ElementRef<SVGElement>) {}

  @Input()
  set biitSanitizedSvg(value: SVGElement | null | undefined) {
    const fragment = value
      ? DOMPurify.sanitize(value.outerHTML, {
        USE_PROFILES: {svg: true, svgFilters: true},
        RETURN_DOM_FRAGMENT: true
      })
      : document.createDocumentFragment();
    this.element.nativeElement.replaceChildren(fragment);
  }
}
