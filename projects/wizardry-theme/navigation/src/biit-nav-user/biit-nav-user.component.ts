import {Component, Input, OnInit} from '@angular/core';

@Component({
    selector: 'biit-nav-user',
    templateUrl: 'biit-nav-user.component.html',
    styleUrls: ['biit-nav-user.component.scss'],
    standalone: false
})

export class BiitNavUserComponent implements OnInit {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() leftAlign: boolean;
  /** @deprecated Use leftAlign. */
  @Input('left-align') set legacyLeftAlign(value: boolean) { this.leftAlign = value; } // NOSONAR: backwards-compatible public input

  ngOnInit() {
    this.leftAlign = this.leftAlign !== undefined;
  }
}
