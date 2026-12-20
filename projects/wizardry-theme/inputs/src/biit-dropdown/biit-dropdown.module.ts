import {NgModule} from '@angular/core';
import {BiitDropdownComponent} from './biit-dropdown.component';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {BiitIconModule} from '@biit-solutions/wizardry-theme/icon';
import {BiitIconButtonModule} from "@biit-solutions/wizardry-theme/button";
import {SelectionCloseComponent} from '../selection-close/selection-close.component';

@NgModule({
  declarations: [
    BiitDropdownComponent
  ],
    imports: [
        FormsModule,
        CommonModule,
        BiitIconModule,
        BiitIconButtonModule,
        SelectionCloseComponent
    ],
  exports: [
    BiitDropdownComponent
  ]
})
export class BiitDropdownModule { }
