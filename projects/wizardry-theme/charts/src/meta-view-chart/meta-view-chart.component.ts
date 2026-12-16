import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation
} from '@angular/core';
import {MetaViewElementData} from "./model/meta-view-element-data";
import {MetaViewData} from "./model/meta-view-data";
import {View} from "./model/view";
import {TimelineViewerChartOptions} from "../timeline-viewer-chart/models/timeline-viewer-chart-options";
import {TimelineViewerChartData} from "../timeline-viewer-chart/models/timeline-viewer-chart-data";
import {v4 as uuid} from 'uuid';
import {animate, style, transition, trigger} from "@angular/animations";
import {TRANSLOCO_SCOPE} from "@jsverse/transloco";

@Component({
    selector: 'biit-meta-view-chart',
    templateUrl: './meta-view-chart.component.html',
    styleUrls: ['./meta-view-chart.component.scss'],
    encapsulation: ViewEncapsulation.None,
    providers: [{
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/chart', alias: "charts" }
        }],
    animations: [
        trigger('fadeInOut', [
            transition(':enter', [
                style({ opacity: 0 }),
                animate('300ms ease-in', style({ opacity: 1 }))
            ]),
            transition(':leave', [
                style({ opacity: 1 }),
                animate('300ms ease-out', style({ opacity: 0 }))
            ])
        ])
    ],
    standalone: false
})
export class MetaViewChartComponent implements AfterViewInit {
  @Input() set data(data: MetaViewData) {
    this._data = data;
    if (data) {
      this._data.data.forEach(element => {
        {
          element.data['_id'] = uuid();
          element.data['_color'] = element.statusColor;
        }
      });
      this.cdRef.detectChanges();
      this.timelineOptions = {
        date: data.timelineDateField,
        color: '_color',
        tooltipHeader: data.titleField,
        tooltipInfo: []
      };
      this.elements = this._data.data;
      this.onFilter(null);
    }
  }

  @Input() view: View = View.GRID;
  @Output() selected: EventEmitter<MetaViewElementData> = new EventEmitter<MetaViewElementData>();
  @Output() unselected: EventEmitter<void> = new EventEmitter<void>();

  protected readonly View = View;

  protected _data: MetaViewData;
  protected readonly fields: string[] = ['name', 'date', 'v1', 'v2', 'v3', 'b1'];
  protected elements: MetaViewElementData[] = [];
  protected selectedElement: MetaViewElementData;
  protected latestFilter: Map<string, any>;
  protected showMenu= true;

  protected timelineOptions: TimelineViewerChartOptions;
  private delayedFilter: ReturnType<typeof setTimeout>;
  private static readonly FILTER_DELAY: number = 500;
  private static readonly SHOW_MENU_SIZE: number = 800;

  constructor(protected readonly cdRef: ChangeDetectorRef) {
  }

  ngAfterViewInit(): void {
    this.showMenu = window.screen.width  > MetaViewChartComponent.SHOW_MENU_SIZE;
  }

  protected onElementClick(element: MetaViewElementData) {
    this.selectedElement = element;
    this.selected.emit(element);
  }

  protected unselectElement() {
    this.selectedElement = undefined;
    this.unselected.emit();
    this.cdRef.detectChanges()
  }

  protected onTimeLineElementClick(element: TimelineViewerChartData) {
    this.selectedElement = this._data.data.find(e => e.data['_id'] === element.meta['_id']);
    this.selected.emit(this.selectedElement);
    this.cdRef.detectChanges();
  }

  protected onFilter(filters: Map<string, any>): void {
    if (this.delayedFilter != null) {
      clearTimeout(this.delayedFilter);
    }
    /* This avoids to load all data if it comes from an update */
    if (filters) {
      this.latestFilter = filters;
      this.delayedFilter = setTimeout(() => {
        this.filter(filters);
        this.delayedFilter = null;
      }, MetaViewChartComponent.FILTER_DELAY);
    } else {
      this.filter(this.latestFilter);
    }

  }

  private filter(filters: Map<string, any>): void {
    if (!filters || filters.size === 0) {
      this.elements = this._data.data;
      return;
    }
    this.elements = this._data.data.filter((element: MetaViewElementData) => {
      return !Array.from(filters.entries()).map(filter => this.resolveFilter(filter[1], element.data[filter[0]])).some(result => !result);
    });
  }

  private resolveFilter(restriction: any, value: any): boolean {
    if (Array.isArray(restriction) && !restriction.some(Array.isArray) && restriction.length === 2) {
      return value >= restriction[0] && value <= restriction[1];
    }
    if (Array.isArray(restriction) && restriction.every(Array.isArray)) {
      if (value instanceof Date) {
        return restriction.some(range => (range[0] as Date).getTime() <= value.getTime() && value.getTime() <= (range[1] as Date).getTime());
      }
    }
    const regex: RegExp = new RegExp(restriction, 'i');
    return regex.test(value);
  }
}


