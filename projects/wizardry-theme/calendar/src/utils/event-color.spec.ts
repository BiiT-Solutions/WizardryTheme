import {EventColor} from './event-color';

describe('EventColor', () => {
  it('keeps non-barred palettes with barred=false', () => {
    expect(EventColor.RED.barred).toBe(false);
    expect(EventColor.GREEN.barred).toBe(false);
    expect(EventColor.YELLOW.barred).toBe(false);
    expect(EventColor.BLUE.barred).toBe(false);
    expect(EventColor.PURPLE.barred).toBe(false);
    expect(EventColor.GREY.barred).toBe(false);
  });

  it('marks barred palettes with barred=true', () => {
    expect(EventColor.BARRED_BLUE.barred).toBe(true);
    expect(EventColor.BARRED_GREY.barred).toBe(true);
    expect(EventColor.BARRED_YELLOW.barred).toBe(true);
  });

  it('uses white secondary for empty palettes', () => {
    expect(EventColor.EMPTY_RED.secondary).toBe('#FFFFFF');
    expect(EventColor.EMPTY_GREEN.secondary).toBe('#FFFFFF');
    expect(EventColor.EMPTY_YELLOW.secondary).toBe('#FFFFFF');
    expect(EventColor.EMPTY_BLUE.secondary).toBe('#FFFFFF');
    expect(EventColor.EMPTY_PURPLE.secondary).toBe('#FFFFFF');
  });
});

