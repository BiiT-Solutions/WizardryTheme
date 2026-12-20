import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DoCheck,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  IterableDiffer,
  IterableDiffers,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import {biitIcon} from '@biit-solutions/biit-icons-collection';
import {coerceBooleanProperty} from "@angular/cdk/coercion";

export enum BiitMultiselectType {
  DEFAULT = 'default',
  ICON = 'icon',
  CHIPS = 'chips'
}

@Component({
    selector: 'biit-multiselect',
    templateUrl: './biit-multiselect.component.html',
    styleUrls: ['./biit-multiselect.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitMultiselectComponent),
            multi: true
        }
    ],
    host: {
        '(document:pointerdown)': 'handleMouseEvents($event)'
    },
    standalone: false
})

export class BiitMultiselectComponent implements ControlValueAccessor, OnInit, AfterViewInit, DoCheck, OnDestroy {

  @Input() title: string;
  /** Accessible name for the close button; callers can localize it. */
  @Input() closeOptionsAriaLabel = 'Close options';
  @Input() type: BiitMultiselectType = BiitMultiselectType.DEFAULT;
  @Input() icon: biitIcon = 'column_selection';
  @Input() label: string = '';
  @Input() value: string = '';
  @Input() descriptionField: string = '';
  @Input() description: string = '';
  /** Accessible action name for removing a selected item; callers can localize it. */
  @Input() removeItemAriaLabel = 'Remove';
  @Input() data: any[] = [];
  protected isPrimitive: boolean;

  @Input() set primitive(primitive: any) {
    this.isPrimitive = coerceBooleanProperty(primitive);
  };

  protected isCompact: boolean;

  @Input() set compact(compact: any) {
    this.isCompact = coerceBooleanProperty(compact);
  };

  protected isDisabled: boolean;

  @Input() set disabled(disabled: any) {
    this.setDisabledState(coerceBooleanProperty(disabled));
  };

  protected isRequired: boolean;

  @Input() set required(required: any) {
    this.isRequired = coerceBooleanProperty(required);
  };

  protected isSortAsc: boolean;

  @Input() set sortAsc(sortAsc: any) {
    this.isSortAsc = coerceBooleanProperty(sortAsc);
  };

  protected isSortDesc: boolean;

  @Input() set sortDesc(sortDesc: any) {
    this.isSortDesc = coerceBooleanProperty(sortDesc);
  };
  /** @deprecated Use sortAsc. */
  @Input('sort-asc') set legacySortAsc(value: any) { this.sortAsc = value; } // NOSONAR: backwards-compatible public input
  /** @deprecated Use sortDesc. */
  @Input('sort-desc') set legacySortDesc(value: any) { this.sortDesc = value; } // NOSONAR: backwards-compatible public input

  @Output() itemCreate: EventEmitter<string> = new EventEmitter<string>();
  /** @deprecated Use itemCreate. */
  @Output() get onCreate() { return this.itemCreate; } // NOSONAR: legacy public output

  public currentValues: any[] = [];
  public filterText: string = '';
  public filteredData: any[] = [];
  public dropdownOpen: boolean = false;

  public get dropdownElement(): HTMLElement {
    return this.elem.nativeElement.querySelector('.dropdown-list')
  };

  public get inputElement(): HTMLElement {
    return this.elem.nativeElement.querySelector('.input-object')
  };

  public hover = new MouseEvent('pointerover', {'bubbles': true});

  private readonly differ: IterableDiffer<string>;
  private openTimer: ReturnType<typeof setTimeout>;
  private filterTimer: ReturnType<typeof setTimeout>;

  constructor(
    private readonly elem: ElementRef,
    iDiff: IterableDiffers,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    this.differ = iDiff.find(this.data).create();
  }

  ngOnInit() {
    this.handleFilter();
  }

  ngDoCheck() {
    if (this.differ.diff(this.data)) {
      this.handleFilter();
    }
  }

  checkBooleanInput(value) {
    switch (value) {
      case undefined:
        return false;
      case false:
        return false;
      default:
        return true;
    }
  }

  ngAfterViewInit() {
    this.dropdownElement?.querySelectorAll('.disabled').forEach(i => {
      i.classList.remove('disabled');
    });
  }

  ngOnDestroy() {
    clearTimeout(this.openTimer);
    clearTimeout(this.filterTimer);
  }

  onChange = (values: any[]) => {
  };
  onTouched = () => {
  };

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(values: any[]): void {
    if (values) {
      this.currentValues = values;
    } else {
      this.currentValues = [];
    }
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled = disabled;
    if (disabled) {
      clearTimeout(this.openTimer);
      this.dropdownOpen = false;
      this.dropdownElement?.setAttribute('aria-expanded', 'false');
    }
  }

  onModelChange(value: any) {
    if (this.isDisabled) return;
    if (this.currentValues) {
      if (!this.currentValues.includes(value)) {
        this.currentValues.push(value);
      } else {
        this.currentValues.splice(this.currentValues.indexOf(value), 1);
      }
    }
    this.onChange(this.currentValues);
  }

  handleMouseEvents($event: PointerEvent) {
    if (!this.elem.nativeElement.contains($event.target)) {
      this.closeDropdown();
    }
  }

