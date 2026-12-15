import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BiitTernaryToggleComponent } from './biit-ternary-toggle.component';

describe('BiitTernaryToogleComponent', () => {
  let component: BiitTernaryToggleComponent;
  let fixture: ComponentFixture<BiitTernaryToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitTernaryToggleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitTernaryToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes its three-state value and customizable accessible name', () => {
    fixture.componentRef.setInput('ariaLabel', 'Availability');
    component.writeValue(undefined);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[role="checkbox"]') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Availability');
    expect(button.getAttribute('aria-checked')).toBe('mixed');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-checked')).toBe('true');
  });
});
