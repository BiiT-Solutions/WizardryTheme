import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BiitSliderRangeComponent } from './biit-slider-range.component';
import {BiitSliderRangeModule} from './biit-slider-range.module';

describe('BiitSliderComponent', () => {
  let component: BiitSliderRangeComponent;
  let fixture: ComponentFixture<BiitSliderRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitSliderRangeComponent ]
    })
    .overrideComponent(BiitSliderRangeComponent, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitSliderRangeComponent);
    component = fixture.componentInstance;
    component.min = 0;
    component.max = 10;
    component.writeValue([2, 8]);
    vi.spyOn(component, 'progressScript').mockImplementation(() => {});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the bounds when a form writes a null range', () => {
    component.writeValue(null);
    expect((component as any).value).toEqual([0, 10]);
  });

  it('enforces the configured separator between both thumbs', () => {
    (component as any).slider1 = { nativeElement: { value: 7 } };
    (component as any).slider2 = { nativeElement: { value: 8 } };
    component.separator = 2;
    component.step = 1;

    component.checkValues('ranger1');

    expect((component as any).value[0]).toBe(6);
  });
});

describe('BiitSliderRangeComponent accessibility', () => {
  it('renders distinct, customizable names for the range handles', async () => {
    await TestBed.configureTestingModule({imports: [BiitSliderRangeModule]}).compileComponents();
    const fixture = TestBed.createComponent(BiitSliderRangeComponent);
    const component = fixture.componentInstance;
    component.min = 0;
    component.max = 10;
    component.ticks = 0;
    component.minimumAriaLabel = 'Lower bound';
    component.maximumAriaLabel = 'Upper bound';
    component.writeValue([2, 8]);
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input[type="range"]');
    expect(inputs[0].getAttribute('aria-label')).toBe('Lower bound');
    expect(inputs[1].getAttribute('aria-label')).toBe('Upper bound');
    inputs[0].value = '2';
    inputs[1].value = '8';
    component.progressScript('ranger1');
    expect(fixture.nativeElement.querySelector('.tooltip').textContent).toBe('2');
    component.progressScript('ranger2');
    expect(fixture.nativeElement.querySelector('.tooltip').textContent).toBe('8');
  });
});
