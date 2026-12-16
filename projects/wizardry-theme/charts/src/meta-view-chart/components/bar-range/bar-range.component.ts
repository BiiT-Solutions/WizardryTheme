import {Component, EventEmitter, Input, Output} from '@angular/core';
import {MetaViewElementData} from "../../model/meta-view-element-data";

@Component({
    selector: 'biit-bar-range',
    templateUrl: './bar-range.component.html',
    styleUrls: ['./bar-range.component.css'],
    standalone: false
})
export class BarRangeComponent {
  @Input() set items(value: MetaViewElementData[]) {
    this._items = value ?? [];
    this.updateRange();
  }
  @Input() set field(value: string) {
    this._field = value;
    this.updateRange();
  }
  get field(): string {
    return this._field;
  }
  @Input() set range(value: number[]) {
    this.requestedRange = value?.length === 2 ? value : undefined;
    this.updateRange();
  }
  @Output() rangeChange: EventEmitter<number[]> = new EventEmitter<number[]>();

  protected _items: MetaViewElementData[] = [];
  protected _range: number[] = [0, 0];
  private _field: string;
  private requestedRange: number[] | undefined;

  private updateRange(): void {
    if (this.requestedRange) {
      this._range = this.requestedRange;
      return;
    }
    if (!this._items.length || !this._field) {
      this._range = [0, 0];
      return;
    }
    const values = this._items.map(item => item.data[this._field]);
    this._range = [Math.min(...values), Math.max(...values)];
  }

  protected onRangeChange(range: any) {
    this.rangeChange.emit(range);
  }
}
