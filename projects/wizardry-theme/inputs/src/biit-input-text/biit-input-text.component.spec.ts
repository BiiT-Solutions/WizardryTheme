import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BiitInputTextComponent, Type } from './biit-input-text.component';

describe('BiitInputTextComponent', () => {
  let component: BiitInputTextComponent;
  let fixture: ComponentFixture<BiitInputTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitInputTextComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitInputTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('validates complete email addresses, including uppercase addresses', () => {
    component.type = Type.EMAIL;
    component.ngOnInit();
    for (const address of ['User.Name+tag@Example.COM', 'user@example.co.uk']) {
      component.value = address;
      component.validateInput();
      expect(component.regExError, address).toBe(false);
    }
    for (const address of ['user@example', 'user@@example.com', 'user@example..com', 'user name@example.com']) {
      component.value = address;
      component.validateInput();
      expect(component.regExError, address).toBe(true);
    }
  });
});
