import { DOCUMENT, inject, Injectable, RESPONSE_INIT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

/** What a public page tells search engines and link previews on WhatsApp or Instagram. */
export interface PageMetadata {
  /** Title of the page, without the store name. */
  readonly title: string;
  /** Name of the store, appended to the title. */
  readonly storeName: string;
  /** Short summary for results and previews. */
  readonly description: string;
  /** Path of the page without query, used as canonical URL. */
  readonly canonicalPath: string;
  /** Path with the query a shared link keeps, when it shows something other than the canonical page. */
  readonly sharePath?: string;
  /** Photo for link previews. */
  readonly imageUrl?: string | null;
  /** Open Graph type: website for lists, product for a perfume. */
  readonly type?: 'website' | 'product';
  /** Keeps the page out of search results, as for a missing perfume. */
  readonly isHidden?: boolean;
}

const maximumDescriptionLength = 160;
const ellipsis = '…';
const notFoundStatus = 404;

const shortenDescription = (text: string): string => {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  return singleLine.length <= maximumDescriptionLength
    ? singleLine
    : `${singleLine.slice(0, maximumDescriptionLength - ellipsis.length).trimEnd()}${ellipsis}`;
};

/** Writes the title, description, canonical URL and social tags of public pages, on the server and in the browser. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  /** Describes the current page. */
  setPage(page: PageMetadata): void {
    const fullTitle = page.storeName ? `${page.title} en ${page.storeName}` : page.title;
    const description = shortenDescription(page.description);
    const canonicalUrl = this.absoluteUrl(page.canonicalPath);
    this.title.setTitle(fullTitle);
    this.setName('description', description);
    this.setName('robots', page.isHidden ? 'noindex' : 'index, follow');
    this.setProperty('og:title', fullTitle);
    this.setProperty('og:description', description);
    this.setProperty('og:type', page.type ?? 'website');
    this.setProperty('og:url', page.sharePath ? this.absoluteUrl(page.sharePath) : canonicalUrl);
    this.setProperty('og:site_name', page.storeName);
    this.setName('twitter:card', page.imageUrl ? 'summary_large_image' : 'summary');
    this.setName('twitter:title', fullTitle);
    this.setName('twitter:description', description);
    this.setImage(page.imageUrl ?? null);
    this.setCanonical(canonicalUrl);
  }

  /** Answers the current server render with 404, so a missing page is not indexed as a real one. */
  markAsNotFound(): void {
    if (this.responseInit) {
      this.responseInit.status = notFoundStatus;
    }
  }

  private absoluteUrl(path: string): string {
    return new URL(path, this.document.location.origin).toString();
  }

  private setName(name: string, content: string): void {
    this.meta.updateTag({ name, content });
  }

  private setProperty(property: string, content: string): void {
    this.meta.updateTag({ property, content });
  }

  private setImage(imageUrl: string | null): void {
    if (!imageUrl) {
      this.meta.removeTag("property='og:image'");
      this.meta.removeTag("name='twitter:image'");
      return;
    }
    this.setProperty('og:image', imageUrl);
    this.setName('twitter:image', imageUrl);
  }

  private setCanonical(url: string): void {
    const existingLink = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const link = existingLink ?? this.document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    if (!existingLink) {
      this.document.head.appendChild(link);
    }
  }
}
