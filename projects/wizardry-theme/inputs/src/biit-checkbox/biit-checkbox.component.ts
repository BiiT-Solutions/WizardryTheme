import {Component, EventEmitter, forwardRef, Input, Output} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';

@Component({
    selector: 'biit-checkbox',
    templateUrl: 'biit-checkbox.component.html',
    styleUrls: ['biit-checkbox.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitCheckboxComponent),
            multi: true
        }
    ],
    standalone: false
})
export class BiitCheckboxComponent implements ControlValueAccessor {
  @Input() disabled = false;
  @Input() description: string;
  @Input() showAlwaysDescription = false;
  @Output() valueChange: EventEmitter<boolean> = new EventEmitter<boolean>();
  /** @deprecated Use valueChange. */
  @Output() get onValueChange() { return this.valueChange; } // NOSONAR: legacy public output
  checked: any;

  onChange = (value: any) => {
  };
  onTouched = () => {
  };

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(checked: boolean): void {
    this.checked = checked;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  onModelChange(event: boolean) {
    this.checked = event;
    this.onChange(event);
    this.valueChange.emit(this.checked);
  }
}
