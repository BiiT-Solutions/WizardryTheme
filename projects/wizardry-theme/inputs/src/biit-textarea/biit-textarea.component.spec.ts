import {BiitTextareaComponent} from './biit-textarea.component';
import {TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';

describe('BiitTextareaComponent', () => {
  it('should create', () => {
    const component = new BiitTextareaComponent();

    expect(component).toBeTruthy();
  });

  it('handles legacy resize inputs independently', () => {
    const component = new BiitTextareaComponent();
    component.legacyResizeX = false;
    component.legacyResizeY = true;
    component.ngOnInit();
    expect(component.resize).toBe('vertical');
  });

  it('reflects required, readonly and form-disabled state on the native textarea', async () => {
    await TestBed.configureTestingModule({
      declarations: [BiitTextareaComponent],
      imports: [FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitTextareaComponent);
    const component = fixture.componentInstance;
    component.readonly = true;
    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    let textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    expect(textarea.required).toBe(false);
    expect(textarea.readOnly).toBe(true);
    expect(textarea.disabled).toBe(true);

    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('readonly', false);
    component.setDisabledState(false);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    textarea = fixture.nativeElement.querySelector('textarea');
    expect(textarea.required).toBe(true);
    expect(textarea.readOnly).toBe(false);
    expect(textarea.disabled).toBe(false);
  });
});

