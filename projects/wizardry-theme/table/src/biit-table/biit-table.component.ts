import {
  AfterViewChecked,
  Component,
  ContentChild,
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  TemplateRef
} from '@angular/core';
import {BiitPaginatorOptions} from '../biit-paginator/models/biit-paginator-options';
import {BiitTableColumn, BiitTableColumnFormat} from './models/biit-table-column';
import {ColumnResizeHandler} from './models/column-resize-handler';
import {BiitTableResponse} from './models/biit-table-response';
import {BiitTableData} from './models/biit-table-data';
import {BiitTableSorting, BiitTableSortingOrder} from './models/biit-table-sorting';
import {BiitMultiselectType} from '@biit-solutions/wizardry-theme/inputs';
import {TRANSLOCO_SCOPE} from '@jsverse/transloco';
import {BiitTableActionResponse} from "./models/biit-table-action-response";

@Directive({
    selector: '[selectable]',
    standalone: false
})
export class BiitTableSelectableDirective {
  constructor(private readonly parent: BiitTableComponent) {
    parent.isSelectable = true;
  }
}

@Directive({
    selector: '[selectableSingle]',
    standalone: false
})
export class BiitTableSelectableSingleDirective {
  constructor(private readonly parent: BiitTableComponent) {
    parent.isSelectableSingle = true;
  }
}

@Directive({
    selector: '[sortable]',
    standalone: false
})
export class BiitTableSortableDirective {
  constructor(private readonly parent: BiitTableComponent) {
    parent.isSortable = true;
  }
}

@Directive({
    selector: '[hideHeader]',
    standalone: false
})
export class BiitTableHeaderlessDirective {
  constructor(private readonly parent: BiitTableComponent) {
    parent.hideHeader = true;
  }
}

@Directive({
    selector: '[hideFooter]',
    standalone: false
})
export class BiitTableFooterlessDirective {
  constructor(private readonly parent: BiitTableComponent) {
    parent.hideFooter = true;
  }
}

@Component({
    selector: 'biit-table',
    templateUrl: './biit-table.component.html',
    styleUrls: ['./biit-table.component.scss'],
    providers: [{
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/table', alias: "table" }
        }],
    standalone: false
})
export class BiitTableComponent implements OnInit, AfterViewChecked {

  @Input() set metadata(data: BiitTableData<any>) {
    if (data) {
      this._metadata = data;
      this.selectedRows.clear();
      if (this.paginator) {
        this.paginator = new BiitPaginatorOptions(this.paginator.currentPage, this.paginator.pageSize, this.pageSizes, data.totalItems);
      }
    }
  }

  @Input() set loading(loading: boolean) {
    this._loading = loading;
    this.setLoadingBar();
  }

  @Input() columns: BiitTableColumn[] = [];
  @Input() pageSizes: number[] = [];
  @Input() defaultPageSize: number;

  @ContentChild('actions') actionsTpl!: TemplateRef<any>;

  isSelectable: boolean = false;
  isSelectableSingle: boolean = false;
  isSortable: boolean = false;
  hideHeader: boolean = false;
  hideFooter: boolean = false;

  @Output() tableUpdate: EventEmitter<BiitTableResponse> = new EventEmitter<BiitTableResponse>();
  @Output() cellAction: EventEmitter<BiitTableActionResponse> = new EventEmitter<BiitTableActionResponse>();
  @Output() rowClick: EventEmitter<any> = new EventEmitter<any>();
  /** @deprecated Use tableUpdate. */
  @Output() get onUpdate() { return this.tableUpdate; } // NOSONAR: legacy public output
  /** @deprecated Use cellAction. */
  @Output() get onCellAction() { return this.cellAction; } // NOSONAR: legacy public output
  /** @deprecated Use rowClick. */
  @Output() get onRowClick() { return this.rowClick; } // NOSONAR: legacy public output

  protected _metadata: BiitTableData<any>;
  protected paginator;
  protected sorting: BiitTableSorting;
  protected selectedRows: Set<any> = new Set<any>();
  protected readonly columnResize: ColumnResizeHandler = new ColumnResizeHandler();
  protected _loading: boolean = false;
  protected search: string = '';
  protected currentSearch: string = '';
  protected readonly BiitMultiselectType = BiitMultiselectType;
  protected readonly BiitTableColumnFormat = BiitTableColumnFormat;

  private findTimeout: ReturnType<typeof setTimeout>;

  constructor(private readonly renderer: Renderer2,
              private readonly elem: ElementRef) {
  }

  ngOnInit(): void {
    this.paginator = new BiitPaginatorOptions(1, this.defaultPageSize, this.pageSizes, this._metadata ? this._metadata.totalItems : 1);
  }

  ngAfterViewChecked() {
    this.setColumnSize();
  }

