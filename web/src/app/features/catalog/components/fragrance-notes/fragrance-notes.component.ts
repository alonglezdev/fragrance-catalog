import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { perfumePageTexts } from '../../data-access/catalog-labels';

interface NoteLayer {
  readonly label: string;
  readonly notes: readonly string[];
}

/**
 * How a perfume smells: its olfactory family, highlighted, and the pyramid of top, heart and base notes as tags, in the
 * order they are perceived. A layer without notes is left out, and with only the family there is no "Notas olfativas"
 * heading, because there are no notes to announce.
 */
@Component({
  selector: 'app-fragrance-notes',
  templateUrl: './fragrance-notes.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FragranceNotesComponent {
  /** Olfactory family, or null when the description does not say it. */
  readonly family = input<string | null>(null);
  /** Notes perceived first. */
  readonly topNotes = input<readonly string[]>([]);
  /** Notes of the heart of the fragrance. */
  readonly heartNotes = input<readonly string[]>([]);
  /** Notes that last the longest. */
  readonly baseNotes = input<readonly string[]>([]);

  protected readonly texts = perfumePageTexts;
  protected readonly layers = computed<NoteLayer[]>(() =>
    [
      { label: perfumePageTexts.topNotesLabel, notes: this.topNotes() },
      { label: perfumePageTexts.heartNotesLabel, notes: this.heartNotes() },
      { label: perfumePageTexts.baseNotesLabel, notes: this.baseNotes() },
    ].filter((layer) => layer.notes.length > 0),
  );
  protected readonly hasLayers = computed(() => this.layers().length > 0);
}
