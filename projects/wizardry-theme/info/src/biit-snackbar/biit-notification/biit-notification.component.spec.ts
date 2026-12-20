import {BiitNotificationComponent} from './biit-notification.component';
import {BiitSnackbarModule} from '../biit-snackbar.module';
import {TestBed} from '@angular/core/testing';
import {BiitIconService} from '@biit-solutions/wizardry-theme/icon';
import {Subject} from 'rxjs';

describe('BiitNotificationComponent', () => {
  it('should create', () => {
    const component = new BiitNotificationComponent();

    expect(component).toBeTruthy();
  });

  it('activates the notification by keyboard only when no action button is present', async () => {
    await TestBed.configureTestingModule({
      imports: [BiitSnackbarModule],
      providers: [{provide: BiitIconService, useValue: {registerIcons: () => {}, getIcon: () => ''}}],
    }).compileComponents();
    const fixture = TestBed.createComponent(BiitNotificationComponent);
    const onAction$ = new Subject<void>();
    const action = vi.fn();
    onAction$.subscribe(action);
    fixture.componentRef.setInput('notification', {type: 'INFO', message: 'Test', onAction$});
    fixture.detectChanges();
    const canvas: HTMLElement = fixture.nativeElement.querySelector('.notification-canvas');
    expect(canvas.getAttribute('role')).toBe('button');
    expect(canvas.tabIndex).toBe(0);
    canvas.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
    canvas.dispatchEvent(new KeyboardEvent('keydown', {key: ' ', bubbles: true}));
    expect(action).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('notification', {type: 'INFO', message: 'Test', actionLabel: 'Undo', onAction$});
    fixture.detectChanges();
    expect(canvas.hasAttribute('tabindex')).toBe(false);
    canvas.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
    expect(action).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });
});

