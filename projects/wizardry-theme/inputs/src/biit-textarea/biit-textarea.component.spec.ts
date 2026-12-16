import {BiitTextareaComponent} from './biit-textarea.component';

describe('BiitTextareaComponent', () => {
  it('should create', () => {
    const component = new BiitTextareaComponent();

    expect(component).toBeTruthy();
  });

  it('handles legacy resize inputs independently', () => {
    const component = new BiitTextareaComponent();
    component.legacyResizeX = false;
    component.legacyResizeY = true;
    component.ngOnInit();
    expect(component.resize).toBe('vertical');
  });
});

