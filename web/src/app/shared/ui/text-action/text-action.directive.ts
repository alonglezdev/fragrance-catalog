import { Directive } from '@angular/core';

/**
 * A secondary action written as text, on a native link or button: lighter than a button, for actions that repeat on
 * every row or go along with a title, and still as tall as a finger.
 */
@Directive({
  selector: 'a[appTextAction], button[appTextAction]',
  host: {
    class:
      'inline-flex min-h-11 items-center text-left text-small font-medium text-primary underline-offset-4 hover:underline disabled:opacity-55',
  },
})
export class TextActionDirective {}
