import {BiitDatePickerComponent} from './biit-datepicker.component';
import {BiitDatePickerModule} from './biit-datepicker.module';
import {TestBed} from '@angular/core/testing';
import {provideTransloco} from '@jsverse/transloco';
import {provideTranslocoLocale} from '@jsverse/transloco-locale';
import {of} from 'rxjs';
import inputsEn from '../i18n/en.json';
import {BiitIconService} from '@biit-solutions/wizardry-theme/icon';
import {Component, provideZonelessChangeDetection} from '@angular/core';

class TranslationLoader {
  getTranslation(path: string) {
    return of(path === 'wizardry-theme/inputs/en' ? inputsEn : {});
  }
}

@Component({
  imports: [BiitDatePickerModule],
  template: '<biit-datepicker calendar-mode [min]="null" [max]="null"></biit-datepicker>',
})
class LegacyCalendarModeHost {}

describe('BiitDatePickerComponent', () => {
  function createComponent() {
    const elementRefStub = {nativeElement: {querySelector: () => null, contains: () => false}};
    const translocoStub = {getActiveLang: () => 'en'};
    return new BiitDatePickerComponent(elementRefStub as any, translocoStub as any, {markForCheck: () => {}} as any);
  }

  it('coerces boolean inputs on init', () => {
    const component = createComponent();
    (component as any).disabled = 'true' as any;
    (component as any).readonly = 'yes' as any;
    (component as any).required = undefined;

    component.ngOnInit();

    expect((component as any).disabled).toBe(true);
    expect((component as any).readonly).toBe(true);
    expect((component as any).required).toBe(false);
  });

  it('draws calendar grid on init', () => {
    const component = createComponent();
    component.ngOnInit();
    const days = (component as any).days;

    expect(Array.isArray(days)).toBe(true);
    expect(days.length).toBeGreaterThan(0);
  });

  it('sets to today when requested', () => {
    const component = createComponent();
    component.ngOnInit();
    const onChange = vi.fn().mockName('onChange');
    component.registerOnChange(onChange);

    component.setToday();

    expect(onChange).toHaveBeenCalled();
    expect((component as any).viewerDate).toBeDefined();
  });

  it('supports the legacy calendar-mode attribute in a host template', async () => {
    await TestBed.configureTestingModule({
      imports: [LegacyCalendarModeHost],
      providers: [
        provideTransloco({config: {availableLangs: ['en'], defaultLang: 'en'}, loader: TranslationLoader}),
        provideTranslocoLocale(),
        {provide: BiitIconService, useValue: {getIcon: () => '', registerIcons: () => {}}},
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(LegacyCalendarModeHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.popup.calendar-mode')).toBeTruthy();
    const days: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.grid-element.day');
    expect(days.length).toBeGreaterThan(0);
    expect(Array.from(days).some(day => !day.disabled)).toBe(true);
  });

  it('opens the popup after clicking the calendar button in zoneless mode', async () => {
    await TestBed.configureTestingModule({
      imports: [BiitDatePickerModule],
      providers: [
        provideZonelessChangeDetection(),
        provideTransloco({config: {availableLangs: ['en'], defaultLang: 'en'}, loader: TranslationLoader}),
        provideTranslocoLocale(),
        {provide: BiitIconService, useValue: {getIcon: () => '', registerIcons: () => {}}},
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitDatePickerComponent);
    document.body.appendChild(fixture.nativeElement);
    try {
      fixture.detectChanges();
      const button: HTMLButtonElement = fixture.nativeElement.querySelector('.input-show-icon-container');
      button.click();
      await new Promise(resolve => setTimeout(resolve, 150));
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(fixture.nativeElement.querySelector('.popup.dropdown-open')).toBeTruthy();
      button.click();
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.popup.dropdown-open')).toBeFalsy();
      button.click();
      fixture.componentInstance.closeDropdown();
      await new Promise(resolve => setTimeout(resolve, 150));
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.popup.dropdown-open')).toBeFalsy();
    } finally {
      fixture.destroy();
      fixture.nativeElement.remove();
    }
  });

  it.each([
    {mode: 'calendar', calendarMode: true, buttonIndex: 0, expectedMinutes: 29},
    {mode: 'dropdown', calendarMode: false, buttonIndex: 1, expectedMinutes: 31}
  ])('uses native buttons to change minutes in $mode mode', async ({calendarMode, buttonIndex, expectedMinutes}) => {
    await TestBed.configureTestingModule({
      imports: [BiitDatePickerModule],
      providers: [
        provideTransloco({config: {availableLangs: ['en'], defaultLang: 'en'}, loader: TranslationLoader}),
        provideTranslocoLocale(),
        {provide: BiitIconService, useValue: {getIcon: () => '', registerIcons: () => {}}}
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitDatePickerComponent);
    const component = fixture.componentInstance;
    component.calendarMode = calendarMode;
    component.timePicker = true;
    component.writeValue(new Date(2026, 4, 3, 10, 30));
    (component as any).dropdownOpen = !calendarMode;
    fixture.detectChanges();

    const columns = fixture.nativeElement.querySelectorAll('.time-picker .column');
    const minuteButton = columns[1].querySelectorAll('button.secondary')[buttonIndex] as HTMLButtonElement;
    expect(minuteButton.type).toBe('button');
    minuteButton.click();
    expect((component as any).value.getHours()).toBe(10);
    expect((component as any).value.getMinutes()).toBe(expectedMinutes);
    fixture.nativeElement.querySelector('.month-label').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.year-view')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('.year-view button.item').length).toBe(12);
  });
});

