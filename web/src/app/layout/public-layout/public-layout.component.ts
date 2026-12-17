import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationHistory } from '../../core/navigation/navigation-history';
import { PublicFooterComponent } from '../public-footer/public-footer.component';
import { PublicHeaderComponent } from '../public-header/public-header.component';
import { headerTexts } from './public-layout-labels';

/**
 * Shell of the public catalog: a link to skip to the content, the header, the page and the footer. It starts
 * remembering the pages the customer visits, so a perfume can take her back to the listing she came from.
 */
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, PublicHeaderComponent, PublicFooterComponent],
  templateUrl: './public-layout.component.html',
  host: { class: 'flex min-h-dvh flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayoutComponent {
  protected readonly skipToContentLabel = headerTexts.skipToContent;

  constructor() {
    inject(NavigationHistory);
  }

  protected skipToContent(event: Event, content: HTMLElement): void {
    event.preventDefault();
    content.focus();
  }
}
