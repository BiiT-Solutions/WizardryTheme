import {BiitNavMenuComponent} from './biit-nav-menu.component';
import {ElementRef} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {BiitNavMenuModule} from './biit-nav-menu.module';

describe('BiitNavMenuComponent', () => {
  it('should create', () => {
    const routerStub = {};
    const contextMenuServiceStub = {show: () => undefined};

    const component = new BiitNavMenuComponent(routerStub as any, contextMenuServiceStub as any);

    expect(component).toBeTruthy();
  });

  it('initializes with empty routes array', () => {
    const routerStub = {};
    const contextMenuServiceStub = {show: () => undefined};
    const component = new BiitNavMenuComponent(routerStub as any, contextMenuServiceStub as any);

    expect(component.routes).toEqual([]);
  });

  it('initializes with no overflow visible', () => {
    const routerStub = {};
    const contextMenuServiceStub = {show: () => undefined};
    const component = new BiitNavMenuComponent(routerStub as any, contextMenuServiceStub as any);

    expect((component as any).hasOverflow).toBe(false);
    expect((component as any).showLeft).toBe(false);
    expect((component as any).showRight).toBe(false);
  });

  it('cancels pending menu work and disconnects observers on destruction', () => {
    vi.useFakeTimers();
    try {
      const show = vi.fn();
      const disconnect = vi.spyOn(ResizeObserver.prototype, 'disconnect');
      const component = new BiitNavMenuComponent({} as any, {show} as any);
      component.menuCanvas = new ElementRef(document.createElement('div'));
      component.ngAfterViewInit();
      component.onContextMenu({path: 'parent', children: []}, document.createElement('div'));

      component.ngOnDestroy();
      vi.runAllTimers();

      expect(show).not.toHaveBeenCalled();
      expect(disconnect).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders actionable navigation as native buttons and prevents disabled clicks', async () => {
    await TestBed.configureTestingModule({
      imports: [BiitNavMenuModule],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitNavMenuComponent);
    fixture.componentRef.setInput('routes', [
      {path: 'enabled', title: 'Enabled', children: []},
      {path: 'disabled', title: 'Disabled', children: [], data: {disabled: true}},
    ]);
    const handler = vi.spyOn(fixture.componentInstance, 'onContextMenu').mockImplementation(() => {});
    fixture.detectChanges();

    const items: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.navbar-menu-canvas .item');
    expect(items.length).toBe(2);
    expect(items[0].tagName).toBe('BUTTON');
    expect(items[0].type).toBe('button');
    expect(items[0].getAttribute('aria-haspopup')).toBe('menu');
    expect(items[0].getAttribute('aria-expanded')).toBe('false');
    items[0].click();
    items[1].click();
    expect(items[1].disabled).toBe(true);
    expect(handler).toHaveBeenCalledOnce();
    fixture.destroy();
  });
});

