import {TestBed} from '@angular/core/testing';
import {provideTransloco} from '@jsverse/transloco';
import {BiitIconService} from '@biit-solutions/wizardry-theme/icon';
import {of} from 'rxjs';
import {BiitDatatableComponent} from './biit-datatable.component';
import {BiitDatatableModule} from './biit-datatable.module';
import {DatatableColumn} from './models/datatable-column';
import {Page} from './models/page';

class TranslationLoader {
  getTranslation() { return of({}); }
}

describe('datatable column layout', () => {
  it.each([false, true])('uses finite widths for optional column settings (serverSide=%s)', async serverSide => {
    await TestBed.configureTestingModule({
      imports: [BiitDatatableModule],
      providers: [
        provideTransloco({config: {availableLangs: ['en'], defaultLang: 'en'}, loader: TranslationLoader}),
        {provide: BiitIconService, useValue: {registerIcons: () => {}, getIcon: () => ''}},
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitDatatableComponent);
    fixture.nativeElement.style.cssText = 'display:block;width:900px;height:400px';
    document.body.appendChild(fixture.nativeElement);
    try {
      fixture.componentRef.setInput('columns', [
        new DatatableColumn('Name', 'name'),
        new DatatableColumn('Title', 'title'),
      ]);
      fixture.componentRef.setInput('data', [{name: 'Alice', title: 'Engineer'}]);
      fixture.componentRef.setInput('serverSide', serverSide);
      fixture.componentRef.setInput('selectable', true);
      fixture.componentRef.setInput('pageSize', 5);
      fixture.componentRef.setInput('page', new Page(0, 5, 1));
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const grid: HTMLElement = fixture.nativeElement.querySelector('.datatable-grid');
      expect(grid).toBeTruthy();
      expect(grid.style.getPropertyValue('--ngx-datatable-grid-template-columns')).not.toContain('NaN');
      const cells = fixture.nativeElement.querySelectorAll('datatable-body-row datatable-body-cell');
      expect(cells.length).toBeGreaterThanOrEqual(3);
      expect(cells[0].getBoundingClientRect().right).toBeLessThanOrEqual(cells[1].getBoundingClientRect().left + 1);
      const label: HTMLElement = cells[0].querySelector('.datatable-body-cell-label');
      expect(getComputedStyle(label).boxSizing).toBe('border-box');
      expect(cells[0].scrollHeight).toBeLessThanOrEqual(cells[0].clientHeight);
    } finally {
      fixture.destroy();
      fixture.nativeElement.remove();
    }
  });
});
