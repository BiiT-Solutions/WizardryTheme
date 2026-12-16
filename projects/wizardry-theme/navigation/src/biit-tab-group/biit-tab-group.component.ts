import {
  AfterViewInit,
  Component,
  ContentChildren,
  ElementRef,
  EventEmitter, Input,
  Output,
  QueryList,
  ViewChild
} from '@angular/core';
import {BiitTabComponent} from './biit-tab.component';
import {BiitProgressBarType} from "@biit-solutions/wizardry-theme/info";

@Component({
    selector: 'biit-tab-group',
    templateUrl: 'biit-tab-group.component.html',
    styleUrls: ['biit-tab-group.component.scss'],
    standalone: false
})

export class BiitTabGroupComponent implements AfterViewInit {
  @ContentChildren(BiitTabComponent) tabs: QueryList<BiitTabComponent>
  @ViewChild('tabHeader') header: ElementRef;
  @Input() loading: boolean = false;
  @Output() tabClick: EventEmitter<BiitTabComponent> = new EventEmitter<BiitTabComponent>();
  /** @deprecated Use tabClick. */
  @Output() get onTabClick() { return this.tabClick; } // NOSONAR: legacy public output
  protected compactMode = false;

  ngAfterViewInit() {
    const activeTabs = this.tabs.filter(tab => tab.active);
    if (!activeTabs.length && this.tabs.first) {
      this.activateTab(this.tabs.first);
    }
    this.checkHeaders();
  }

  activateTab(tab: BiitTabComponent){
    this.tabs.toArray().forEach(item => item.active = false);
    tab.active = true;
    this.tabClick.emit(tab);
  }

  getActiveTab(): BiitTabComponent {
    return this.tabs.find(item => item.active);
  }

  checkHeaders(): void {
    this.header.nativeElement.querySelectorAll('.tab-selector').forEach(i => {
      if (i.firstChild.offsetHeight > Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.2) {
        this.compactMode = true;
        return;
      }
    });
  }

  protected readonly BiitProgressBarType = BiitProgressBarType;
}
