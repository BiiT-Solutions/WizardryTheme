import { Pipe, PipeTransform } from '@angular/core';
import DOMPurify from 'dompurify';

@Pipe({
    name: 'safeHtml',
    standalone: false
})
export class SafeHtmlPipe implements PipeTransform {

  transform(value: Element): string {
    return DOMPurify.sanitize(value.outerHTML, {USE_PROFILES: {svg: true, svgFilters: true}});
  }
}
