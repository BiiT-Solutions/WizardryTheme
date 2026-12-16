import {TestBed} from '@angular/core/testing';
import {BiitDropdownComponent} from './biit-dropdown/biit-dropdown.component';
import {BiitDropdownModule} from './biit-dropdown/biit-dropdown.module';
import {BiitMultiselectComponent} from './biit-multiselect/biit-multiselect.component';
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

  it('reflects the selected multiselect options', async () => {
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
  });
});
