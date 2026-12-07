import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AdminBrand,
  AdminProduct,
  NewPricingRule,
  PriceRange,
  PriceRangeDefinition,
  PricingConfiguration,
  PricingPreview,
  PricingPreviewRequest,
  PricingRule,
  PricingRuleChangeRequest,
  PricingSettings,
  PricingSettingsValues,
} from '../../../../core/api/api-models';

const pricingPath = '/api/admin/pricing';

/** Reads and saves the pricing configuration: settings, base ranges, exceptions and the preview of a change. */
@Injectable({ providedIn: 'root' })
export class PricingApi {
  private readonly http = inject(HttpClient);

  /** Settings, ranges and rules together. Must be called where injection works. */
  configuration(): HttpResourceRef<PricingConfiguration | undefined> {
    return httpResource<PricingConfiguration>(() => pricingPath);
  }

  /** Products that can get a rule, to choose one by name. Must be called where injection works. */
  products(): HttpResourceRef<AdminProduct[]> {
    return httpResource<AdminProduct[]>(() => '/api/admin/products', { defaultValue: [] });
  }

  /** Brands that can get a rule, to choose one by name. Must be called where injection works. */
  brands(): HttpResourceRef<AdminBrand[]> {
    return httpResource<AdminBrand[]>(() => '/api/admin/brands', { defaultValue: [] });
  }

  /**
   * What a change would do to the prices, read again whenever the request changes; nothing is asked while the request
   * is undefined. Used for the examples of a form. Must be called where injection works.
   */
  previewOf(
    request: () => PricingPreviewRequest | undefined,
  ): HttpResourceRef<PricingPreview | undefined> {
    return httpResource<PricingPreview>(() => {
      const body = request();
      return body ? { url: `${pricingPath}/preview`, method: 'POST', body } : undefined;
    });
  }

  /** What a change would do to the prices, without saving it; errors of the change come back as a 400. */
  preview(request: PricingPreviewRequest): Promise<PricingPreview> {
    return firstValueFrom(this.http.post<PricingPreview>(`${pricingPath}/preview`, request));
  }

  /** Saves the store-wide pricing settings. */
  saveSettings(settings: PricingSettingsValues): Promise<PricingSettings> {
    return firstValueFrom(this.http.put<PricingSettings>('/api/admin/settings/pricing', settings));
  }

  /** Replaces the whole table of base ranges. */
  saveRanges(ranges: readonly PriceRangeDefinition[]): Promise<PriceRange[]> {
    return firstValueFrom(this.http.put<PriceRange[]>(`${pricingPath}/ranges`, ranges));
  }

  /** Creates a brand or product exception. */
  createRule(rule: NewPricingRule): Promise<PricingRule> {
    return firstValueFrom(this.http.post<PricingRule>(`${pricingPath}/rules`, rule));
  }

  /** Changes what an exception does; its target stays. */
  updateRule(ruleId: string, change: PricingRuleChangeRequest): Promise<PricingRule> {
    return firstValueFrom(this.http.put<PricingRule>(this.rulePath(ruleId), change));
  }

  /** Switches an exception on. */
  activateRule(ruleId: string): Promise<PricingRule> {
    return firstValueFrom(this.http.post<PricingRule>(`${this.rulePath(ruleId)}/activate`, null));
  }

  /** Switches an exception off. */
  deactivateRule(ruleId: string): Promise<PricingRule> {
    return firstValueFrom(this.http.post<PricingRule>(`${this.rulePath(ruleId)}/deactivate`, null));
  }

  /** Deletes an exception for good. */
  deleteRule(ruleId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.rulePath(ruleId)));
  }

  private rulePath(ruleId: string): string {
    return `${pricingPath}/rules/${encodeURIComponent(ruleId)}`;
  }
}
