import {ChangeDetectionStrategy, Component, ElementRef, Inject, Input, OnInit, Optional} from '@angular/core';
import {BiitIconService} from "./biit-icon.service";
import {DOCUMENT} from "@angular/common";
import {biitIcon} from '@biit-solutions/biit-icons-collection';
import DOMPurify from 'dompurify';

@Component({
    selector: 'biit-icon',
    template: `
    <ng-content></ng-content>
  `,
    styles: [':host::ng-deep svg{width: 50px; height: 50px; display: block}'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class BiitIconComponent implements OnInit {
  private svgIcon: SVGElement | undefined = undefined;

  @Input() set name(name: biitIcon | undefined) {
    this._name = name;
    this.draw();
  }
  @Input() set svgStyle(style: any) {
    this._style = style;
    this.draw();
  }
  @Input() set pathStyle(style: any) {
    this._pathStyle = style;
    this.draw();
  }

  private _name: biitIcon | undefined;
  private _style: any;
  private _pathStyle: any;
  private initialized: boolean = true; //avoids draw for each input while initializing.
  public constructor(private readonly element: ElementRef, private readonly biitIconService: BiitIconService, @Optional() @Inject(DOCUMENT) private readonly document: any) {
  }

  ngOnInit(): void {
    this.initialized = false;
    this.draw();
  }

  private draw(): void {
    if(this.initialized) {
      return;
    }
    if (this.svgIcon) {
      this.svgIcon.remove();
    }
    if (!this._name) {
      return;
    }
    const svgData: string | undefined = this.biitIconService.getIcon(this._name);
    if (svgData) {
      this.svgIcon = this.svgElementFromString(svgData);
      if (!this.svgIcon) {
        return;
      }
      this.svgIcon.style.width = '100%';
      this.svgIcon.style.height = '100%';
      if (this._style) {
        Object.keys(this._style).forEach(styleKey => {
          if (this.svgIcon) {
            (this.svgIcon.style as any)[styleKey] = (this._style as any)[styleKey]
          }
        });
      }
      if (this._pathStyle) {
        Array.from(this.svgIcon.getElementsByTagName('path')).forEach(path => {
          Object.keys(this._pathStyle).forEach(styleKey => (path.style as any)[styleKey] = (this._pathStyle as any)[styleKey] );
        })
      }
      this.element.nativeElement.appendChild(this.svgIcon);
    }
  }

  private svgElementFromString(svgContent: string): SVGElement {
    const div: HTMLDivElement = this.document.createElement('DIV');
    div.innerHTML = DOMPurify.sanitize(svgContent, {USE_PROFILES: {svg: true, svgFilters: true}});
    return div.querySelector('svg') || this.document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
  }
}
