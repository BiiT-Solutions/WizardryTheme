import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { BiitLoginComponent } from './biit-login.component';

describe('BiitLoginComponent', () => {
  let component: BiitLoginComponent;
  let fixture: ComponentFixture<BiitLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitLoginComponent ],
      providers: [
        {
          provide: TranslocoService,
          useValue: {
            translate: (key: string) => key
          }
        }
      ]
    })
    .overrideComponent(BiitLoginComponent, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('generates a keyId with two characters', () => {
    expect((component as any).keyId.length).toBe(2);
  });

  it('generates passwords with secure random bytes and a permitted length', () => {
    const random = vi.spyOn(globalThis.crypto, 'getRandomValues');
    const password = component.generatePassword();
    expect(random).toHaveBeenCalled();
    expect(password.length).toBeGreaterThanOrEqual(12);
    expect(password.length).toBeLessThanOrEqual(25);
    expect(password).toMatch(/^[A-Za-z\d@$!%*?&]+$/);
  });

  it('does not fall back to insecure randomness', () => {
    vi.spyOn(globalThis, 'crypto', 'get').mockReturnValue(undefined as any);
    expect(() => component.generatePassword()).toThrow('Secure random number generation is unavailable');
  });
});
