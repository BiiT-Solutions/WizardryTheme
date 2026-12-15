import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MetaElementComponent} from './meta-element.component';
import {SanitizedSvgDirective} from './sanitized-svg.directive';
import {PipesModule} from "../../pipes/pipes.module";


@NgModule({
  declarations: [
    MetaElementComponent,
    SanitizedSvgDirective,
  ],
  exports: [
    MetaElementComponent
  ],
  imports: [
    CommonModule,
    PipesModule
  ]
})
export class MetaElementModule {
}
