import {Component, EventEmitter, forwardRef, Input, OnInit, Output} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";
import {biitIcon} from '@biit-solutions/biit-icons-collection';
import {TRANSLOCO_SCOPE} from "@jsverse/transloco";
import {coerceBooleanProperty} from "@angular/cdk/coercion";

@Component({
    selector: 'biit-input-text',
    templateUrl: './biit-input-text.component.html',
    styleUrls: ['./biit-input-text.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => BiitInputTextComponent),
            multi: true
        },
        {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/inputs', alias: "inputs" }
        }
    ],
    standalone: false
})
export class BiitInputTextComponent implements ControlValueAccessor, OnInit {

  @Input() set placeholder(placeholder: string) {
    this._placeholder = placeholder;
  }
  protected _placeholder = '';
  @Input() error: string | undefined;
  @Input() description: string;
  @Input() info: string;
  @Input() type: Type;
  @Input() icon: biitIcon;
  @Input() actionAriaLabel: string = '';
  @Input() fieldName: string;
  @Input() disabled;
  @Input() required;
  @Input() readonly;
  @Input() min: number;
  @Input() max: number;
  @Input() minLength: number;
  @Input() maxLength: number;
  @Input() regEx: RegExp;
  @Output() actionPerformed: EventEmitter<string> = new EventEmitter<string>();
  /** @deprecated Use actionPerformed. */
  @Output() get onActionPerformed() { return this.actionPerformed; } // NOSONAR: legacy public output

  reveal: boolean = false;
  value: string;
  minLengthError: boolean = false;
  regExError: boolean = false;
  protected readonly Type = Type;

  ngOnInit() {
    this.disabled = coerceBooleanProperty(this.disabled);
    this.required = coerceBooleanProperty(this.required);
    this.readonly = coerceBooleanProperty(this.readonly);

    if (this.type == Type.EMAIL) {
      // Check the whole address without a complex, backtracking-heavy RFC regex.
      this.regEx = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
    }
  }

  validateInput() {
    if (this.value !== undefined) {
      if (this.regEx) {
        this.regExError = !this.regEx.test(this.value);
      }
      if (this.minLength) {
        this.minLengthError = this.value.length < this.minLength;
      }
    } else {
      this.regExError = false;
      this.minLengthError = false;
    }
  }

  onChange = (_: any) => {};
  onTouch = () => {};

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

  writeValue(value: string): void {
    this.value = value;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  protected checkValue(event: KeyboardEvent) {
    if (this.type === Type.NUMBER) {
      const input = event.target as HTMLInputElement;
      const cursorPos = input.selectionStart ?? 0;
      const value = input.value;

      // Allow digits and control keys
      if (/\d/.test(event.key) || ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(event.key)) {
        return;
      }
      // Allow '-' only at the start and if not already present
      if (event.key === '-' && cursorPos === 0 && !value.startsWith('-')) {
        return;
      }
      // Allow '.' or ',' only if neither is present
      if ((event.key === '.' || event.key === ',') && !value.includes('.') && !value.includes(',')) {
        return;
      }
      event.preventDefault();
    }
  }
}

export enum Type {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  EMAIL = 'EMAIL',
  PASSWORD = 'PASSWORD'
}
