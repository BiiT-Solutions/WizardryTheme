import {
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  Input,
  ViewChild
} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";

@Component({
    selector: 'biit-slider-option-vertical',
    templateUrl: './biit-slider-option-vertical.component.html',
    styleUrls: ['./biit-slider-option-vertical.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitSliderOptionVerticalComponent),
            multi: true
        }
    ],
    standalone: false
})
export class BiitSliderOptionVerticalComponent implements ControlValueAccessor, AfterViewChecked {
  @Input() data: { value: string | number, label: string, description: string }[];
  /** Accessible name; callers can supply a localized, context-specific label. */
  @Input() ariaLabel = 'Value';
  @Input() inverted = false;
  @Input() showDescription = true;
  @Input() showTooltip: boolean = true;

  get index() {
    return this.data.findIndex(i => i.value == this.value);
  }

  protected value: string | number;
  protected disabled: boolean = false;
  protected tooltipBoxVisible: boolean = false;

  @ViewChild('rangerVer') slider: ElementRef;
  @ViewChild('tooltip') tooltip: ElementRef;

  constructor(private readonly cdRef: ChangeDetectorRef) {
  }

  onChange = (_: any) => {
  };
  onTouch = () => {
  };

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  writeValue(value: string | number): void {
    this.value = value;
  }

  ngAfterViewChecked() {
    this.progressScript();
    this.cdRef.detectChanges();
  }

  progressScript() {
    const slider = this.slider.nativeElement;
    const tooltip = this.tooltip.nativeElement;

    const progress = ((slider.value - slider.min) * 100) / (slider.max - slider.min);

    // Set slider bar background colors according to progress
    if (!this.inverted) {
      this.slider.nativeElement.style.background = `linear-gradient(to top, var(--main-color) ${progress}%, #D7D7D7 ${progress}%)`;
    } else {
      this.slider.nativeElement.style.background = `linear-gradient(to bottom, var(--main-color) ${progress}%, #D7D7D7 ${progress}%)`;
    }

    // Set tooltip text
    const tooltipText = document.createElement('span');
    tooltipText.textContent = String(this.data[slider.value].value);
    tooltip.replaceChildren(tooltipText);

    // Set slider tooltip position
    const tooltipPosition = (-Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.5) - (progress * 0.16);
    tooltipText.style.left = 'calc(-6px + -50%)';

    if (!this.inverted) {
      tooltip.style.bottom = `calc(${progress}% + (${tooltipPosition}px) + 2rem)`;
    } else {
      tooltip.style.top = `calc(${progress}% + (${tooltipPosition}px) - 1.5rem)`;
    }
  }
}
