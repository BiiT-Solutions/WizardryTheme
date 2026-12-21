import { ComponentFixture, TestBed } from '@angular/core/testing';
import {CommonModule} from '@angular/common';

import { MetaElementComponent } from './meta-element.component';
import {SanitizedSvgDirective} from './sanitized-svg.directive';

describe('MetaElementComponent', () => {
  let component: MetaElementComponent;
  let fixture: ComponentFixture<MetaElementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MetaElementComponent, SanitizedSvgDirective],
      imports: [CommonModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MetaElementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders SVG paths while removing scriptable content', () => {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M0 0 L1 1');
    path.setAttribute('onload', 'alert(1)');
    const script = document.createElementNS('http://www.w3.org/2000/svg', 'script');
    script.textContent = 'alert(1)';
    const link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
    link.setAttribute('href', 'javascript:alert(1)');
    icon.append(path, script, link);
    fixture.componentRef.setInput('icon', icon);
    fixture.componentRef.setInput('iconAriaLabel', 'Elemento del gráfico');

    fixture.detectChanges();

    const rendered = fixture.nativeElement.querySelector('svg');
    expect(rendered.getAttribute('role')).toBe('img');
    expect(rendered.getAttribute('aria-label')).toBe('Elemento del gráfico');
    expect(rendered.querySelector('path')).toBeTruthy();
    expect(rendered.querySelector('path').hasAttribute('onload')).toBe(false);
    expect(rendered.querySelector('script')).toBeNull();
    expect(rendered.querySelector('a').hasAttribute('href')).toBe(false);
  });
});
