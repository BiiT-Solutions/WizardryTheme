import {ChangeDetectorRef, IterableDiffers} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {BiitDropdownComponent} from './biit-dropdown.component';
import {expectPrimitiveSorting} from '../sort-test-helper';

describe('BiitDropdownComponent', () => {
  function createComponent() {
    TestBed.configureTestingModule({});
    const elementRefStub = {nativeElement: {querySelector: () => null, contains: () => false}};
    return new BiitDropdownComponent(elementRefStub as any, TestBed.inject(IterableDiffers), {detectChanges: vi.fn()} as unknown as ChangeDetectorRef);
  }

  it('should create', () => {
    const component = createComponent();
    expect(component).toBeTruthy();
  });

  it('updates filterText on clear', () => {
    const component = createComponent();
    component.filterText = 'search';

    component.clearFilter();

    expect(component.filterText).toBe('');
  });

  it('sorts primitive choices in either direction', () => {
    expectPrimitiveSorting(createComponent());
  });

  it('registers and calls onChange callback', () => {
    const component = createComponent();
    const onChange = vi.fn().mockName('onChange');
    component.registerOnChange(onChange);
    component.data = ['option'];
    component.primitive = true;

    component.onChange('value');

    expect(onChange).toHaveBeenCalledWith('value');
  });

  it('cancels a pending opening and prevents selection while disabled', () => {
    vi.useFakeTimers();
    try {
      const dropdown = document.createElement('div');
      const input = document.createElement('input');
      const elementRef = {nativeElement: {querySelector: (selector: string) => selector === '.input-object' ? input : dropdown}};
      const component = new BiitDropdownComponent(elementRef as any, TestBed.inject(IterableDiffers), {detectChanges: vi.fn()} as any);
      vi.spyOn(component as any, 'setTooltipComponentProperties').mockImplementation(() => {});
      const onChange = vi.fn();
      component.registerOnChange(onChange);
      component.openDropdown();
      component.setDisabledState(true);
      vi.runAllTimers();

      expect(component.dropdownOpen).toBe(false);
      expect(dropdown.getAttribute('aria-expanded')).toBe('false');
      component.onModelChange('one');
      expect(onChange).not.toHaveBeenCalled();

      component.setDisabledState(false);
      component.onModelChange('one');
      expect(onChange).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens the dropdown when the input receives a pointer interaction', () => {
    const input = document.createElement('input');
    const dropdown = document.createElement('div');
    const elementRef = {nativeElement: {querySelector: (selector: string) => selector === '.input-object' ? input : dropdown}};
    const cdr = {detectChanges: vi.fn()} as unknown as ChangeDetectorRef;
    const component = new BiitDropdownComponent(elementRef as any, TestBed.inject(IterableDiffers), cdr);
    vi.spyOn(globalThis, 'setTimeout').mockImplementation((callback: () => void) => {
      callback();
      return 0 as unknown as ReturnType<typeof setTimeout>;
    });

    component.openDropdown();

    expect(component.dropdownOpen).toBe(true);
    expect(dropdown.getAttribute('aria-expanded')).toBe('true');
    expect(cdr.detectChanges).toHaveBeenCalled();
  });

  it('does not select disabled options and skips them with closed-list keyboard navigation', () => {
    const component = createComponent();
    const options = [{name: 'available'}, {name: 'full', blocked: true}, {name: 'next'}];
    component.data = options;
    component.disabledField = 'blocked';
    component.currentValue = options[0];
    vi.spyOn(component, 'closeDropdown').mockImplementation(() => {});
    const onChange = vi.fn().mockName('onChange');
    component.registerOnChange(onChange);
    component.onModelChange(options[1]);
    expect(component.currentValue).toBe(options[0]);
    expect(onChange).not.toHaveBeenCalled();
    component.handleKeyboardEvents(new KeyboardEvent('keydown', {key: 'ArrowDown'}));
    expect(component.currentValue).toBe(options[2]);
    component.handleKeyboardEvents(new KeyboardEvent('keydown', {key: 'ArrowUp'}));
    expect(component.currentValue).toBe(options[0]);
  });

  it('focuses only enabled options when navigating the open list', () => {
    const host = document.createElement('div');
    host.innerHTML = '<input class="input-object"><div class="dropdown-list">'
      + '<button role="option">one</button><button role="option" disabled>full</button>'
      + '<button role="option">three</button></div>';
    document.body.appendChild(host);
    const component = new BiitDropdownComponent({nativeElement: host} as any,
      TestBed.inject(IterableDiffers), {detectChanges: vi.fn()} as unknown as ChangeDetectorRef);
    component.dropdownOpen = true;
    const input = host.querySelector('input')!;
    const options = host.querySelectorAll('button');
    input.focus();
    component.handleKeyboardEvents(new KeyboardEvent('keydown', {key: 'ArrowDown'}));
    expect(document.activeElement).toBe(options[0]);
    component.handleKeyboardEvents(new KeyboardEvent('keydown', {key: 'ArrowDown'}));
    expect(document.activeElement).toBe(options[2]);
    component.handleKeyboardEvents(new KeyboardEvent('keydown', {key: 'ArrowUp'}));
    expect(document.activeElement).toBe(options[0]);
    host.remove();
  });
});
