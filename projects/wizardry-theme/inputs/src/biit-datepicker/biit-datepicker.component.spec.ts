import {BiitDatePickerComponent} from './biit-datepicker.component';
import {BiitDatePickerModule} from './biit-datepicker.module';
import {TestBed} from '@angular/core/testing';
import {provideTransloco} from '@jsverse/transloco';
import {provideTranslocoLocale} from '@jsverse/transloco-locale';
import {of} from 'rxjs';
import inputsEn from '../i18n/en.json';
import {BiitIconService} from '@biit-solutions/wizardry-theme/icon';

class TranslationLoader {
  getTranslation(path: string) {
    return of(path === 'wizardry-theme/inputs/en' ? inputsEn : {});
  }
}

describe('BiitDatePickerComponent', () => {
  function createComponent() {
    const elementRefStub = {nativeElement: {querySelector: () => null, contains: () => false}};
    const translocoStub = {getActiveLang: () => 'en'};
    return new BiitDatePickerComponent(elementRefStub as any, translocoStub as any);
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

  it('uses native keyboard-accessible buttons to change minutes in calendar mode', async () => {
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
    component.isCalendarMode = true;
    component.timePicker = true;
    const original = new Date(2026, 4, 3, 10, 30);
    component.writeValue(original);
    fixture.detectChanges();

    const columns = fixture.nativeElement.querySelectorAll('.time-picker .column');
    const decreaseMinute = columns[1].querySelector('button.secondary') as HTMLButtonElement;
    expect(decreaseMinute.type).toBe('button');
    decreaseMinute.click();
    expect((component as any).value.getHours()).toBe(10);
    expect((component as any).value.getMinutes()).toBe(29);
  });

  it('uses native buttons to change minutes in dropdown mode', async () => {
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
    component.timePicker = true;
    component.writeValue(new Date(2026, 4, 3, 10, 30));
    (component as any).dropdownOpen = true;
    fixture.detectChanges();

    const columns = fixture.nativeElement.querySelectorAll('.time-picker .column');
    const increaseMinute = columns[1].querySelectorAll('button.secondary')[1] as HTMLButtonElement;
    expect(increaseMinute.type).toBe('button');
    increaseMinute.click();
    expect((component as any).value.getHours()).toBe(10);
    expect((component as any).value.getMinutes()).toBe(31);
  });
});

