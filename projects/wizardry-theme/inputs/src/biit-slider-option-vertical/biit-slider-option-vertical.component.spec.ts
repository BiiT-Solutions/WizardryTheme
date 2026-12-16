import { ComponentFixture, TestBed } from '@angular/core/testing';
import {ElementRef} from '@angular/core';

import { BiitSliderOptionVerticalComponent } from './biit-slider-option-vertical.component';

describe('BiitSliderComponent', () => {
  let component: BiitSliderOptionVerticalComponent;
  let fixture: ComponentFixture<BiitSliderOptionVerticalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitSliderOptionVerticalComponent ]
    })
    .overrideComponent(BiitSliderOptionVerticalComponent, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitSliderOptionVerticalComponent);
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

  it('exposes the selected option index', () => {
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
