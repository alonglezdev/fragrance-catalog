import { HttpClient, httpResource, HttpResourceRef, HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { CurrentSync, SyncRun, SyncRunDetail, SyncRunPage } from '../../../../core/api/api-models';

const syncPath = '/api/admin/sync';

/** Starts a catalog sync and reads its progress and history. */
@Injectable({ providedIn: 'root' })
export class SyncApi {
  private readonly http = inject(HttpClient);

  /** Queues a sync by hand; fails with SyncAlreadyRunning (409) when one is queued or running. */
  start(): Promise<void> {
    return firstValueFrom(this.http.post<void>(syncPath, null));
  }

  /** The sync queued or running, or null when there is none (the API answers 204). */
  current(): Observable<CurrentSync | null> {
    return this.http
      .get<CurrentSync>(`${syncPath}/current`, { observe: 'response' })
      .pipe(
        map((response) => (response.status === HttpStatusCode.NoContent ? null : response.body)),
      );
  }

  /** The most recent run, or null while the history is empty. */
  latestRun(): Observable<SyncRun | null> {
    return this.http
      .get<SyncRunPage>(`${syncPath}/runs`, { params: { Page: 1, PageSize: 1 } })
      .pipe(map((page) => page.items[0] ?? null));
  }

  /** One page of the history, most recent first. Must be called where injection works. */
  runs(page: () => number, pageSize: number): HttpResourceRef<SyncRunPage | undefined> {
    return httpResource<SyncRunPage>(() => ({
      url: `${syncPath}/runs`,
      params: { Page: page(), PageSize: pageSize },
    }));
  }

  /** One run with the reason of every failure. Must be called where injection works. */
  run(runId: () => string | undefined): HttpResourceRef<SyncRunDetail | undefined> {
    return httpResource<SyncRunDetail>(() => {
      const id = runId();
      return id ? `${syncPath}/runs/${encodeURIComponent(id)}` : undefined;
    });
  }
}
