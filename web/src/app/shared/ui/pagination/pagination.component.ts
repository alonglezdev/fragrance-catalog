import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { pageWindow } from './page-window';

const pageButtonBaseClasses =
  'min-h-11 min-w-11 rounded-control text-small font-medium tabular-nums';

/**
 * Page navigation with previous, next and the nearby page numbers, which a phone replaces with "Página 2 de 41". Previous
 * and next are secondary buttons, with a border, so on a phone they still read as actions beside the page text. It emits
 * the chosen page; it does not move by itself.
 */
@Component({
  selector: 'app-pagination',
  imports: [ButtonComponent],
  templateUrl: './pagination.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  /** Page shown now, starting at 1. */
  readonly page = input.required<number>();
  /** Number of pages. */
  readonly totalPages = input.required<number>();
  /** Accessible name of the navigation, when a view has more than one. */
  readonly label = input('Paginación');
  /** Emits the page the user chose. */
  readonly pageChange = output<number>();

  protected readonly items = computed(() => pageWindow(this.page(), this.totalPages()));
  protected readonly isFirstPage = computed(() => this.page() <= 1);
  protected readonly isLastPage = computed(() => this.page() >= this.totalPages());
  protected readonly hasSeveralPages = computed(() => this.totalPages() > 1);

  protected pageButtonClasses(page: number): string {
    return page === this.page()
      ? `${pageButtonBaseClasses} bg-primary text-on-primary`
      : `${pageButtonBaseClasses} text-ink hover:bg-surface-sunken`;
  }

  protected ariaCurrentOf(page: number): 'page' | null {
    return page === this.page() ? 'page' : null;
  }

  protected accessibleLabelOf(page: number): string {
    return `Página ${page}`;
  }

  protected goTo(page: number): void {
    if (page === this.page()) {
      return;
    }
    this.pageChange.emit(page);
  }

  protected goToPrevious(): void {
    this.goTo(this.page() - 1);
  }

  protected goToNext(): void {
    this.goTo(this.page() + 1);
  }
}
