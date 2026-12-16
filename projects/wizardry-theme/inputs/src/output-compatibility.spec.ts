import {EventEmitter, reflectComponentType} from '@angular/core';
import {BiitCalendarComponent} from '../../calendar/src/biit-calendar/biit-calendar.component';
import {MetadataViewerComponent} from '../../charts/src/meta-view-chart/components/metadata-viewer/metadata-viewer.component';
import {TimelineViewerChartComponent} from '../../charts/src/timeline-viewer-chart/timeline-viewer-chart.component';
import {BiitLoginComponent} from '../../login/src/biit-login/biit-login.component';
import {BiitTabGroupComponent} from '../../navigation/src/biit-tab-group/biit-tab-group.component';
import {BiitPopupComponent} from '../../popup/src/biit-popup/biit-popup.component';
import {BiitDatatableComponent} from '../../table/src/biit-datatable/biit-datatable.component';
import {BiitTableComponent} from '../../table/src/biit-table/biit-table.component';
import {BiitCheckboxComponent} from './biit-checkbox/biit-checkbox.component';
import {BiitGroupComponent} from './biit-group/biit-group.component';
import {BiitInputTextComponent} from './biit-input-text/biit-input-text.component';
import {BiitMultiselectComponent} from './biit-multiselect/biit-multiselect.component';
import {BiitTextareaComponent} from './biit-textarea/biit-textarea.component';

describe('legacy output compatibility', () => {
  const cases: Array<[any, Record<string, string>]> = [
    [BiitCalendarComponent, {onEventDrop: 'eventDrop', onEventClick: 'eventClick', onEventDblClick: 'eventDblClick', onCreatedEvent: 'createdEvent'}],
    [MetadataViewerComponent, {onClose: 'closeRequest'}],
    [TimelineViewerChartComponent, {onItemClick: 'itemClick'}],
    [BiitLoginComponent, {onLogin: 'loginSubmit', onNotRemember: 'notRemember', onResetPassword: 'resetPassword', onSignUp: 'signUpSubmit'}],
    [BiitTabGroupComponent, {onTabClick: 'tabClick'}],
    [BiitPopupComponent, {onClosed: 'closed'}],
    [BiitDatatableComponent, {onSelection: 'selectionChange', onPageChange: 'pageChange'}],
    [BiitTableComponent, {onUpdate: 'tableUpdate', onCellAction: 'cellAction', onRowClick: 'rowClick'}],
    [BiitCheckboxComponent, {onValueChange: 'valueChange'}],
    [BiitGroupComponent, {onPlusClick: 'plusClick', onMinusClick: 'minusClick'}],
    [BiitInputTextComponent, {onActionPerformed: 'actionPerformed'}],
    [BiitMultiselectComponent, {onCreate: 'itemCreate'}],
    [BiitTextareaComponent, {onActionPerformed: 'actionPerformed'}],
  ];

  it.each(cases)('exposes legacy Angular bindings and shares emitters for %s', (type, outputs) => {
    const component = Object.create(type.prototype);
    const angularOutputs = reflectComponentType(type)!.outputs.map(output => output.templateName);
    for (const [legacy, current] of Object.entries(outputs)) {
      const emitter = new EventEmitter<unknown>();
      component[current] = emitter;
      const listener = vi.fn();
      component[legacy].subscribe(listener);
      emitter.emit('value');
      expect(angularOutputs).toContain(legacy);
      expect(angularOutputs).toContain(current);
      expect(listener).toHaveBeenCalledWith('value');
    }
  });
});
