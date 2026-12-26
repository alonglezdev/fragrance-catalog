import { components, paths } from './api-types';

type Schemas = components['schemas'];

/** A perfume as listed in the public catalog. */
export type CatalogProduct = Schemas['CatalogProductDto'];
/** A perfume with everything its public page shows. */
export type CatalogProductDetail = Schemas['CatalogProductDetailDto'];
/** One page of the public listing. */
export type CatalogPage = Schemas['CatalogPageDto'];
/** A brand that has at least one visible perfume. */
export type CatalogBrand = Schemas['CatalogBrandDto'];
/** A brand among those with the most visible perfumes, with how many it has. */
export type PopularBrand = Schemas['PopularBrandDto'];
/** Order of the public listing. */
export type CatalogSort = Schemas['CatalogSort'];
/** Name of the store, whether it takes orders by WhatsApp and the link to its chat. */
export type StoreInfo = Schemas['StoreInfoDto'];
/** Who a perfume is meant for. */
export type Gender = Schemas['Gender'];

/** Credentials sent to sign in to the panel. */
export type LoginRequest = Schemas['LoginRequest'];
/** The administrator behind the current session. */
export type CurrentAdmin = Schemas['CurrentAdminResponse'];

/** A brand of the panel with its id, so a pricing rule can target it. */
export type AdminBrand = Schemas['AdminBrandDto'];
/** A perfume as the panel sees it, with cost, price, profit, photo and the rule that sets the price. */
export type AdminProduct = Schemas['AdminProductDto'];
/** What the panel does to several perfumes at once: hide, show, feature or take out of the featured. */
export type ProductBatchAction = Schemas['ProductBatchAction'];
/** How many perfumes a batch changed, and how many were already as asked. */
export type ProductBatchResult = Schemas['ProductBatchResultDto'];
/** Which kind of rule decided the price of a perfume. */
export type AppliedRuleType = Schemas['AppliedRuleType'];

/** The whole pricing setup: settings, base ranges and exceptions. */
export type PricingConfiguration = Schemas['PricingConfigurationDto'];
/** General pricing settings as stored. */
export type PricingSettings = Schemas['PricingSettingsDto'];
/** General pricing settings as sent to be saved or previewed. */
export type PricingSettingsValues = Schemas['PricingSettingsValues'];
/** Whether the base price comes from cost ranges or from one percent. */
export type BaseStrategy = Schemas['BaseStrategy'];
/** How the final price is rounded. */
export type RoundingMode = Schemas['RoundingMode'];
/** What a rule or range does to the cost. */
export type PriceAction = Schemas['PriceAction'];
/** A stored cost range of the base strategy. */
export type PriceRange = Schemas['PriceRangeDto'];
/** A cost range as sent to be saved or previewed. */
export type PriceRangeDefinition = Schemas['PriceRangeDefinition'];
/** The general profit as sent to be saved or previewed: settings and, optionally, the whole table of ranges. */
export type GeneralPricingChange = Schemas['GeneralPricingChange'];
/** The general profit as saved: settings and the table of ranges in use. */
export type GeneralPricing = Schemas['GeneralPricingDto'];
/** An exception for a brand or a perfume. */
export type PricingRule = Schemas['PricingRuleDto'];
/** Whether an exception applies to a brand or to a perfume. */
export type PricingRuleScope = Schemas['PricingRuleScope'];
/** A new exception to create or preview. */
export type NewPricingRule = Schemas['NewPricingRule'];
/** A change to an existing exception, as sent to be saved. */
export type PricingRuleChangeRequest = Schemas['PricingRuleChangeRequest'];
/** A change to an existing exception, as sent to be previewed. */
export type PricingRuleChange = Schemas['PricingRuleChange'];
/** Switching an existing exception on or off, as sent to be previewed. */
export type PricingRuleActivation = Schemas['PricingRuleActivation'];
/** A proposed pricing change to preview before saving it. */
export type PricingPreviewRequest = Schemas['PreviewPricingChangeRequest'];
/** How many prices a proposed change moves, and which ones. */
export type PricingPreview = Schemas['PricingPreviewDto'];
/** One perfume whose price a proposed change moves. */
export type PricingPreviewItem = Schemas['PricingPreviewItemDto'];

