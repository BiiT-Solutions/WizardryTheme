import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Directive,
  ElementRef,
  EventEmitter, HostListener,
  Input,
  Output,
  ViewChild
} from '@angular/core';

@Directive({
    selector: '[clear-bg]',
    standalone: false
})
export class BiitPopupBackgroundDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.background = false;
  }
}

@Directive({
    selector: '[no-header]',
    standalone: false
})
export class BiitPopupNoHeaderDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.header = false;
  }
}

@Directive({
    selector: '[closable]',
    standalone: false
})
export class BiitPopupClosableDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.closable = true;
  }
}

@Directive({
    selector: '[closable-outside]',
    standalone: false
})
export class BiitPopupClosableOutsideDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.closableOutside = true;
  }
}

@Directive({
    selector: '[sixty-view]',
    standalone: false
})
export class BiitPopupSixtyViewDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.type = BiitPopupType.SIXTY;
  }
}

@Directive({
    selector: '[info-box]',
    standalone: false
})
export class BiitPopupInfoBoxDirective {
  constructor(private readonly parent: BiitPopupComponent) {
    parent.type = BiitPopupType.INFO_BOX;
  }
}



@Component({
    selector: 'biit-popup',
    templateUrl: './biit-popup.component.html',
    styleUrls: ['./biit-popup.component.scss'],
    standalone: false
})
export class BiitPopupComponent implements AfterViewInit {
  @Input() title: string = '';
  /** Accessible name of the close button; callers may provide a localized value. */
  @Input() closeAriaLabel = 'Close';
  @Input() mouseEvent: MouseEvent;
  @Output() closed: EventEmitter<void> = new EventEmitter<void>();
  /** @deprecated Use closed. */
  @Output() get onClosed() { return this.closed; } // NOSONAR: legacy public output
  @ViewChild('popup') popup: ElementRef;

  background: boolean = true;
  header: boolean = true;
  closable: boolean = false;
  closableOutside: boolean = false;
  type: BiitPopupType = BiitPopupType.DEFAULT;
  coordinates: { x: string, y: string } = { x: undefined, y: undefined };

  protected readonly Type = BiitPopupType;

  @HostListener('document:keydown.escape', ['$event']) onEscPress(event: Event) {
    this.closed.emit();
  }

  constructor(private readonly cdRef : ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    if (this.type == BiitPopupType.INFO_BOX) {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const popupWidth = rem * 26.5 + 6;

      // Checking available screen space
      const fitsBottom = this.mouseEvent.y + this.popup.nativeElement.offsetHeight + 0.5*rem < window.innerHeight;
      const fitsLeft = this.mouseEvent.x - popupWidth/2 > 0;
      const fitsRight = this.mouseEvent.x + popupWidth/2 < window.innerWidth;

      if (fitsBottom) {
        this.coordinates.y = this.mouseEvent.y + 0.5*rem + "px";
      } else {
        this.coordinates.y = this.mouseEvent.y - this.popup.nativeElement.offsetHeight + "px";
      }

      if (!fitsLeft) {
        this.coordinates.x = "0px";
      } else if (!fitsRight) {
        this.coordinates.x = window.innerWidth - popupWidth + "px";
      } else {
        this.coordinates.x = this.mouseEvent.x - popupWidth/2 + "px";
      }

      this.cdRef.detectChanges();
    }
  }
}

enum BiitPopupType {
  DEFAULT = 'default',
  SIXTY = 'sixty',
  INFO_BOX = 'info-box'
}
