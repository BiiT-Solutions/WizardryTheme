import {IterableDiffers} from '@angular/core';
import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {BiitMultiselectComponent, BiitMultiselectType} from './biit-multiselect.component';
import {expectPrimitiveSorting} from '../sort-test-helper';

describe('BiitMultiselectComponent', () => {
  function createComponent() {
    TestBed.configureTestingModule({});
    const elementRefStub = {nativeElement: {querySelector: () => null, contains: () => false}};
    return new BiitMultiselectComponent(elementRefStub as any, TestBed.inject(IterableDiffers), {detectChanges: () => {}} as any);
  }

  it('should create', () => {
    const component = createComponent();
    expect(component).toBeTruthy();
  });

  it('initializes with default multiselect type', () => {
    const component = createComponent();

    expect((component as any).type).toBe(BiitMultiselectType.DEFAULT);
  });

  it('sorts primitive choices in either direction', () => {
    expectPrimitiveSorting(createComponent());
  });

  it('adds and removes items from currentValues in toggle behavior', () => {
    const component = createComponent();
    component.currentValues = [];

    component.onModelChange('apple');
    expect(component.currentValues).toContain('apple');

    component.onModelChange('apple');
    expect(component.currentValues).not.toContain('apple');
  });

  it('initializes currentValues as empty array on writeValue(null)', () => {
    const component = createComponent();

    component.writeValue(null);

    expect(component.currentValues).toEqual([]);
  });

  it('updates the view when the dropdown opens asynchronously', fakeAsync(() => {
    const component = createComponent();
    const dropdown = document.createElement('div');
    vi.spyOn(component, 'dropdownElement', 'get').mockReturnValue(dropdown);
    vi.spyOn(component as any, 'setTooltipComponentProperties').mockImplementation(() => {});
    const detectChanges = vi.spyOn((component as any).changeDetector, 'detectChanges').mockImplementation(() => {});
    component.type = BiitMultiselectType.ICON;

    component.openDropdown();
    tick(100);

    expect(component.dropdownOpen).toBe(true);
    expect(dropdown.getAttribute('aria-expanded')).toBe('true');
    expect(detectChanges).toHaveBeenCalled();
  }));

  it('does not open if disabled before the deferred opening', fakeAsync(() => {
    const component = createComponent();
    const dropdown = document.createElement('div');
    vi.spyOn(component, 'dropdownElement', 'get').mockReturnValue(dropdown);
    vi.spyOn(component as any, 'setTooltipComponentProperties').mockImplementation(() => {});
    component.type = BiitMultiselectType.ICON;
    component.openDropdown();
    component.setDisabledState(true);
    tick(100);

    expect(component.dropdownOpen).toBe(false);
    expect(dropdown.getAttribute('aria-expanded')).toBe('false');
  }));
});