  // Fix for resizable columns
  private setColumnSize() {
    // Takes scrollbar padding in mind before hardcoding widths
    const content: HTMLElement | null = this.elem.nativeElement.querySelector('.content');
    const header: HTMLElement | null = this.elem.nativeElement.querySelector('thead tr');
    if (!content || !header) return;
    content.style.paddingRight = '0.7rem';

    Array.from(header.children).forEach(ogColumn => {
      const column = ogColumn as HTMLElement;

      if (column.classList.contains('select')) {
        return;
      }
      if (column.style.width == '' && !column.classList.contains('select')) {
        column.style.width = column.offsetWidth - 10 + 'px';
      }
      this.columnInnerWordFitCheck(column);
    });
    content.style.paddingRight = null;

    this.setLoadingBar();
  }

  columnInnerWordFitCheck(column: HTMLElement) {
    const minColumnSize = (column.firstElementChild as HTMLElement).offsetWidth
      + 2.4 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 2;

    // If inner text width plus header paddings are less than the current header width (set by user column properties)
    if (minColumnSize > column.offsetWidth) {
      (column as HTMLElement).style.width = minColumnSize + 'px';
    }
  }

  setLoadingBar(): void {
    const progressBar = this.elem.nativeElement.querySelector('biit-progress-bar');
    const header = this.elem.nativeElement.querySelector('thead');
    if (progressBar && header) {
      progressBar.style.top = header.offsetHeight + 'px';
    }
  }

  onTableUpdate(force: boolean = false) {
    if (this.findTimeout) {
      clearTimeout(this.findTimeout);
    }
    this.findTimeout = setTimeout(() => {
      this.currentSearch = this.search;
      this.selectedRows.clear();
      this.tableUpdate.emit(new BiitTableResponse(
        this.paginator.currentPage,
        this.paginator.pageSize,
        this.search,
        this.sorting
      ));
      clearTimeout(this.findTimeout);
      this.findTimeout = null;
    }, force ? 0 : 500);
  }

  onTableSort(column: BiitTableColumn) {
    if (this.sorting && this.sorting.name == column.name) {
      switch (this.sorting.order) {
        case BiitTableSortingOrder.ASC:
          this.sorting.order = BiitTableSortingOrder.DESC;
          break;
        case BiitTableSortingOrder.DESC:
          this.sorting = undefined;
          break;
      }
    } else {
      this.sorting = new BiitTableSorting(column.name, BiitTableSortingOrder.ASC);
    }

    this.onTableUpdate();
  }

  snakeToCamel(string: string): string {
    return string.toLowerCase().replace(/[-_][a-z]/g, (group) => group.slice(-1).toUpperCase());
  }

  resizeColumn(event, column: BiitTableColumn, index) {
    this.columnResize.start = event.target;
    this.columnResize.pressed = true;
    this.columnResize.startX = event.x;
    this.columnResize.startWidth = (this.columnResize.start.parentNode as HTMLElement).offsetWidth;

    let columnElem = this.elem.nativeElement.querySelector('thead').firstChild.children[this.isSelectable ? index + 1 : index];
    this.columnResize.minWidth = (columnElem.firstElementChild as HTMLElement).offsetWidth
      + 2.4 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 2;

    this.initResizableColumns(column);
  }

  resizeColumnByKeyboard(event: Event, column: BiitTableColumn, delta: number): void {
    const header = (event.target as HTMLElement).parentElement;
    const labelWidth = (header.firstElementChild as HTMLElement).offsetWidth;
    const minWidth = labelWidth + 4.8 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    column.width = Math.max(minWidth, header.offsetWidth + delta);
    event.preventDefault();
    event.stopPropagation();
  }

  private initResizableColumns(column: BiitTableColumn) {
    const moveListener = this.renderer.listen('window', 'mousemove', (event) => {
      if (this.columnResize.pressed) {
        let width = this.columnResize.startWidth + (event.x - this.columnResize.startX);
        if (width > this.columnResize.minWidth) {
          column.width = width;
        }
      }
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      return false;
    });
    const releaseListener = this.renderer.listen('window', 'mouseup', (event) => {
      if (this.columnResize.pressed) {
        this.columnResize.pressed = false;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        moveListener();
        releaseListener();
      }
      return false;
    });
  }

  setColumnVisibility(response: BiitTableColumn[]) {
    this.columns.forEach(c => {
      c.visible = response.some(e => e.name === c.name);
    });
  }

  selectRow(item, holdCtrl) {
    if (!holdCtrl || this.isSelectableSingle) {
      this.selectedRows.clear();
      this.selectedRows.add(item);
    } else if (!this.selectedRows.has(item)) {
      this.selectedRows.add(item);
    } else {
      this.selectedRows.delete(item);
    }
  }

  getSelectedRows(): any[] {
    return [...this.selectedRows];
  }

  setSelectedRows(_selectedRows: any[]): void {
    this.selectedRows = new Set<any>(_selectedRows.filter(r => this._metadata.data.includes(r)));
  }

  emitCellAction(item: any, column: string, event: Event) {
    event.stopPropagation();
    this.cellAction.emit(new BiitTableActionResponse(item, column));
  }

  emitRowClick(item: any) {
    this.rowClick.emit(item);
  }

  resetInputValue() {
    this.search = this.currentSearch;
  }
}
