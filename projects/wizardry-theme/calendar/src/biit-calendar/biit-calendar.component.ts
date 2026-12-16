import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output
} from '@angular/core';
import {TRANSLOCO_SCOPE, TranslocoService} from "@jsverse/transloco";
import {CalendarEvent} from "./models/calendar-event";
import {enGB, es, nl} from "date-fns/locale";
import {
  addDays,
  addMinutes,
  differenceInMinutes,
  endOfWeek, isSameDay,
  Locale,
  setDefaultOptions,
  startOfDay,
  startOfHour
} from "date-fns";
import {EventColor} from "../utils/event-color";
import {CalendarEventTimesChangedEvent, CalendarEventTimesChangedEventType} from "angular-calendar";
import {finalize, fromEvent, Subject, takeUntil} from "rxjs";
import {CalendarEventClickEvent} from "./models/calendar-event-click-event";
import {ContextMenuComponent} from "@perfectmemory/ngx-contextmenu";
import {CalendarUtility} from "./calendar-utility";
import {CalendarConfiguration} from "./models/calendar-configuration";

@Component({
    selector: 'biit-calendar',
    templateUrl: './biit-calendar.component.html',
    styleUrls: ['./biit-calendar.component.scss'],
    providers: [{
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'wizardry-theme/calendar', alias: "calendar" }
        }],
    standalone: false
})
export class BiitCalendarComponent implements OnInit, AfterViewInit, CalendarUtility{
  @Input() calendarMode: CalendarMode = CalendarMode.MONTH;
  @Input() viewDate: Date = new Date();
  @Input() events: CalendarEvent[] = [];
  @Input() gridContextMenu: ContextMenuComponent<any>;
  @Input() eventContextMenu: ContextMenuComponent<any>;
  @Input() calendarUtility: CalendarUtility;
  @Input() configuration: CalendarConfiguration = new CalendarConfiguration();
  @Output() eventDrop: EventEmitter<CalendarEventTimesChangedEvent> = new EventEmitter<CalendarEventTimesChangedEvent>();
  @Output() eventClick: EventEmitter<CalendarEventClickEvent> = new EventEmitter<CalendarEventClickEvent>();
  @Output() eventDblClick: EventEmitter<CalendarEventClickEvent> = new EventEmitter<CalendarEventClickEvent>();
  @Output() createdEvent: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
  /** @deprecated Use eventDrop. */
  @Output() get onEventDrop() { return this.eventDrop; } // NOSONAR: legacy public output
  /** @deprecated Use eventClick. */
  @Output() get onEventClick() { return this.eventClick; } // NOSONAR: legacy public output
  /** @deprecated Use eventDblClick. */
  @Output() get onEventDblClick() { return this.eventDblClick; } // NOSONAR: legacy public output
  /** @deprecated Use createdEvent. */
  @Output() get onCreatedEvent() { return this.createdEvent; } // NOSONAR: legacy public output
  protected locale: Locale;
  private readonly weekStartsOn = 1 as const;

  $calendarEvent = castTo<CalendarEvent>();

  constructor(private readonly transloco: TranslocoService,
              private readonly cdr: ChangeDetectorRef,
              private readonly elem: ElementRef) { }

  customHeaderDate(date: Date): string {
        throw new Error('Method not implemented.');
    }

  log(event) {
    console.debug("DEVELOPMENT LOG: ", event)
  }

  ngOnInit(): void {
    this.initLocalization();
  }

  ngAfterViewInit() {
    this.scrollToCurrentView();
  }

  private scrollToCurrentView() {
    if (this.calendarMode === CalendarMode.WEEK) {
      // each hour is 60px high, so to get the pixels to scroll it's just the amount of minutes since midnight
      this.elem.nativeElement.querySelector('.cal-time-events').scrollTop = differenceInMinutes(
        startOfHour(new Date()),
        startOfDay(new Date())
      );
    }
  }

  private initLocalization() {
    switch (this.transloco.getActiveLang()) {
      case 'es':
        this.locale = es;
        break;
      case 'nl':
        this.locale = nl;
        break;
      default:
        this.locale = enGB;
    }

    setDefaultOptions({locale: this.locale});
  }

