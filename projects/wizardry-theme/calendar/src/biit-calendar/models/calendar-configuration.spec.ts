import {CalendarConfiguration} from './calendar-configuration';

describe('CalendarConfiguration', () => {
  it('uses false defaults when no arguments are provided', () => {
    const config = new CalendarConfiguration();

    expect(config.createOnDrag).toBe(false);
    expect(config.barred).toBe(false);
  });

  it('assigns constructor values', () => {
    const config = new CalendarConfiguration(true, true);

    expect(config.createOnDrag).toBe(true);
    expect(config.barred).toBe(true);
  });
});

