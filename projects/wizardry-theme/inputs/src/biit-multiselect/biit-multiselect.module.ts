import {NgModule} from '@angular/core';
import {BiitMultiselectComponent} from './biit-multiselect.component';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {BiitIconModule} from '@biit-solutions/wizardry-theme/icon';
import {BiitCheckboxModule} from '../biit-checkbox/biit-checkbox.module';
import {BiitIconButtonModule} from '@biit-solutions/wizardry-theme/button';
import {SelectionCloseComponent} from '../selection-close/selection-close.component';

@NgModule({
  declarations: [
    BiitMultiselectComponent
  ],
    imports: [
        FormsModule,
        CommonModule,
        BiitIconModule,
        BiitCheckboxModule,
        BiitIconButtonModule,
        SelectionCloseComponent
    ],
  exports: [
    BiitMultiselectComponent
  ]
})
export class BiitMultiselectModule { }
