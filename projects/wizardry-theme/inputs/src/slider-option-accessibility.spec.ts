import {CUSTOM_ELEMENTS_SCHEMA, Type} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {BiitSliderOptionComponent} from './biit-slider-option/biit-slider-option.component';
import {BiitSliderOptionVerticalComponent} from './biit-slider-option-vertical/biit-slider-option-vertical.component';

describe.each([
  ['horizontal', BiitSliderOptionComponent],
  ['vertical', BiitSliderOptionVerticalComponent],
] as const)('%s option slider accessibility', (_orientation, type) => {
  it('renders selectable buttons and disables them with the range control', async () => {
    await TestBed.configureTestingModule({
      declarations: [type],
      imports: [FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    const fixture = TestBed.createComponent(type as Type<BiitSliderOptionComponent | BiitSliderOptionVerticalComponent>);
    const component = fixture.componentInstance;
    component.data = [
      {value: 'one', label: 'One', description: ''},
      {value: 'two', label: 'Two', description: ''},
    ];
    component.writeValue('one');
    component.inverted = true;
    const changed = vi.fn();
    component.registerOnChange(changed);
    vi.spyOn(component, 'progressScript').mockImplementation(() => {});
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.ticks button');
    expect(buttons.length).toBe(2);
    buttons[0].click();
    expect(changed).toHaveBeenCalledWith('two');

    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(buttons[0].disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true);
    buttons[0].click();
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
