import {AfterViewChecked, Component, ElementRef, forwardRef, Input, ViewChild, ViewEncapsulation} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";
import {setSliderTooltipText} from '../slider-tooltip';

@Component({
    selector: 'biit-slider',
    templateUrl: './biit-slider.component.html',
    styleUrls: ['./biit-slider.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitSliderComponent),
            multi: true
        }
    ],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class BiitSliderComponent implements ControlValueAccessor, AfterViewChecked {
  @Input() min: number;
  @Input() max: number;
  @Input() step: number;
  @Input() ticks: number;
  @Input() labels: string[] = [];
  /** Accessible name; callers can supply a localized, context-specific label. */
  @Input() ariaLabel = 'Value';
  @Input() showTooltip: boolean = true;

  protected value: number;
  protected disabled: boolean = false;
  protected tooltipBoxVisible: boolean = false;

  @ViewChild('ranger') slider: ElementRef;
  @ViewChild('tooltip') tooltip: ElementRef;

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

  writeValue(value: number): void {
    this.value = value;
  }

  ngAfterViewChecked() {
    this.progressScript();
  }

  progressScript() {
    const slider = this.slider.nativeElement;
    const tooltip = this.tooltip.nativeElement;
    const progress = ((slider.value - slider.min) * 100) / (slider.max - slider.min);

    // Set slider bar background colors according to progress
    this.slider.nativeElement.style.background = `linear-gradient(to right, var(--main-color) ${progress}%, #D7D7D7 ${progress}%)`;

    // Set slider tooltip position
    const tooltipPosition = (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.15) - (progress * 0.2);
    setSliderTooltipText(tooltip, slider.value);
    tooltip.style.left = `calc(${progress}% + (${tooltipPosition}px))`;
  }

  updateValue(index: number) {
    if (this.disabled) return;
    const result = this.tickValue(index);
    this.writeValue(result);
    this.onChange(this.value);
  }

  protected tickValue(index: number): number {
    return this.ticks > 1 ? this.min + ((this.max - this.min) / (this.ticks - 1) * index) : this.min;
  }
}
