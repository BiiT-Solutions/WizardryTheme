import {Component, Input} from '@angular/core';

@Component({
    selector: 'biit-meta-element',
    templateUrl: './meta-element.component.html',
    styleUrls: ['./meta-element.component.css'],
    standalone: false
})
export class MetaElementComponent {
  @Input() icon: SVGElement;
  /** Accessible name for the SVG; consumers can provide a localized description. */
  @Input() iconAriaLabel = 'Chart item';
  @Input() styles: string;
  @Input() classes: string;
}
