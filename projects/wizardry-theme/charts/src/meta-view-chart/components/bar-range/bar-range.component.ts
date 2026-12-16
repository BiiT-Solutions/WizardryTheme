import {Component, EventEmitter, Input, Output} from '@angular/core';
import {MetaViewElementData} from "../../model/meta-view-element-data";

@Component({
    selector: 'biit-bar-range',
    templateUrl: './bar-range.component.html',
    styleUrls: ['./bar-range.component.css'],
    standalone: false
})
export class BarRangeComponent {
  @Input() set items(value:  MetaViewElementData[] ) {
    this._items = value;
    this._range = [Math.min(...this._items.map(d => d.data[this.field])), Math.max(...this._items.map(d => d.data[this.field]))];
  }
  @Input() field: string;
  @Input() set range(value :number[]) {
    if (!value || value.length !== 2) {
      this._range = [Math.min(...this._items.map(d => d.data[this.field])), Math.max(...this._items.map(d => d.data[this.field]))];
      return;
    }
    this._range = value;
  }
  @Output() rangeChange: EventEmitter<number[]> = new EventEmitter<number[]>();

  protected _items: MetaViewElementData[];
  protected _range: number[] = [0, 0];

  protected onRangeChange(range: any) {
    this.rangeChange.emit(range);
  }
}
