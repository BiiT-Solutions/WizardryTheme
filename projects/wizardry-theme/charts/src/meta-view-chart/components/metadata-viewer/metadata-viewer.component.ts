import {Component, EventEmitter, Input, Output} from '@angular/core';
import {MetaViewElementData} from "../../model/meta-view-element-data";

@Component({
    selector: 'biit-metadata-viewer',
    templateUrl: './metadata-viewer.component.html',
    styleUrls: ['./metadata-viewer.component.css'],
    standalone: false
})
export class MetadataViewerComponent {
  @Input() set data(data: MetaViewElementData) {
    this._data = data;
  }
  _data: MetaViewElementData;
  @Input() fields: string[];
  @Input() titleField: string;
  @Output() closeRequest: EventEmitter<void> = new EventEmitter<void>();
  /** @deprecated Use closeRequest. */
  @Output() get onClose() { return this.closeRequest; } // NOSONAR: legacy public output

  protected close(): void {
    this.closeRequest.emit();
  }
}
