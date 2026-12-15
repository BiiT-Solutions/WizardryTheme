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
    const checkbox = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox.getAttribute('aria-label')).toBe('Availability');
    expect(checkbox.indeterminate).toBe(true);
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(checkbox.indeterminate).toBe(false);
  });
});
