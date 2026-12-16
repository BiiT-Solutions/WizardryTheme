import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BiitIconComponent } from './biit-icon.component';
import {BiitIconService} from './biit-icon.service';

describe('BiitIconComponent', () => {
  let component: BiitIconComponent;
  let fixture: ComponentFixture<BiitIconComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BiitIconComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BiitIconComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sanitizes registered SVG content before rendering', () => {
    const icons = TestBed.inject(BiitIconService);
    icons.registerIcons([{
      name: 'search',
      data: '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><path d="M0 0 L1 1" onclick="alert(1)"/></svg>',
    }]);
    component.name = 'search';
    fixture.detectChanges();

    const svg: SVGElement = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg.hasAttribute('onload')).toBe(false);
    expect(svg.querySelector('script')).toBeNull();
    expect(svg.querySelector('path')?.hasAttribute('onclick')).toBe(false);
    expect(svg.querySelector('path')?.getAttribute('d')).toBe('M0 0 L1 1');
  });
});
