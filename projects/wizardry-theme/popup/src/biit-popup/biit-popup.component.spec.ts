import { ComponentFixture, TestBed } from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {CommonModule} from '@angular/common';

import { BiitPopupComponent } from './biit-popup.component';

describe('BiitPopupComponent', () => {
  let component: BiitPopupComponent;
  let fixture: ComponentFixture<BiitPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitPopupComponent ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes an accessible close button that emits the existing event', () => {
    fixture = TestBed.createComponent(BiitPopupComponent);
    component = fixture.componentInstance;
    component.closable = true;
    component.closeAriaLabel = 'Cerrar';
    const closed = vi.fn();
    component.closed.subscribe(closed);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('#popup-x-button');
    expect(button).toBeTruthy();
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Cerrar');
    button.click();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('only makes the backdrop actionable when outside closing is enabled', () => {
    let backdrop: HTMLElement = fixture.nativeElement.querySelector('.popup-background');
    expect(backdrop.tagName).toBe('DIV');
    expect(backdrop.getAttribute('aria-hidden')).toBe('true');

    fixture = TestBed.createComponent(BiitPopupComponent);
    component = fixture.componentInstance;
    component.closableOutside = true;
    component.closeAriaLabel = 'Cerrar';
    const closed = vi.fn();
    component.closed.subscribe(closed);
    fixture.detectChanges();
    backdrop = fixture.nativeElement.querySelector('.popup-background');
    expect(backdrop.tagName).toBe('BUTTON');
    expect(backdrop.getAttribute('aria-label')).toBe('Cerrar');
    backdrop.click();
    expect(closed).toHaveBeenCalledOnce();
  });
});
