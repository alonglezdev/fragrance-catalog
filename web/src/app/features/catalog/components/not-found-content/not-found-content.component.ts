import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';

/** Message for a page or perfume that does not exist, with a way back to the catalog. */
@Component({
  selector: 'app-not-found-content',
  imports: [RouterLink, ButtonComponent, EmptyStateComponent],
  template: `
    <app-empty-state
      [isPageHeading]="true"
      title="No encontramos esta página"
      description="Puede que el perfume ya no esté disponible o que el enlace tenga un error."
    >
      <a appButton routerLink="/perfumes">Ver todos los perfumes</a>
      <a appButton variant="secondary" routerLink="/">Ir al inicio</a>
    </app-empty-state>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundContentComponent {}
