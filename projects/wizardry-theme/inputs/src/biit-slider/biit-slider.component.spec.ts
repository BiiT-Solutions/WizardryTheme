import { ComponentFixture, TestBed } from '@angular/core/testing';
import {FormsModule} from '@angular/forms';

import { BiitSliderComponent } from './biit-slider.component';

describe('BiitSliderComponent', () => {
  let component: BiitSliderComponent;
  let fixture: ComponentFixture<BiitSliderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitSliderComponent ],
      imports: [FormsModule],
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitSliderComponent);
    component = fixture.componentInstance;
    component.min = 0;
    component.max = 100;
    vi.spyOn(component, 'progressScript').mockImplementation(() => {});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the model based on the selected tick', () => {
    const onChange = vi.fn().mockName('onChange');
    component.min = 10;
    component.max = 30;
    component.ticks = 3;
    component.registerOnChange(onChange);

    component.updateValue(1);

    expect((component as any).value).toBe(20);
    expect(onChange).toHaveBeenCalledWith(20);
  });

  it('renders keyboard-accessible ticks and disables them with the control', async () => {
    component.ticks = 3;
    component.labels = ['Low', 'Medium', 'High'];
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.ticks button');
    expect(buttons.length).toBe(3);
    expect(buttons[1].getAttribute('aria-label')).toBe('Medium');
    buttons[1].click();
    expect(onChange).toHaveBeenCalledWith(50);

    component.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(buttons[1].disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true);
    component.updateValue(2);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
