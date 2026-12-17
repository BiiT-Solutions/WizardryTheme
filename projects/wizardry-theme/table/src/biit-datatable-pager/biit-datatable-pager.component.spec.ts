import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {NgxDatatableModule} from '@siemens/ngx-datatable';
import {provideTransloco, TranslocoLoader} from '@jsverse/transloco';
import {of} from 'rxjs';
import {BiitIconService} from '@biit-solutions/wizardry-theme/icon';
import {BiitDatatablePagerComponent} from './biit-datatable-pager.component';
import {BiitDatatablePagerModule} from './biit-datatable-pager.module';
import {BiitTooltipDirective} from '../../../info/src/biit-tooltip/biit-tooltip.directive';
import tableEn from '../i18n/en.json';

// The pager extends `DatatablePagerComponent` of @siemens/ngx-datatable, which resolves the
// parent datatable through DI. Therefore it can only be instantiated inside a datatable.
@Component({
  template: `
    <ngx-datatable [rows]="[]" [columns]="[]" [footerHeight]="34">
      <ngx-datatable-footer>
        <ng-template ngx-datatable-footer-template>
          <biit-datatable-pager></biit-datatable-pager>
        </ng-template>
      </ngx-datatable-footer>
    </ngx-datatable>
  `,
  imports: [NgxDatatableModule, BiitDatatablePagerModule],
})
class PagerTestHostComponent {
}

class BiitIconServiceStub {
  registerIcons = vi.fn().mockName('registerIcons');
  getIcon = vi.fn().mockName('getIcon').mockReturnValue('');
}

class TranslocoLoaderStub implements TranslocoLoader {
  getTranslation(path: string): any {
    return of(path === 'wizardry-theme/table/en' ? tableEn : {});
  }
}

describe('BiitDatatablePagerComponent', () => {
  let iconService: BiitIconServiceStub;

  beforeEach(async () => {
    iconService = new BiitIconServiceStub();

    await TestBed.configureTestingModule({
      imports: [PagerTestHostComponent],
      providers: [
        {provide: BiitIconService, useValue: iconService},
        provideTransloco({
          config: {availableLangs: ['en'], defaultLang: 'en'},
          loader: TranslocoLoaderStub,
        }),
      ],
    }).compileComponents();
  });

  function createPager(): BiitDatatablePagerComponent {
    const fixture = TestBed.createComponent(PagerTestHostComponent);
    fixture.detectChanges();
    return fixture.debugElement.query(By.directive(BiitDatatablePagerComponent)).componentInstance;
  }

  it('registers icons in constructor', () => {
    createPager();

    expect(iconService.registerIcons).toHaveBeenCalled();
  });

  it('renders translated page navigation tooltips', () => {
    const fixture = TestBed.createComponent(PagerTestHostComponent);
    fixture.detectChanges();

    const buttons = fixture.debugElement.queryAll(By.directive(BiitTooltipDirective));
    const tooltips = buttons.map(button => button.injector.get(BiitTooltipDirective).tooltip);
    expect(tooltips).toEqual([
      tableEn['first-page'], tableEn['previous-page'],
      tableEn['next-page'], tableEn['last-page']
    ]);
    expect(fixture.nativeElement.querySelector('#current-page').getAttribute('aria-label'))
      .toBe(tableEn['current-page']);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#current-page');
    const pager = fixture.debugElement.query(By.directive(BiitDatatablePagerComponent)).componentInstance;
    expect(input.style.width).toBe(`${String(pager.page()).length}ch`);
  });

  it('focuses the page input when its surrounding label is clicked', () => {
    const fixture = TestBed.createComponent(PagerTestHostComponent);
    fixture.detectChanges();
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('.page-display');
    const input: HTMLInputElement = label.querySelector('input')!;
    document.body.appendChild(fixture.nativeElement);
    try {
      label.click();
      expect(document.activeElement).toBe(input);
    } finally {
      fixture.nativeElement.remove();
    }
  });

  it('enforces min and max values only when input is not empty', () => {
    const component = createPager();

    const minEl = {value: '1', min: '3', max: '10'};
    component.enforceMinMax(minEl);
    expect(minEl.value).toBe('3');

    const maxEl = {value: '20', min: '3', max: '10'};
    component.enforceMinMax(maxEl);
    expect(maxEl.value).toBe('10');

    const emptyEl = {value: '', min: '3', max: '10'};
    component.enforceMinMax(emptyEl);
    expect(emptyEl.value).toBe('');
  });
});
