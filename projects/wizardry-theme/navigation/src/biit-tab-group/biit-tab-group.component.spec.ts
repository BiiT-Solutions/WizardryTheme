import {BiitTabGroupComponent} from './biit-tab-group.component';
import {BiitTabGroupModule} from './biit-tab-group.module';
import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';

@Component({
  imports: [BiitTabGroupModule],
  template: '<biit-tab-group><biit-tab name="First">First content</biit-tab><biit-tab name="Second">Second content</biit-tab></biit-tab-group>'
})
class TabGroupHost {}

describe('BiitTabGroupComponent', () => {
  it('should create', () => {
    const component = new BiitTabGroupComponent();

    expect(component).toBeTruthy();
  });

  it('exposes native tab buttons and updates their selected state', async () => {
    await TestBed.configureTestingModule({imports: [TabGroupHost]}).compileComponents();
    const fixture = TestBed.createComponent(TabGroupHost);
    fixture.detectChanges();
    const tabs = fixture.nativeElement.querySelectorAll('button[role="tab"]') as NodeListOf<HTMLButtonElement>;
    expect(tabs.length).toBe(2);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    tabs[1].click();
    fixture.detectChanges();
    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  });
});

