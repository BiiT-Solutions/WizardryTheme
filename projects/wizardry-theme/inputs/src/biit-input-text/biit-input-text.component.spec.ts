import { ComponentFixture, TestBed } from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {provideTransloco, TranslocoModule} from '@jsverse/transloco';
import {of} from 'rxjs';
import inputEn from '../i18n/en.json';

import { BiitInputTextComponent, Type } from './biit-input-text.component';

class TranslationLoader {
  getTranslation() { return of(inputEn); }
}

describe('BiitInputTextComponent', () => {
  let component: BiitInputTextComponent;
  let fixture: ComponentFixture<BiitInputTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitInputTextComponent ],
      imports: [FormsModule, TranslocoModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideTransloco({
        config: {availableLangs: ['en'], defaultLang: 'en'},
        loader: TranslationLoader,
      })],
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitInputTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses a button to reveal passwords and emits the action', () => {
    component.type = Type.PASSWORD;
    component.value = 'secret';
    const action = vi.fn();
    component.actionPerformed.subscribe(action);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.input-show-icon-container');
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(action).toHaveBeenCalledWith('secret');
  });

  it('reflects required, readonly and form-disabled state on the native input', async () => {
    component.required = false;
    component.readonly = true;
    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    let input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.required).toBe(false);
    expect(input.readOnly).toBe(true);
    expect(input.disabled).toBe(true);

    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('readonly', false);
    component.setDisabledState(false);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
    expect(input.required).toBe(true);
    expect(input.readOnly).toBe(false);
    expect(input.disabled).toBe(false);
  });

  it('validates complete email addresses, including uppercase addresses', () => {
    component.type = Type.EMAIL;
    component.ngOnInit();
    for (const address of ['User.Name+tag@Example.COM', 'user@example.co.uk']) {
      component.value = address;
      component.validateInput();
      expect(component.regExError, address).toBe(false);
    }
    for (const address of ['user@example', 'user@@example.com', 'user@example..com', 'user name@example.com']) {
      component.value = address;
      component.validateInput();
      expect(component.regExError, address).toBe(true);
    }
  });
});