  handleKeyboardEvents($event: KeyboardEvent) {
    switch ($event.key) {
      case 'ArrowUp':
        if (document.activeElement.tagName == "BIIT-CHECKBOX") {
          (document.activeElement.previousElementSibling as HTMLElement)?.focus();
        }
        break;

      case 'ArrowDown':
        if (document.activeElement.tagName == "BIIT-CHECKBOX") {
          (document.activeElement.nextElementSibling as HTMLElement)?.focus();
        }
        break;

      case 'Escape':
        if (document.activeElement.tagName == "BIIT-CHECKBOX" && this.type == BiitMultiselectType.DEFAULT) {
          this.inputElement.focus();
        } else {
          this.closeDropdown();
        }
        break;

      default:
        break;
    }
  }

  handleFilter() {
    if (this.data) {
      this.sortData();
      if (this.filterText) {
        if (this.isPrimitive) {
          this.filteredData = this.data.filter(item =>
            item.toString().toLowerCase().includes(
              this.filterText.normalize('NFD').replace(/[\u0300-\u036f]/g, "").toLowerCase()));
        } else {
          this.filteredData = this.data.filter(item =>
            item[this.label].toLowerCase().includes(
              this.filterText.normalize('NFD').replace(/[\u0300-\u036f]/g, "").toLowerCase()));
        }
      } else {
        this.filteredData = this.data;
      }
    } else {
      this.filteredData = [];
    }
  }

  clearFilter() {
    this.filterText = '';
    this.handleFilter();
  }

  sortData() {
    if (this.isPrimitive) {
      if (this.isSortAsc || this.isSortDesc) {
        const direction = this.isSortAsc ? 1 : -1;
        this.data.sort((a, b) => {
          if (a > b) return direction;
          if (b > a) return -direction;
          return 0;
        });
      }
    } else if (this.isSortAsc || this.isSortDesc) {
      this.data.sort((a, b) => {
        if (this.currentValues.includes(a) && !this.currentValues.includes(b)) return -1;
        if (!this.currentValues.includes(a) && this.currentValues.includes(b)) return 1;
        if (a[this.label] < b[this.label]) return this.isSortAsc ? -1 : 1;
        if (a[this.label] > b[this.label]) return this.isSortAsc ? 1 : -1;
        return 0;
      });
    } else {
      this.data.sort((a, b) => {
        if (this.currentValues) {
          if (this.currentValues.includes(a) && !this.currentValues.includes(b)) return -1;
          if (!this.currentValues.includes(a) && this.currentValues.includes(b)) return 1;
        }
        return 0;
      });
    }
  }

  openDropdown() {
    if (this.isDisabled) return;
    clearTimeout(this.openTimer);
    clearTimeout(this.filterTimer);
    this.setTooltipComponentProperties();
    if (this.type !== BiitMultiselectType.ICON) {
      (this.inputElement as HTMLInputElement).focus();
    }

    // Setting a timeout because it doesn't load upwards/downwards css classes on execution time
    this.openTimer = setTimeout(() => {
      this.dropdownOpen = true;
      this.dropdownElement.setAttribute('aria-expanded', "true");
      this.changeDetector.detectChanges();
    }, 100);
  }

  closeDropdown() {
    clearTimeout(this.openTimer);
    clearTimeout(this.filterTimer);
    this.dropdownOpen = false;
    this.dropdownElement.setAttribute('aria-expanded', "false");
    this.filterTimer = setTimeout(() => {
      this.clearFilter();
      this.changeDetector.detectChanges();
    }, 100);
  }

  private setTooltipComponentProperties() {
    let button;
    let dropdown = this.dropdownElement;
    dropdown.style.display = 'block';

    if (this.type !== BiitMultiselectType.ICON) {
      button = this.inputElement;
    } else {
      button = this.elem.nativeElement.querySelector("button");
    }

    // Checking available screen space
    const fitsBottom = bottomCheck();
    const fitsRight = rightCheck();
    const fitsLeft = leftCheck();

    if (!fitsRight && fitsLeft) {
      dropdown.style.marginLeft = button.offsetWidth - dropdown.offsetWidth + 'px';
    } else {
      dropdown.style.marginLeft = null;
    }

    dropdown.classList.remove('onwards', 'downwards');

    if (!fitsBottom) {
      dropdown.classList.add('onwards');
      dropdown.style.marginTop = -(dropdown.offsetHeight + button.offsetHeight) + 'px';
    } else {
      dropdown.classList.add('downwards');
      dropdown.style.marginTop = null;
    }

    // Support inner functions
    function bottomCheck(): boolean {
      return button.getBoundingClientRect().bottom + dropdown.offsetHeight <= window.innerHeight ||
        button.getBoundingClientRect().top - dropdown.offsetHeight <= 0;
    }

    function rightCheck(): boolean {
      return button.getBoundingClientRect().right + dropdown.offsetWidth <= window.innerWidth;
    }

    function leftCheck(): boolean {
      return button.getBoundingClientRect().right - dropdown.offsetWidth >= 0;
    }
  }

  protected readonly BiitMultiselectType = BiitMultiselectType;
}
