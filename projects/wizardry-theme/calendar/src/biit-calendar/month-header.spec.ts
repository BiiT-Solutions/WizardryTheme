import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {provideTransloco} from '@jsverse/transloco';
import {CalendarMonthViewComponent} from 'angular-calendar';
import {of} from 'rxjs';
import {BiitCalendarComponent, CalendarMode} from './biit-calendar.component';
import {BiitCalendarModule} from './biit-calendar.module';
import {CalendarEvent} from './models/calendar-event';

class TranslationLoader {
  getTranslation() { return of({}); }
}

describe('calendar month header', () => {
  it('forwards a header click to the underlying calendar emitter', async () => {
    await TestBed.configureTestingModule({
      imports: [BiitCalendarModule],
      providers: [provideTransloco({
        config: {availableLangs: ['en'], defaultLang: 'en'},
        loader: TranslationLoader,
      })],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitCalendarComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const month = fixture.debugElement.query(By.directive(CalendarMonthViewComponent)).componentInstance as CalendarMonthViewComponent;
    const emitted = vi.fn();
    month.columnHeaderClicked.subscribe(emitted);

    const header: HTMLElement = fixture.nativeElement.querySelector('mwl-calendar-month-view .cal-header .cal-cell');
    expect(header).toBeTruthy();
    header.click();

    expect(emitted).toHaveBeenCalledOnce();
    expect(emitted.mock.calls[0][0].sourceEvent).toBeInstanceOf(MouseEvent);
    const key = new KeyboardEvent('keydown', {key: 'Enter', bubbles: true});
    header.dispatchEvent(key);
    expect(emitted).toHaveBeenCalledTimes(2);
    expect(emitted.mock.calls[1][0].sourceEvent).toBe(key);
  });

  it('renders event actions as native buttons and invokes their handler', async () => {
    await TestBed.configureTestingModule({
      imports: [BiitCalendarModule],
      providers: [provideTransloco({
        config: {availableLangs: ['en'], defaultLang: 'en'},
        loader: TranslationLoader,
      })],
    }).compileComponents();
    const handler = vi.fn();
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const event = new CalendarEvent(1, 'Event', start, end, false, false, undefined, [
      {label: 'Edit', onClick: handler},
    ]);
    const fixture = TestBed.createComponent(BiitCalendarComponent);
    fixture.componentRef.setInput('calendarMode', CalendarMode.WEEK);
    fixture.componentRef.setInput('viewDate', start);
    fixture.componentRef.setInput('events', [event]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.cal-event-action');
    expect(button?.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    button.click();
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].event).toBe(event);
    fixture.destroy();
  });
});
