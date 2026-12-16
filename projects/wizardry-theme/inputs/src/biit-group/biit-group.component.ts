import {Component, EventEmitter, Input, Output} from '@angular/core';
import {coerceBooleanProperty} from "@angular/cdk/coercion";

@Component({
    selector: 'biit-group',
    templateUrl: './biit-group.component.html',
    styleUrls: ['./biit-group.component.scss'],
    standalone: false
})
export class BiitGroupComponent {
  @Input() legend: string;
  @Input() description: string;
  protected isEnabledPlus: boolean;
  @Input() set enablePlus(enabled: any) {
    this.isEnabledPlus = coerceBooleanProperty(enabled);
  };
  protected isEnabledMinus: boolean;
  @Input() set enableMinus(enabled: any) {
    this.isEnabledMinus = coerceBooleanProperty(enabled);
  };
  @Output() plusClick: EventEmitter<void> = new EventEmitter<void>();
  @Output() minusClick: EventEmitter<void> = new EventEmitter<void>();
  /** @deprecated Use plusClick. */
  @Output() get onPlusClick() { return this.plusClick; } // NOSONAR: legacy public output
  /** @deprecated Use minusClick. */
  @Output() get onMinusClick() { return this.minusClick; } // NOSONAR: legacy public output
}