/** Perfumes with low profit and perfumes whose cost moved too much in the last sync. */
export type PricingAlerts = Schemas['PricingAlertsDto'];
/** A perfume whose profit is under the configured minimum. */
export type LowProfitAlert = Schemas['LowProfitAlertDto'];
/** A perfume whose cost moved more than the configured percent in the last sync. */
export type CostChangeAlert = Schemas['CostChangeAlertDto'];
/** Which list an alert belongs to: low profit or cost change. */
export type PricingAlertKind = Schemas['PricingAlertKind'];
/** One alert to mark as reviewed: the perfume and the kind of alert. */
export type AlertKey = Schemas['AlertKeyDto'];
/** Who reviewed an alert and when. */
export type AlertReview = Schemas['AlertReviewDto'];
/** How many alerts nobody has reviewed yet, the same number the list counts. */
export type PendingAlertCount = Schemas['PendingAlertCountDto'];

/** What needs attention today and how the updates are going, for the summary of the panel. */
export type Dashboard = Schemas['DashboardDto'];
/** A perfume sold below its cost. */
export type LossProduct = Schemas['LossProductDto'];
/** An exception not started yet that will sell perfumes below their cost. */
export type ScheduledLossException = Schemas['ScheduledLossExceptionDto'];
/** An exception in effect that stops soon. */
export type EndingException = Schemas['EndingExceptionDto'];
/** A pricing alert nobody has reviewed, short as the summary lists it. */
export type UnreviewedAlert = Schemas['UnreviewedAlertDto'];

/** The sync waiting in the queue or running right now. */
export type CurrentSync = Schemas['CurrentSyncDto'];
/** Whether the current sync is waiting or running. */
export type CurrentSyncStatus = Schemas['CurrentSyncStatus'];
/** Step a sync is on. */
export type SyncStage = Schemas['SyncStage'];
/** A finished or running sync in the history. */
export type SyncRun = Schemas['SyncRunDto'];
/** One page of the sync history. */
export type SyncRunPage = Schemas['SyncRunPageDto'];
/** A sync with the list of pages that failed. */
export type SyncRunDetail = Schemas['SyncRunDetailDto'];
/** A page that failed during a sync. */
export type SyncRunError = Schemas['SyncRunErrorDto'];
/** What went wrong in one error of a sync. */
export type SyncErrorKind = Schemas['SyncErrorKind'];
/** Why a sync ended as failed. */
export type SyncFailureReason = NonNullable<Schemas['SyncFailureReason']>;
/** The catalog perfume a failed supplier page belongs to. */
export type SyncErrorProduct = Schemas['SyncErrorProductDto'];
/** Whether the daily sync runs and when it runs next. */
export type SyncSchedule = Schemas['SyncScheduleDto'];
/** Outcome of a sync. */
export type SyncStatus = Schemas['SyncStatus'];
/** Whether a sync ran on schedule or by hand. */
export type SyncTrigger = Schemas['SyncTrigger'];

/** Settings of the daily sync as stored. */
export type SyncSettings = Schemas['SyncSettingsDto'];
/** Settings of the daily sync as sent to be saved. */
export type SyncSettingsValues = Schemas['SyncSettingsValues'];
/** Name of the store and its WhatsApp setup as stored. */
export type StoreSettings = Schemas['StoreSettingsDto'];
/** Name of the store and its WhatsApp setup as sent to be saved. */
export type StoreSettingsValues = Schemas['StoreSettingsValues'];

/** Stable name of a problem the API can report; every one has its own message in the panel. */
export type ApiErrorCode = Schemas['ApiErrorCode'];
/** One problem reported by the API, with the offending value and, for lists, the zero-based row it belongs to. */
export type ApiProblemError = Schemas['ProblemError'];

/** Query parameters of the public listing, as the API names them. */
export type CatalogProductsQuery = NonNullable<
  paths['/api/catalog/products']['get']['parameters']['query']
>;
