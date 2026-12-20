import {Component, EventEmitter, Input, Output} from '@angular/core';
import {BiitIconModule} from '@biit-solutions/wizardry-theme/icon';

/** Internal close control shared by the dropdown and multiselect. */
@Component({
  selector: 'button[biitSelectionClose]',
  standalone: true,
  imports: [BiitIconModule],
  template: `
    <biit-icon name="right_arrow" class="input-show-icon"
      [pathStyle]="{fill: disabled ? '#D9D9D9' : expanded ? 'var(--main-color)' : 'var(--component-color)'}">
    </biit-icon>
  `,
  styles: ['.input-show-icon { width: 1rem; height: 1rem; }'],
  host: {
    '[class.passthrough]': '!expanded',
    '[class.rotate-90]': 'expanded',
    '[attr.aria-label]': 'ariaLabel',
    '[attr.tabindex]': 'expanded && !disabled ? 0 : -1',
    '[disabled]': 'disabled',
    '(keydown.enter)': '$event.stopPropagation()',
    '(keydown.space)': '$event.stopPropagation()',
    '(click)': 'onClick()',
  },
})
export class SelectionCloseComponent {
  @Input() expanded = false;
  @Input() disabled = false;
  @Input() ariaLabel = 'Close options';
  @Output() closeOptions = new EventEmitter<void>();

  onClick(): void {
    if (this.expanded && !this.disabled) {
      this.closeOptions.emit();
    }
  }
}
