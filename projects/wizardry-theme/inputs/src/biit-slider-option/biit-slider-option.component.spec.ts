import { ComponentFixture, TestBed } from '@angular/core/testing';
import {ElementRef} from '@angular/core';

import { BiitSliderOptionComponent } from './biit-slider-option.component';

describe('BiitSliderComponent', () => {
  let component: BiitSliderOptionComponent;
  let fixture: ComponentFixture<BiitSliderOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitSliderOptionComponent ]
    })
    .overrideComponent(BiitSliderOptionComponent, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitSliderOptionComponent);
    component = fixture.componentInstance;
    component.data = [
      { value: 'a', label: 'A', description: '' },
      { value: 'b', label: 'B', description: '' }
    ];
    component.writeValue('a');
    vi.spyOn(component, 'progressScript').mockImplementation(() => {});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('computes the label percentage from the labelled options', () => {
    expect(component.labelPercent).toBe('45%');
    expect(component.index).toBe(0);
  });

  it('renders option values as text rather than HTML in the tooltip', () => {
    vi.mocked(component.progressScript).mockRestore();
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.value = '0';
    const tooltip = document.createElement('div');
    component.slider = new ElementRef(slider);
    component.tooltip = new ElementRef(tooltip);
    component.data[0].value = '<img src=x onerror=alert(1)>';

    component.progressScript();

    expect(tooltip.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(tooltip.querySelector('img')).toBeNull();
  });
});
