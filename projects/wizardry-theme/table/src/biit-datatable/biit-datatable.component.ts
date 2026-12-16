import {ChangeDetectorRef, Component, ContentChild, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from '@angular/core';
import {DatatableColumn} from "./models/datatable-column";
import {ActivateEvent, ColumnMode, DatatableComponent, SelectionType} from "@siemens/ngx-datatable";
import {completeIconSet} from '@biit-solutions/biit-icons-collection';
import {BiitIconService} from "@biit-solutions/wizardry-theme/icon";
import {BiitMultiselectType} from "@biit-solutions/wizardry-theme/inputs";
import {coerceBooleanProperty} from "@angular/cdk/coercion";
import {GenericFilter} from "../utils/generic-filter";
import {provideTranslocoScope} from "@jsverse/transloco";
import {Page} from "./models/page";

@Component({
    selector: 'biit-datatable',
    templateUrl: './biit-datatable.component.html',
    styleUrls: ['./biit-datatable.component.scss'],
    providers: [provideTranslocoScope({ scope: 'wizardry-theme/table', alias: 't' })],
    standalone: false
})
export class BiitDatatableComponent<T> implements OnInit {
  @ViewChild('table') table: DatatableComponent;

  _data: T[] = [];
  allData: T[] = [];

  @Input() set data(data: T[]) {
    this.allData = data ?? [];
    this._data = this.filterData(this.search);
    this.selected = [];
    this.cdr.markForCheck();
  }

  get data(): T[] {
    return this._data;
  }

  _columns: DatatableColumn[] = [];
  allColumns: DatatableColumn[] = [];

  @Input() set columns(columns: DatatableColumn[]) {
    this.allColumns = columns ?? [];
    this._columns = columns.filter(c => c.visible);
  }

  get columns(): DatatableColumn[] {
    return this._columns;
  }

  selected: T[] = [];

  public get selectedRows(): T[] {
    return this.selected;
  }

  @Input() pageSize?: number;
  @Input() pageSizeList: number[] = [];
  @Input() loading = false;
  @Input() selectable?: any;
  @Input() singleSelection?: any;
  @Input() scrollbarH?: any;
  @Input() hideHeader?: any;
  @Input() hideFooter?: any;
  @Input() serverSide?: any;
  @Input() page?: Page;
  @Input() rowStylePredicate?: (row: T) => boolean;
  @Input() rowStyleClass: string = 'biit-row-highlight';
  search: string = "";

  @Output() selectionChange: EventEmitter<T[]> = new EventEmitter<T[]>();
  @Output() pageChange: EventEmitter<Page> = new EventEmitter<Page>();
  /** @deprecated Use selectionChange. */
  @Output() get onSelection() { return this.selectionChange; } // NOSONAR: legacy public output
  /** @deprecated Use pageChange. */
  @Output() get onPageChange() { return this.pageChange; } // NOSONAR: legacy public output

  @ContentChild('actions') actionsTpl!: TemplateRef<any>;

  protected readonly ColumnMode = ColumnMode;
  protected readonly SelectionType = SelectionType;
  protected readonly BiitMultiselectType = BiitMultiselectType;
  private findTimeout: ReturnType<typeof setTimeout>;

  getRowClass = (row: T): string => {
    const highlightClass = this.rowStyleClass?.trim();
    if (!highlightClass || !this.rowStylePredicate) {
      return '';
    }

    return this.rowStylePredicate(row) ? highlightClass : '';
  };

  constructor(biitIconService: BiitIconService, private readonly cdr: ChangeDetectorRef) {
    biitIconService.registerIcons(completeIconSet);
  }

  ngOnInit() {
    this.selectable = coerceBooleanProperty(this.selectable);
    this.singleSelection = coerceBooleanProperty(this.singleSelection);
    this.scrollbarH = coerceBooleanProperty(this.scrollbarH);
    this.hideHeader = coerceBooleanProperty(this.hideHeader);
    this.hideFooter = coerceBooleanProperty(this.hideFooter);
    this.serverSide = coerceBooleanProperty(this.serverSide);
  }

  onSelect({selected}) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
    this.selectionChange.emit(this.selected);
  }

  onActivate(event: ActivateEvent<any>) {
    if (event.type == 'click' && event.column?.name !== 'chkbox') {
      this.selected = [event.row];
      this.selectionChange.emit(this.selected);
    }
  }

  onFilter(value: string, force: boolean = false) {
    if (this.findTimeout) {
      clearTimeout(this.findTimeout);
    }
    this.findTimeout = setTimeout(() => {
      this.search = value;
      this._data = this.filterData(value);
      this.cdr.markForCheck();
      // Whenever the filter changes, always go back to the first page
      this.table.offset.set(0);
      clearTimeout(this.findTimeout);
      this.findTimeout = null;
    }, force ? 0 : 500);
  }

  private filterData(value: string): T[] {
    const formattedValue = value.toLowerCase();
    return this.allData.filter(item => GenericFilter.filter(item, formattedValue, true));
  }

  onFooterPageChange(event: any) {
    const page = new Page(event.offset, event.pageSize, event.count);
    this.pageChange.emit(page);
  }

  setColumnVisibility(columns: DatatableColumn[]) {
    this._columns = this.allColumns.filter(c => columns.includes(c))
  }
}