  refresh = new Subject<void>();

  eventStyles(color: EventColor): Record<string, string> {
    return {
      '--event-primary': color.primary,
      '--event-secondary': color.secondary,
      '--event-hover': color.hover,
      '--event-tertiary': color.tertiary
    }
  }

  protected readonly CalendarMode = CalendarMode;
  private floorToNearest(amount: number, precision: number) {
    return Math.floor(amount / precision) * precision;
  }

  private ceilToNearest(amount: number, precision: number) {
    return Math.ceil(amount / precision) * precision;
  }
  startDragToCreate(segment: any, segmentElement: HTMLElement, event: MouseEvent) {
    if (event.button !== 0 /* left click */) {
      return;
    }
    if (!this.configuration.createOnDrag) {
      return;
    }
    const dragToSelectEvent: CalendarEvent = {
      id: this.events.length,
      title: undefined,
      start: segment.date,
      end: segment.date,
      meta: {
        tmpEvent: true,
      },
      color: EventColor.RED,
    };
    this.events = [...this.events, dragToSelectEvent];
    const segmentPosition = segmentElement.getBoundingClientRect();
    const endOfView = endOfWeek(this.viewDate, {
      weekStartsOn: this.weekStartsOn,
    });

    fromEvent(document, 'mousemove')
      .pipe(
        finalize(() => {
          this.createdEvent.emit(dragToSelectEvent);
          delete dragToSelectEvent.meta.tmpEvent;
          this.refreshCalendar();
        }),
        takeUntil(fromEvent(document, 'mouseup'))
      )
      .subscribe((mouseMoveEvent: MouseEvent) => {
        const minutesDiff = this.ceilToNearest(
          mouseMoveEvent.clientY - segmentPosition.top,
          30
        ) -1;

        const daysDiff =
          this.floorToNearest(
            mouseMoveEvent.clientX - segmentPosition.left,
            segmentPosition.width
          ) / segmentPosition.width;

        const newEnd = addDays(addMinutes(segment.date, minutesDiff), daysDiff);

        if (!isSameDay(newEnd, segment.date)) {
          return;
        }

        if (newEnd > segment.date && newEnd < endOfView) {
          dragToSelectEvent.end = newEnd;
        }
        this.refreshCalendar();
      });
  }
  private refreshCalendar() {
    this.events = [...this.events];
    this.cdr.detectChanges();
  }

  // Angular 20 infers DOM Event for template outputs in some third-party directives;
  // use explicit runtime guards/casts to keep the public outputs strongly typed.
  onWeekEventTimesChanged(event: unknown): void {
    this.eventDrop.emit(event as CalendarEventTimesChangedEvent);
  }

  onMonthEventTimesChanged(event: unknown): void {
    this.eventDrop.emit(event as CalendarEventTimesChangedEvent);
  }

  onWeekEventClicked(event: unknown): void {
    const clickEvent = event as { event?: unknown; sourceEvent?: MouseEvent | KeyboardEvent };
    this.eventClick.emit({
      event: this.$calendarEvent(clickEvent.event),
      sourceEvent: clickEvent.sourceEvent as MouseEvent | KeyboardEvent,
    });
  }

  onMonthEventClicked(event: unknown): void {
    this.onWeekEventClicked(event);
  }

  onHeaderEventDropped(event: unknown, dayDate: Date): void {
    const dropEvent = event as { dropData?: { event?: unknown } };
    if (!dropEvent.dropData?.event) {
      return;
    }

    this.eventDrop.emit({
      type: CalendarEventTimesChangedEventType.Drop,
      event: this.$calendarEvent(dropEvent.dropData.event),
      newStart: dayDate,
    } as unknown as CalendarEventTimesChangedEvent);
  }
}

export enum CalendarMode {
  WEEK = 'WEEK',
  MONTH = 'MONTH'
}

export function castTo<T>(): (event) => T {
  return (event) => event as T
}
