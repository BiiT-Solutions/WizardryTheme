import {Component} from '@angular/core';
import {DatatablePagerComponent} from "@siemens/ngx-datatable";
import {provideTranslocoScope} from "@jsverse/transloco";
import {BiitIconService} from "@biit-solutions/wizardry-theme/icon";
import {completeIconSet} from '@biit-solutions/biit-icons-collection';

@Component({
    selector: 'biit-datatable-pager',
    templateUrl: './biit-datatable-pager.component.html',
    styleUrls: ['./biit-datatable-pager.component.scss'],
    providers: [provideTranslocoScope({ scope: 'wizardry-theme/table', alias: 't' })],
    standalone: false
})
export class BiitDatatablePagerComponent extends DatatablePagerComponent {

  constructor(biitIconService: BiitIconService) {
    super();
    biitIconService.registerIcons(completeIconSet);
  }

  enforceMinMax(el) {
    if (el.value != "") {
      if (Number.parseInt(el.value) < Number.parseInt(el.min)) {
        el.value = el.min;
      }
      if (Number.parseInt(el.value) > Number.parseInt(el.max)) {
        el.value = el.max;
      }
    }
  }

  log(event) {
  }
}
