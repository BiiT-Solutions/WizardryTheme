import {TestBed} from '@angular/core/testing';
import {BiitDropdownComponent} from './biit-dropdown/biit-dropdown.component';
import {BiitDropdownModule} from './biit-dropdown/biit-dropdown.module';
import {BiitMultiselectComponent, BiitMultiselectType} from './biit-multiselect/biit-multiselect.component';
import {BiitMultiselectModule} from './biit-multiselect/biit-multiselect.module';

describe('selection accessibility', () => {
  it('reflects the selected dropdown item in aria-selected', async () => {
    await TestBed.configureTestingModule({imports: [BiitDropdownModule]}).compileComponents();
    const fixture = TestBed.createComponent(BiitDropdownComponent);
    const component = fixture.componentInstance;
    component.data = ['one', 'two'];
    component.primitive = true;
    component.currentValue = 'two';
    component.dropdownOpen = true;
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(options[0].getAttribute('aria-selected')).toBe('false');
    expect(options[1].getAttribute('aria-selected')).toBe('true');
  });

  it('reflects selected and disabled multiselect options', async () => {
    await TestBed.configureTestingModule({imports: [BiitMultiselectModule]}).compileComponents();
    const fixture = TestBed.createComponent(BiitMultiselectComponent);
    const component = fixture.componentInstance;
    component.data = ['one', 'two'];
    component.primitive = true;
    component.currentValues = ['two'];
    component.dropdownOpen = true;
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(options[0].getAttribute('aria-selected')).toBe('false');
    expect(options[1].getAttribute('aria-selected')).toBe('true');
    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(options[1].querySelector('input').disabled).toBe(true);
    const changed = vi.fn();
    component.registerOnChange(changed);
    component.onModelChange('two');
    expect(changed).not.toHaveBeenCalled();
    expect(component.currentValues).toEqual(['two']);
    component.setDisabledState(false);
    component.dropdownOpen = true;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(options[1].querySelector('input').disabled).toBe(false);
    component.onModelChange('two');
    expect(changed).toHaveBeenCalledOnce();
  });

  it('exposes selected chips as localized removal buttons and prevents disabled changes', async () => {
    await TestBed.configureTestingModule({imports: [BiitMultiselectModule]}).compileComponents();
    const fixture = TestBed.createComponent(BiitMultiselectComponent);
    const component = fixture.componentInstance;
    component.type = BiitMultiselectType.CHIPS;
    component.data = ['one', 'two'];
    component.primitive = true;
    component.currentValues = ['one', 'two'];
    component.removeItemAriaLabel = 'Eliminar';
    const changed = vi.fn();
    component.registerOnChange(changed);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.chips-item');
    expect(button.getAttribute('aria-label')).toBe('Eliminar: one');
    button.click();
    fixture.detectChanges();
    expect(component.currentValues).toEqual(['two']);
    expect(changed).toHaveBeenCalledOnce();

    await fixture.whenStable();
    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const remaining: HTMLButtonElement = fixture.nativeElement.querySelector('.chips-item');
    expect(remaining.disabled).toBe(true);
    remaining.click();
    expect(component.currentValues).toEqual(['two']);
    expect(changed).toHaveBeenCalledOnce();
  });
});
