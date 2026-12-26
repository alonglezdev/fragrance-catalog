import {
  computed,
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

/** One action of a menu. */
export interface MenuItem {
  /** What the menu emits when the action is chosen. */
  readonly id: string;
  /** Name of the action. */
  readonly label: string;
  /** Shows the action in the danger color, for actions that remove something. */
  readonly isDestructive?: boolean;
}

let lastMenuNumber = 0;

const firstIndexByKey: ReadonlyMap<string, number> = new Map([
  ['ArrowDown', 0],
  ['ArrowUp', -1],
]);

const itemBaseClasses =
  'flex min-h-11 w-full items-center px-4 text-left text-body hover:bg-surface-sunken focus:bg-surface-sunken ' +
  'focus:outline-none';

const listBaseClasses =
  'absolute right-0 z-20 flex min-w-44 flex-col rounded-control border border-border bg-surface-raised py-1 shadow-overlay';

/**
 * Button with three dots that opens a short list of actions, for secondary actions of a card. It follows the menu
 * button pattern: arrow keys, Home and End move between actions, Escape closes and returns focus to the button. The list
 * opens towards the larger half of the screen, so the last row of a page never hides it under a bar at the bottom.
 */
@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  host: {
    class: 'relative inline-flex',
    '(document:click)': 'closeWhenOutside($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  /** Accessible name of the button, naming what the actions are about. */
  readonly label = input.required<string>();
  /** The actions, in the order they are shown. */
  readonly items = input.required<readonly MenuItem[]>();
  /** Always opens the list above the button, for a menu inside a bar at the bottom of the screen. */
  readonly opensUpward = input(false);
  /** Emits the id of the chosen action. */
  readonly selected = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>('item');

  protected readonly menuId = `menu-${++lastMenuNumber}`;
  protected readonly isOpen = signal(false);
  private readonly isInLowerHalf = signal(false);

  protected readonly listClasses = computed(
    () =>
      `${listBaseClasses} ${this.opensUpward() || this.isInLowerHalf() ? 'bottom-full mb-1' : 'top-full mt-1'}`,
  );

  protected itemClasses(item: MenuItem): string {
    return `${itemBaseClasses} ${item.isDestructive ? 'text-danger' : 'text-ink'}`;
  }

  protected toggle(): void {
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.openAt(0);
  }

  protected openFromKeyboard(event: KeyboardEvent): void {
    const firstIndex = firstIndexByKey.get(event.key);
    if (firstIndex === undefined) {
      return;
    }
    event.preventDefault();
    this.openAt(firstIndex);
  }

  protected moveFocus(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === 'Tab') {
      this.isOpen.set(false);
      return;
    }
    const target = this.targetIndex(event.key);
    if (target !== null) {
      event.preventDefault();
      this.focusItem(target);
    }
  }

  protected choose(item: MenuItem): void {
    this.close();
    this.selected.emit(item.id);
  }

  protected closeWhenOutside(event: Event): void {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  private targetIndex(key: string): number | null {
    const buttons = this.itemButtons();
    const count = buttons.length;
    const current = buttons.findIndex((button) => button.nativeElement === document.activeElement);
    switch (key) {
      case 'ArrowDown':
        return (current + 1) % count;
      case 'ArrowUp':
        return (current - 1 + count) % count;
      case 'Home':
        return 0;
      case 'End':
        return count - 1;
      default:
        return null;
    }
  }

  private isTriggerInLowerHalf(): boolean {
    const { top, bottom } = this.trigger().nativeElement.getBoundingClientRect();
    return top + bottom > window.innerHeight;
  }

  private openAt(index: number): void {
    this.isInLowerHalf.set(this.isTriggerInLowerHalf());
    this.isOpen.set(true);
    afterNextRender(() => this.focusItem(index), { injector: this.injector });
  }

  private focusItem(index: number): void {
    this.itemButtons().at(index)?.nativeElement.focus();
  }

  private close(): void {
    this.isOpen.set(false);
    this.trigger().nativeElement.focus();
  }
}
