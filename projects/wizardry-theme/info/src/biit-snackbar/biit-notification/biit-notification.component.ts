import {Component, Input, OnDestroy, ViewChild} from '@angular/core';
import {Notification} from '../models/notification';
import {BiitButtonComponent} from "@biit-solutions/wizardry-theme/button";

@Component({
    selector: 'biit-notification',
    templateUrl: 'biit-notification.component.html',
    styleUrls: ['biit-notification.component.scss'],
    standalone: false
})

export class BiitNotificationComponent implements OnDestroy {
  @Input() notification: Notification;
  @ViewChild('action') button: BiitButtonComponent;

  onCanvasKeydown(event: Event): void {
    if (event.target === event.currentTarget && !this.notification?.actionLabel) {
      event.preventDefault();
      this.emitClick(true);
    }
  }

  emitClick(closable: boolean) {
    if (closable) {
      this.notification.onAction$.next();
    }
  }

  ngOnDestroy(): void {
    this.notification.onAction$.complete();
  }
}
