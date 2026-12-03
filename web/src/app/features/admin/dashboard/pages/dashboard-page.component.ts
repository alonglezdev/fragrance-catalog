import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent } from '../../../../shared/ui/card/card.component';

/** Summary of the panel: state of the sync and number of alerts, with links to each section. */
@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, CardComponent],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
