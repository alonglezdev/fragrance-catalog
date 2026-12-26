import { Directive } from '@angular/core';

/**
 * The way the panel lists things: rows of the page itself, told apart by a thin line instead of a card each, so more of
 * them fit on a phone.
 */
@Directive({
  selector: 'ul[appRowList], ol[appRowList], dl[appRowList]',
  host: { class: 'flex flex-col divide-y divide-border border-y border-border' },
})
export class RowListDirective {}
