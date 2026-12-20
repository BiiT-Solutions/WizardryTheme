import {
  Component,
  ChangeDetectorRef,
  DoCheck,
  ElementRef,
  forwardRef,
  Input,
  IterableDiffer,
  IterableDiffers,
  OnInit,
  OnDestroy
} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import {coerceBooleanProperty} from "@angular/cdk/coercion";
import {biitIcon} from '@biit-solutions/biit-icons-collection';
@Component({
    selector: 'biit-dropdown',
    templateUrl: './biit-dropdown.component.html',
    styleUrls: ['./biit-dropdown.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitDropdownComponent),
            multi: true
        }
    ],
    host: {
        '(document:pointerdown)': 'handleMouseEvents($event)'
    },
    standalone: false
})
export class BiitDropdownComponent implements ControlValueAccessor, OnInit, DoCheck, OnDestroy {

  @Input() title: string;
  /** Accessible name for the close button; callers can localize it. */
  @Input() closeOptionsAriaLabel = 'Close options';
  @Input() label: string = '';
  @Input() value: string = '';
  @Input() descriptionLabel: string = '';
  @Input() description: string = '';
  @Input() data: any[] = [];
  /** Object property indicating that an individual option cannot be selected. */
  @Input() disabledField: string = '';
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
  @Input() icon: biitIcon;

  public currentValue;
  public filterText: string = '';
  public filteredData: any[];
  public dropdownOpen: boolean = false;
  public get dropdownElement(): HTMLElement {return this.elem.nativeElement.querySelector('.dropdown-list')}
  public get inputElement(): HTMLElement {return this.elem.nativeElement.querySelector('.input-object')}

  private readonly differ: IterableDiffer<string>;
  private openTimer: ReturnType<typeof setTimeout>;

  constructor(
    private readonly elem: ElementRef,
    iDiff: IterableDiffers,
    private readonly cdr: ChangeDetectorRef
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

  ngOnDestroy() {
    clearTimeout(this.openTimer);
  }

  onChange = (value: any) => {};
  onTouched = () => {};

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(value: any): void {
    this.currentValue = this.isPrimitive ? this.data.find(i => i[this.value] === value) : value;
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
    if (this.isDisabled || this.isOptionDisabled(value)) {
      return;
    }
    this.currentValue = value;
    this.closeDropdown();
    this.onChange(this.isPrimitive ? value[this.value] : value);
  }

  isOptionDisabled(item: any): boolean {
    return !!this.disabledField && !!item && !!item[this.disabledField];
  }

  private moveSelection(direction: number): void {
    let index = this.data.indexOf(this.currentValue);
    if (index < 0 && direction < 0) {
      return;
    }
    for (index += direction; index >= 0 && index < this.data.length; index += direction) {
      if (!this.isOptionDisabled(this.data[index])) {
        this.onModelChange(this.data[index]);
        return;
      }
    }
  }

  private focusOption(direction: number): void {
    const options = Array.from(this.dropdownElement.querySelectorAll<HTMLButtonElement>('button[role="option"]:not(:disabled)'));
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const target = direction > 0 ? options[index + 1] : options[index - 1];
    if (target) {
      target.focus();
    } else if (direction < 0 && index === 0) {
      this.inputElement?.focus();
    }
  }

  handleMouseEvents($event: PointerEvent) {
    if (this.dropdownOpen && !this.elem.nativeElement.contains($event.target)) {
      this.closeDropdown();
    }
  }

  handleKeyboardEvents($event: KeyboardEvent) {
    switch ($event.key) {
      case 'ArrowUp':
        if (this.dropdownOpen){
          this.focusOption(-1);
        } else {
          this.moveSelection(-1);
        }
        break;

      case 'ArrowDown':
        if (this.dropdownOpen){
          this.focusOption(1);
        } else {
          this.moveSelection(1);
        }
        break;

      case 'Escape':
        if (document.activeElement.tagName == "BUTTON") {
          this.inputElement.focus();
        } else {
          this.closeDropdown();
        }
        break;

      default:
        break;
    }
    $event.stopPropagation();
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
    if (!this.isSortAsc && !this.isSortDesc) {
      return;
    }
    if (this.isPrimitive) {
      const direction = this.isSortAsc ? 1 : -1;
      this.data.sort((a, b) => {
        if (a > b) return direction;
        if (b > a) return -direction;
        return 0;
      });
    } else {
      this.data.sort((a,b) => {
        if (a[this.label] < b[this.label]) return this.isSortAsc ? -1 : 1;
        if (a[this.label] > b[this.label]) return this.isSortAsc ? 1 : -1;
        return 0;
      });
    }
  }

  openDropdown() {
    if (this.isDisabled) return;
    this.setTooltipComponentProperties();
    if (!this.icon) {
      (this.inputElement as HTMLInputElement).focus();
    }

    // Setting a timeout because it doesn't load upwards/downwards css classes on execution time
    clearTimeout(this.openTimer);
    this.openTimer = setTimeout(() => {
      this.dropdownOpen = true;
      this.dropdownElement.setAttribute('aria-expanded', "true");
      this.cdr.detectChanges();
    }, 100);
  }

  closeDropdown() {
    clearTimeout(this.openTimer);
    this.dropdownOpen = false;
    this.dropdownElement.setAttribute('aria-expanded', "false");
    this.cdr.detectChanges();
    setTimeout(() => { this.clearFilter(); }, 1000);
  }

  private setTooltipComponentProperties() {
    let button;
    let dropdown = this.dropdownElement;
    dropdown.style.display = 'block';

    if (!this.icon) {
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
}
