import {BiitNavMenuComponent} from './biit-nav-menu.component';
import {ElementRef} from '@angular/core';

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
});

