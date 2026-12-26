export interface paths {
    "/api/catalog/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    /** @description Words that must all appear in the product or brand name, in any order and ignoring case and accents, since many supplier names omit the brand; null for all. */
                    Search?: string;
                    /** @description Only this brand, or null for all. */
                    BrandSlug?: string;
                    /** @description Only this audience, or null for all. */
                    Gender?: components["schemas"]["Gender"];
                    /** @description Lowest sale price, inclusive, or null for no limit. */
                    MinPrice?: number;
                    /** @description Highest sale price, inclusive, or null for no limit. */
                    MaxPrice?: number;
                    /** @description Only products the store has on offer, that is, with a crossed-out price. */
                    IsOnSaleOnly?: boolean;
                    /** @description Only gift sets, several pieces sold together, recognized from the product name. */
                    IsGiftSetOnly?: boolean;
                    /** @description Order of the results. */
                    Sort?: components["schemas"]["CatalogSort"];
                    /** @description Page to return, starting at 1. */
                    Page?: number;
                    /** @description Products per page. */
                    PageSize?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogPageDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/products/featured": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogProductDto"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/products/new": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogProductDto"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/products/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogProductDetailDto"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/products/{slug}/related": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogProductDto"][];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/brands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CatalogBrandDto"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/brands/popular": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PopularBrandDto"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StoreInfoDto"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LoginRequest"];
                };
            };
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Too Many Requests */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CurrentAdminResponse"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DashboardDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingConfigurationDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/ranges": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PriceRangeDefinition"][];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PriceRangeDto"][];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/general": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["GeneralPricingChange"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GeneralPricingDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["NewPricingRule"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingRuleDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/rules/{ruleId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ruleId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PricingRuleChangeRequest"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingRuleDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ruleId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/rules/{ruleId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ruleId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingRuleDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/rules/{ruleId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ruleId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingRuleDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PreviewPricingChangeRequest"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingPreviewDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/alerts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingAlertsDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/alerts/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PendingAlertCountDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/alerts/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AlertReviewRequest"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PendingAlertCountDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pricing/alerts/reviews/undo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AlertReviewRequest"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PendingAlertCountDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    /** @description Words that must all appear in the product or brand name, in any order and ignoring case and accents, or null for all. */
                    Search?: string;
                    /** @description Only this brand, or null for all. */
                    BrandId?: string;
                    /** @description Only products with a profit below the minimum. */
                    IsLowProfitOnly?: boolean;
                    /** @description Also show products that left the supplier catalog. */
                    IncludeDiscontinued?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminProductDto"][];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products/{productId}/hide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    productId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products/{productId}/show": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    productId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products/{productId}/feature": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    productId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products/{productId}/unfeature": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    productId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/products/batch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ProductBatchRequest"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductBatchResultDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/brands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminBrandDto"][];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Accepted */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Conflict */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sync/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CurrentSyncDto"];
                    };
                };
                /** @description No Content */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sync/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SyncScheduleDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sync/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    /** @description Page to return, starting at 1. */
                    Page?: number;
                    /** @description Runs per page. */
                    PageSize?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SyncRunPageDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sync/runs/{runId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    runId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SyncRunDetailDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Not Found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/settings/pricing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingSettingsDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PricingSettingsValues"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PricingSettingsDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/settings/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SyncSettingsDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SyncSettingsValues"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SyncSettingsDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/settings/store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StoreSettingsDto"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["StoreSettingsValues"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StoreSettingsDto"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
                /** @description Unauthorized */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ApiProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description A brand the administrator can target with a pricing rule, whether or not customers currently see any of its products. */
        AdminBrandDto: {
            /**
             * Format: uuid
             * @description Identifier the pricing rules use.
             */
            id: string;
            /** @description Brand name. */
            name: string;
            /** @description Public URL identifier, the same one the catalog filters by. */
            slug: string;
        };
        /** @description A product as the admin panel lists it, with internal data that must never reach the public catalog. */
        AdminProductDto: {
            /**
             * Format: uuid
             * @description Identifier of the product.
             */
            id: string;
            /** @description Product name. */
            name: string;
            /** @description Name without the size, gender and "by brand" the supplier repeats in it, for display; Name stays the full name. */
            displayName: string;
            /**
             * Format: uuid
             * @description Brand of the product, to match it with brand rules and filters.
             */
            brandId: string;
            /** @description Brand name. */
            brandName: string;
            /** @description Audience of the fragrance. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Bottle size in milliliters, or null when unknown.
             */
            sizeMl: null | number;
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /**
             * Format: double
             * @description Current supplier cost.
             */
            cost: number;
            /**
             * Format: double
             * @description Calculated sale price.
             */
            salePrice: number;
            /**
             * Format: double
             * @description Crossed-out price customers see when the applied rule is an offer, or null.
             */
            compareAtPrice: null | number;
            /**
             * Format: double
             * @description Sale price minus cost.
             */
            profit: number;
            /** @description Whether the profit is below the minimum. */
            isLowProfit: boolean;
            /** @description Kind of rule that produced the price. */
            appliedRuleType: components["schemas"]["AppliedRuleType"];
            /**
             * Format: uuid
             * @description Identifier of that rule or range; null for the global percentage.
             */
            appliedRuleId: null | string;
            /**
             * Format: uuid
             * @description The product's own exception to edit, even if paused or scheduled: the switched-on one first, else the newest.
             *     Null when it has none or only expired ones, so the panel offers to create one.
             */
            productExceptionId: null | string;
            /** @description Whether the supplier has stock. */
            isAvailable: boolean;
            /** @description Whether the administrator hid it. */
            isHidden: boolean;
            /** @description Whether the administrator featured it. */
            isFeatured: boolean;
            /** @description Whether it left the supplier catalog. */
            isDiscontinued: boolean;
            /** @description First photo of the product, or null when it has none. */
            mainImageUrl: null | string;
        };
        /** @description Which alert to mark as reviewed: the perfume and the kind of alert. */
        AlertKeyDto: {
            /**
             * Format: uuid
             * @description Perfume of the alert.
             */
            productId: string;
            /** @description Low profit or cost change. */
            kind: components["schemas"]["PricingAlertKind"];
        };
        /** @description Who reviewed an alert and when, shown among the reviewed alerts ("Revisada por Nelly, 17 dic"). */
        AlertReviewDto: {
            /** @description Name of the administrator. */
            reviewedBy: string;
            /**
             * Format: date-time
             * @description When she reviewed it.
             */
            reviewedAt: string;
        };
        /** @description Alerts the administrator already looked at, one or all of them at once. */
        AlertReviewRequest: {
            /** @description The alerts to mark as reviewed. */
            alerts: components["schemas"]["AlertKeyDto"][];
        };
        /**
         * @description Stable name of a business error; the panel shows a message for each one.
         * @enum {string}
         */
        ApiErrorCode: "AlertNotFound" | "AlertReviewTooLarge" | "BasePercentOutOfRange" | "BrandNotFound" | "BusinessHoursTooLong" | "CostChangeAlertPercentOutOfRange" | "DailySyncTimeNotWholeMinute" | "DelayBetweenRequestsOutOfRange" | "DuplicateActiveRule" | "EmptyAlertReview" | "EmptyProductBatch" | "EndsNotAfterStart" | "FailureThresholdPercentOutOfRange" | "FixedPriceNotAboveZero" | "FixedPriceNotAllowedInRange" | "InvalidBrandSlug" | "InvalidCredentials" | "InvalidFacebookUrl" | "InvalidInstagramUrl" | "InvalidPage" | "InvalidPageSize" | "InvalidPriceRange" | "InvalidWhatsAppNumber" | "LastRangeNotOpen" | "MaxCostNotAboveMinCost" | "MessageTemplateRequired" | "MessageTemplateTooLong" | "NegativeAmount" | "NegativeMinCost" | "NegativeMinProfit" | "NoRanges" | "OpenRangeNotLast" | "PercentOutOfRange" | "PricingRuleNotFound" | "ProductBatchTooLarge" | "ProductNotFound" | "RangesDoNotStartAtZero" | "RangesHaveGap" | "RangesOverlap" | "RequestTimeoutOutOfRange" | "RuleTargetRequired" | "StoreNameRequired" | "StoreNameTooLong" | "SyncAlreadyRunning" | "SyncRunNotFound" | "TooManyLoginAttempts" | "UnknownAlertKind" | "UnknownBaseStrategy" | "UnknownGender" | "UnknownPlaceholder" | "UnknownPriceAction" | "UnknownProductBatchAction" | "UnknownRoundingMode" | "UnknownRuleScope" | "UnknownSort";
        /**
         * @description Shape of every error response, as the OpenAPI document describes it so the frontend can generate its types.
         *     The API writes it through ProblemDetails; this type exists only to document it.
         */
        ApiProblemDetails: {
            /** @description Link to the description of the HTTP status. */
            type: null | string;
            /** @description Short summary of the status. */
            title: null | string;
            /**
             * Format: int32
             * @description HTTP status code.
             */
            status: number;
            /**
             * @description Every business error found, each with its code. Absent when the response does not come from the API's own checks,
             *     such as a missing session or a body that is not valid JSON.
             */
            errors?: null | components["schemas"]["ProblemError"][];
            /** @description Identifier of the request in the logs. */
            traceId?: null | string;
        };
        /**
         * @description Which part of the pricing configuration produced a sale price, so the admin can see why a product costs what it costs.
         * @enum {unknown}
         */
        AppliedRuleType: "ProductRule" | "BrandRule" | "BaseRange" | "BasePercent";
        /**
         * @description How the sale price is built when no brand or product exception applies.
         * @enum {unknown}
         */
        BaseStrategy: "Ranges" | "Percent";
        /** @description A brand in the public list. */
        CatalogBrandDto: {
            /** @description Public URL identifier. */
            slug: string;
            /** @description Brand name. */
            name: string;
        };
        /** @description One page of the public product list. */
        CatalogPageDto: {
            /** @description Products of this page. */
            items: components["schemas"]["CatalogProductDto"][];
            /**
             * Format: int32
             * @description Products matching the search across all pages.
             */
            totalCount: number;
            /**
             * Format: int32
             * @description This page, starting at 1.
             */
            page: number;
            /**
             * Format: int32
             * @description Products per page.
             */
            pageSize: number;
            /**
             * Format: int32
             * @description Pages available.
             */
            totalPages: number;
        };
        /** @description A product's public page. Public: it must never carry cost, profit, rules or supplier data. */
        CatalogProductDetailDto: {
            /** @description Public URL identifier. */
            slug: string;
            /** @description Product name. */
            name: string;
            /** @description Name without the size, gender and "by brand" the supplier repeats in it, for display; Name stays the full name. */
            displayName: string;
            /** @description Brand name. */
            brandName: string;
            /** @description Public URL identifier of the brand. */
            brandSlug: string;
            /** @description Audience of the fragrance. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Bottle size in milliliters, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Whether the product is a gift set of several pieces sold together; its SizeMl then describes only one piece, so it is shown by its pieces. */
            isGiftSet: boolean;
            /**
             * Format: int32
             * @description Number of pieces of the gift set, or null when it is not a set.
             */
            pieceCount: null | number;
            /** @description Each piece of the gift set as the name states it ("EDP 80ml", "Locion Corporal 100ml"); empty when it is not a set. */
            pieces: string[];
            /** @description Plain-text description, one paragraph per line, without the family, the notes and the "Detalles del producto:" heading, which are returned on their own, and, in a gift set, without what the set includes, which Pieces already lists; may be empty. */
            description: string;
            /** @description Olfactory family as the supplier wrote it, such as "Floral frutal", or null when the description does not state it. */
            family: null | string;
            /** @description Notes perceived first; empty when the description does not list them. */
            topNotes: string[];
            /** @description Notes of the body of the fragrance; empty when the description does not list them. */
            heartNotes: string[];
            /** @description Notes that last the longest; empty when the description does not list them. */
            baseNotes: string[];
            /** @description Photos in display order. */
            imageUrls: string[];
            /**
             * Format: double
             * @description Final price for the customer.
             */
            price: number;
            /**
             * Format: double
             * @description Price before the store's offer, shown crossed out; null when the product has no offer.
             */
            compareAtPrice: null | number;
            /** @description Whether the store has this product on offer, which is the same as having CompareAtPrice; supplier discounts do not count. */
            isOnSale: boolean;
            /** @description Link to buy through WhatsApp, or null to hide the button. */
            whatsAppUrl: null | string;
        };
        /** @description A product in a public list. Public: it must never carry cost, profit, rules or supplier data. */
        CatalogProductDto: {
            /** @description Public URL identifier. */
            slug: string;
            /** @description Product name. */
            name: string;
            /** @description Name without the size, gender and "by brand" the supplier repeats in it, for display; Name stays the full name. */
            displayName: string;
            /** @description Brand name. */
            brandName: string;
            /** @description Public URL identifier of the brand. */
            brandSlug: string;
            /** @description Audience of the fragrance. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Bottle size in milliliters, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Whether the product is a gift set of several pieces sold together; its SizeMl then describes only one piece, so it is shown by its pieces. */
            isGiftSet: boolean;
            /**
             * Format: int32
             * @description Number of pieces of the gift set, or null when it is not a set.
             */
            pieceCount: null | number;
            /** @description Each piece of the gift set as the name states it ("EDP 80ml", "Locion Corporal 100ml"); empty when it is not a set. */
            pieces: string[];
            /**
             * Format: double
             * @description Final price for the customer.
             */
            price: number;
            /**
             * Format: double
             * @description Price before the store's offer, shown crossed out; null when the product has no offer.
             */
            compareAtPrice: null | number;
            /** @description Whether the store has this product on offer, which is the same as having CompareAtPrice; supplier discounts do not count. */
            isOnSale: boolean;
            /** @description Main photo, or null when it has none. */
            mainImageUrl: null | string;
            /** @description Link to buy through WhatsApp, or null to hide the button. */
            whatsAppUrl: null | string;
        };
        /**
         * @description Order of the public product list.
         * @enum {unknown}
         */
        CatalogSort: "Name" | "PriceAscending" | "PriceDescending";
        /**
         * @description A perfume whose cost moved more than the alert percent in the last finished update, with the price and profit that
         *     follow from the new cost and what sets them, so the owner can decide without leaving the alert.
         */
        CostChangeAlertDto: {
            /**
             * Format: uuid
             * @description Identifier of the perfume.
             */
            productId: string;
            /** @description Name as the supplier wrote it, to search it in the product list. */
            name: string;
            /** @description Name customers see. */
            displayName: string;
            /** @description Brand name. */
            brandName: string;
            /**
             * Format: int32
             * @description Bottle size, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /**
             * Format: double
             * @description Cost before that update.
             */
            previousCost: number;
            /**
             * Format: double
             * @description Cost after that update.
             */
            currentCost: number;
            /**
             * Format: double
             * @description Signed change, to 2 decimals; negative when the cost went down.
             */
            changePercent: number;
            /**
             * Format: double
             * @description Price customers pay with the new cost.
             */
            salePrice: number;
            /**
             * Format: double
             * @description Profit with the new cost; negative when it sells at a loss.
             */
            profit: number;
            /** @description Whether that profit is under the minimum. */
            isLowProfit: boolean;
            /** @description What sets the price: the general profit or an exception. */
            appliedRuleType: components["schemas"]["AppliedRuleType"];
            /**
             * Format: uuid
             * @description The exception that sets the price, to edit it, or null for the general profit.
             */
            appliedRuleId: null | string;
            review: null | components["schemas"]["AlertReviewDto"];
        };
        /** @description The administrator behind the current session, so the panel can tell whether it is signed in and who is. */
        CurrentAdminResponse: {
            /** @description Email of the signed-in account. */
            email: string;
            /** @description Name to greet the administrator with, or null when the account has none configured. */
            name: null | string;
        };
        /** @description The sync in progress as the admin panel shows it, for example in a progress bar. A queued sync carries only its status. */
        CurrentSyncDto: {
            /** @description Queued or running. */
            status: components["schemas"]["CurrentSyncStatus"];
            /**
             * Format: uuid
             * @description Run to open in the history, or null while queued.
             */
            runId: null | string;
            stage: null | components["schemas"]["SyncStage"];
            /**
             * Format: int32
             * @description Product pages the supplier lists, or null until the sitemap is read.
             */
            totalProductCount: null | number;
            /**
             * Format: int32
             * @description Product pages handled so far, or null while queued.
             */
            processedProductCount: null | number;
            /**
             * Format: int32
             * @description Pages or steps that failed so far, or null while queued.
             */
            errorCount: null | number;
            /**
             * Format: double
             * @description Share of product pages handled, or null until the sitemap is read.
             */
            percentComplete: null | number;
            /**
             * Format: date-time
             * @description UTC start of the run, or null while queued.
             */
            startedAt: null | string;
            /**
             * Format: int32
             * @description Seconds the remaining downloads should take, or null without a reliable pace.
             */
            estimatedRemainingSeconds: null | number;
        };
        /**
         * @description Whether the sync the panel follows is still waiting for the job server or already working.
         * @enum {unknown}
         */
        CurrentSyncStatus: "Queued" | "Running";
        /** @description What needs the attention of the administrator today, and how the updates are going. */
        DashboardDto: {
            /** @description Perfumes that sell below their cost. */
            lossProducts: components["schemas"]["LossProductsDto"];
            /** @description Exceptions that will sell perfumes below their cost when they start, soonest first. */
            scheduledLossExceptions: components["schemas"]["ScheduledLossExceptionDto"][];
            /** @description Exceptions that stop in the next days. */
            endingExceptions: components["schemas"]["EndingExceptionsDto"];
            /** @description Alerts nobody has reviewed. */
            unreviewedAlerts: components["schemas"]["UnreviewedAlertsDto"];
            latestRun: null | components["schemas"]["SyncRunDto"];
            /** @description Whether the daily update runs and when. */
            schedule: components["schemas"]["SyncScheduleDto"];
        };
        /** @description An exception in effect today that stops soon. */
        EndingExceptionDto: {
            /**
             * Format: uuid
             * @description Identifier of the exception.
             */
            ruleId: string;
            /** @description Whether it covers a brand or one perfume. */
            scope: components["schemas"]["PricingRuleScope"];
            /** @description Name of the brand, or name customers see of the perfume. */
            targetName: string;
            /**
             * Format: int32
             * @description Bottle size of the targeted perfume; null for a brand or when unknown.
             */
            targetSizeMl: null | number;
            targetGender: null | components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.
             */
            targetPieceCount: null | number;
            /**
             * Format: date-time
             * @description Instant it stops: midnight after its last day.
             */
            endsAt: string;
        };
        /** @description Exceptions that stop in the next days, in Mexico City time: how many, and the first to stop. */
        EndingExceptionsDto: {
            /**
             * Format: int32
             * @description Every exception that stops in the window.
             */
            count: number;
            /** @description The first ones, soonest first. */
            examples: components["schemas"]["EndingExceptionDto"][];
        };
        /**
         * @description Audience a fragrance is marketed to, inferred from the supplier's product name.
         * @enum {unknown}
         */
        Gender: "Unspecified" | "Women" | "Men" | "Unisex";
        /**
         * @description The general profit as the panel edits it: the settings and, when the strategy works by cost, the table of ranges.
         *     Saved together so prices never mix new settings with an old table. The preview receives the same two fields.
         */
        GeneralPricingChange: {
            /** @description The complete new settings. */
            settings: components["schemas"]["PricingSettingsValues"];
            /** @description The complete new table of ranges, or null to keep the current one. */
            ranges?: null | components["schemas"]["PriceRangeDefinition"][];
        };
        /** @description The general profit after saving it: the settings and the table of ranges now in use. */
        GeneralPricingDto: {
            /** @description Saved settings. */
            settings: components["schemas"]["PricingSettingsDto"];
            /** @description Table of ranges in use, cheapest first. */
            ranges: components["schemas"]["PriceRangeDto"][];
        };
        /** @description Credentials of an administrator. */
        LoginRequest: {
            /** @description Account email. */
            email: null | string;
            /** @description Account password. */
            password: null | string;
            /**
             * @description True keeps the session across browser restarts for 30 days, renewed while the panel is used; false ends it when the browser closes.
             * @default false
             */
            rememberMe: boolean;
        };
        /** @description A perfume that sells below its cost today. */
        LossProductDto: {
            /**
             * Format: uuid
             * @description Identifier of the perfume.
             */
            productId: string;
            /** @description Name as the supplier wrote it, to search it in the product list. */
            name: string;
            /** @description Name customers see. */
            displayName: string;
            /**
             * Format: int32
             * @description Bottle size, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /**
             * Format: double
             * @description Profit of the current price, below zero.
             */
            profit: number;
            /** @description What sets the price. */
            appliedRuleType: components["schemas"]["AppliedRuleType"];
            /**
             * Format: uuid
             * @description Exception that sets the price, or null under the general profit.
             */
            appliedRuleId: null | string;
        };
        /** @description Perfumes that sell below their cost today: how many, and the ones that lose the most. */
        LossProductsDto: {
            /**
             * Format: int32
             * @description Every perfume with a loss.
             */
            count: number;
            /** @description The first ones, biggest loss first. */
            examples: components["schemas"]["LossProductDto"][];
        };
        /** @description A perfume earning less than the minimum profit, or losing money, with what sets its price. */
        LowProfitAlertDto: {
            /**
             * Format: uuid
             * @description Identifier of the perfume.
             */
            productId: string;
            /** @description Name as the supplier wrote it, to search it in the product list. */
            name: string;
            /** @description Name customers see. */
            displayName: string;
            /** @description Brand name. */
            brandName: string;
            /**
             * Format: int32
             * @description Bottle size, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /**
             * Format: double
             * @description Current supplier cost.
             */
            cost: number;
            /**
             * Format: double
             * @description Price customers pay.
             */
            salePrice: number;
            /**
             * Format: double
             * @description Sale price minus cost; negative when it sells at a loss.
             */
            profit: number;
            /** @description Whether the profit is under the minimum; always true here, kept so both lists read the same. */
            isLowProfit: boolean;
            /** @description What sets the price: the general profit or an exception. */
            appliedRuleType: components["schemas"]["AppliedRuleType"];
            /**
             * Format: uuid
             * @description The exception that sets the price, to edit it, or null for the general profit.
             */
            appliedRuleId: null | string;
            review: null | components["schemas"]["AlertReviewDto"];
        };
        /** @description A rule the administrator wants to create. */
        NewPricingRule: {
            /** @description Whether it targets a brand or a product. */
            scope: components["schemas"]["PricingRuleScope"];
            /**
             * Format: uuid
             * @description Targeted brand or product.
             */
            targetId: string;
            /** @description How the cost becomes a price. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount, percentage or fixed price.
             */
            value: number;
            /**
             * Format: date-time
             * @description Optional start.
             */
            startsAt: null | string;
            /**
             * Format: date-time
             * @description Optional end.
             */
            endsAt: null | string;
            /**
             * @description Whether customers see the rule as an offer, with the price without it crossed out.
             * @default false
             */
            showAsOffer: boolean;
        };
        /** @description How many alerts no administrator has reviewed, for the counter of the navigation. */
        PendingAlertCountDto: {
            /**
             * Format: int32
             * @description Alerts still pending.
             */
            pendingCount: number;
        };
        /** @description A brand in the public list of popular brands. */
        PopularBrandDto: {
            /** @description Public URL identifier, to open the list filtered by the brand. */
            slug: string;
            /** @description Brand name. */
            name: string;
            /**
             * Format: int32
             * @description How many of its perfumes customers can see.
             */
            productCount: number;
        };
        /**
         * @description A pricing change to try out. Any combination of parts can be proposed; what is left null stays as it is now.
         *     The body of GeneralPricingChange is also a valid request: its settings and ranges are the same fields.
         */
        PreviewPricingChangeRequest: {
            settings?: null | components["schemas"]["PricingSettingsValues"];
            /** @description Proposed complete table of ranges. */
            ranges?: null | components["schemas"]["PriceRangeDefinition"][];
            newRule?: null | components["schemas"]["NewPricingRule"];
            ruleChange?: null | components["schemas"]["PricingRuleChange"];
            ruleActivation?: null | components["schemas"]["PricingRuleActivation"];
            ruleRemoval?: null | components["schemas"]["PricingRuleRemoval"];
        };
        /**
         * @description What a price range or pricing rule does to the supplier cost to obtain the sale price.
         * @enum {unknown}
         */
        PriceAction: "AddAmount" | "AddPercent" | "FixedPrice";
        /** @description The values of a price range before it exists, so a whole table can be checked without creating any range. */
        PriceRangeDefinition: {
            /**
             * Format: double
             * @description Lowest cost covered, inclusive.
             */
            minCost: number;
            /**
             * Format: double
             * @description First cost not covered, exclusive, or null for no limit.
             */
            maxCost: null | number;
            /** @description Markup kind. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount in MXN or percentage added to the cost.
             */
            value: number;
        };
        /** @description One step of the base pricing table as the admin panel shows it. */
        PriceRangeDto: {
            /**
             * Format: uuid
             * @description Identifier of the range.
             */
            id: string;
            /**
             * Format: double
             * @description Lowest cost covered, inclusive.
             */
            minCost: number;
            /**
             * Format: double
             * @description First cost not covered, exclusive, or null for no limit.
             */
            maxCost: null | number;
            /** @description Markup kind. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount in MXN or percentage added to the cost.
             */
            value: number;
        };
        /**
         * @description Why a perfume asks for the owner's attention in the alerts of the panel.
         * @enum {unknown}
         */
        PricingAlertKind: "LowProfit" | "CostChange";
        /** @description Every alert of today, reviewed or not, and how many are still pending. */
        PricingAlertsDto: {
            /** @description Perfumes earning less than the minimum, or losing money. */
            lowProfit: components["schemas"]["LowProfitAlertDto"][];
            /** @description Perfumes whose cost moved more than the alert percent in the last finished update. */
            costChanges: components["schemas"]["CostChangeAlertDto"][];
            /**
             * Format: int32
             * @description How many alerts no administrator has reviewed; the same number the navigation shows.
             */
            pendingCount: number;
            /**
             * Format: double
             * @description Profit under which a perfume raises a low profit alert, so the panel can say the figure.
             */
            minProfit: number;
            /**
             * Format: int32
             * @description Change of cost, in percent, above which a perfume raises a cost change alert.
             */
            costChangeAlertPercent: number;
        };
        /** @description The whole pricing configuration as the admin panel shows it. */
        PricingConfigurationDto: {
            /** @description Store-wide settings. */
            settings: components["schemas"]["PricingSettingsDto"];
            /** @description Base price ranges, cheapest first. */
            ranges: components["schemas"]["PriceRangeDto"][];
            /** @description Brand and product exceptions, active or not. */
            rules: components["schemas"]["PricingRuleDto"][];
        };
        /** @description What a pricing change would do, before saving it. */
        PricingPreviewDto: {
            /**
             * Format: int32
             * @description Products considered: all those not discontinued.
             */
            productCount: number;
            /**
             * Format: int32
             * @description Products whose price would change.
             */
            changedCount: number;
            /** @description Those products with their current and proposed prices. */
            changes: components["schemas"]["PricingPreviewItemDto"][];
            /**
             * Format: int32
             * @description Changed products that would sell below their cost, which the panel asks to confirm before saving.
             */
            lossCount: number;
            /**
             * Format: double
             * @description Money those products would lose, as a positive amount; zero when none would.
             */
            totalLoss: number;
        };
        /** @description A product whose price, or crossed-out offer price, would change. */
        PricingPreviewItemDto: {
            /**
             * Format: uuid
             * @description Identifier of the product.
             */
            productId: string;
            /** @description Product name. */
            name: string;
            /** @description Name without the size, gender and "by brand" the supplier repeats in it, for display; Name stays the full name. */
            displayName: string;
            /**
             * Format: int32
             * @description Bottle size in milliliters, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /** @description Brand name. */
            brandName: string;
            /**
             * Format: double
             * @description Current supplier cost.
             */
            cost: number;
            /**
             * Format: double
             * @description Sale price today.
             */
            currentPrice: number;
            /**
             * Format: double
             * @description Sale price with the change.
             */
            proposedPrice: number;
            /**
             * Format: double
             * @description Crossed-out price customers see today when an offer applies, or null.
             */
            currentCompareAtPrice: null | number;
            /**
             * Format: double
             * @description Crossed-out price customers would see with the change, or null.
             */
            proposedCompareAtPrice: null | number;
            /**
             * Format: double
             * @description Profit with the change.
             */
            proposedProfit: number;
            /** @description Whether the change would leave the profit below the minimum. */
            isLowProfit: boolean;
        };
        /** @description Switching an existing rule on or off, without changing what it does. */
        PricingRuleActivation: {
            /**
             * Format: uuid
             * @description Rule to switch.
             */
            ruleId: string;
            /** @description Whether it should be active. */
            isActive: boolean;
        };
        /** @description New behavior for an existing rule; its target cannot change. */
        PricingRuleChange: {
            /**
             * Format: uuid
             * @description Rule to change.
             */
            ruleId: string;
            /** @description How the cost becomes a price. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount, percentage or fixed price.
             */
            value: number;
            /**
             * Format: date-time
             * @description Optional start.
             */
            startsAt: null | string;
            /**
             * Format: date-time
             * @description Optional end.
             */
            endsAt: null | string;
            /**
             * @description Whether customers see the rule as an offer, with the price without it crossed out.
             * @default false
             */
            showAsOffer: boolean;
        };
        /** @description Body of the request that edits a rule; the rule comes from the URL and its target cannot change. */
        PricingRuleChangeRequest: {
            /** @description How the cost becomes a price. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount, percentage or fixed price.
             */
            value: number;
            /**
             * Format: date-time
             * @description Optional start, UTC.
             */
            startsAt: null | string;
            /**
             * Format: date-time
             * @description Optional end, UTC.
             */
            endsAt: null | string;
            /**
             * @description Whether customers see the rule as an offer, with the price without it crossed out.
             * @default false
             */
            showAsOffer: boolean;
        };
        /** @description A pricing exception as the admin panel shows it. */
        PricingRuleDto: {
            /**
             * Format: uuid
             * @description Identifier of the rule.
             */
            id: string;
            /** @description Whether it targets a brand or a product. */
            scope: components["schemas"]["PricingRuleScope"];
            /**
             * Format: uuid
             * @description Targeted brand or product.
             */
            targetId: string;
            /** @description Name of the targeted brand, or name customers see of the targeted product. */
            targetName: string;
            /**
             * Format: int32
             * @description Bottle size of the targeted perfume; null for a brand or when unknown.
             */
            targetSizeMl: null | number;
            targetGender: null | components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.
             */
            targetPieceCount: null | number;
            /** @description How the cost becomes a price. */
            action: components["schemas"]["PriceAction"];
            /**
             * Format: double
             * @description Amount, percentage or fixed price.
             */
            value: number;
            /**
             * Format: date-time
             * @description Optional start.
             */
            startsAt: null | string;
            /**
             * Format: date-time
             * @description Optional end.
             */
            endsAt: null | string;
            /** @description Whether customers see the rule as an offer. */
            showAsOffer: boolean;
            /** @description Whether the administrator has it switched on. */
            isActive: boolean;
            /**
             * Format: date-time
             * @description Creation instant.
             */
            createdAt: string;
            impact?: null | components["schemas"]["PricingRuleImpactDto"];
        };
        /**
         * @description What an exception does to the profit of the perfumes it prices, calculated as if it applied now, or when it starts if it
         *     is scheduled, so the panel can warn before the store sells below cost or below the minimum profit.
         */
        PricingRuleImpactDto: {
            /** @description Whether the exception has not started yet, so the figures say what will happen when it starts. */
            isScheduled: boolean;
            /**
             * Format: int32
             * @description Perfumes whose price the exception sets; a newer exception of the same perfume takes them away.
             */
            productCount: number;
            /**
             * Format: int32
             * @description Of those, perfumes sold below their cost.
             */
            lossCount: number;
            /**
             * Format: double
             * @description Money lost across those perfumes, as a positive amount; zero when none is sold at a loss.
             */
            totalLoss: number;
            /**
             * Format: int32
             * @description Perfumes that earn something but less than the minimum profit; those at a loss are not counted again.
             */
            lowProfitCount: number;
        };
        /** @description Deleting an existing rule, as proposed in a preview before deleting it for real. */
        PricingRuleRemoval: {
            /**
             * Format: uuid
             * @description Rule to delete.
             */
            ruleId: string;
        };
        /**
         * @description What a pricing exception targets; product rules win over brand rules.
         * @enum {unknown}
         */
        PricingRuleScope: "Brand" | "Product";
        /** @description Pricing settings as the admin panel shows them. */
        PricingSettingsDto: {
            /** @description Strategy used when no rule applies. */
            activeBaseStrategy: components["schemas"]["BaseStrategy"];
            /**
             * Format: double
             * @description Global markup percentage.
             */
            basePercent: number;
            /** @description Rounding applied to calculated prices. */
            roundingMode: components["schemas"]["RoundingMode"];
            /**
             * Format: double
             * @description Low profit threshold in MXN.
             */
            minProfit: number;
            /**
             * Format: int32
             * @description Cost alert threshold.
             */
            costChangeAlertPercent: number;
        };
        /** @description Pricing settings proposed by the administrator. */
        PricingSettingsValues: {
            /** @description Strategy used when no rule applies. */
            activeBaseStrategy: components["schemas"]["BaseStrategy"];
            /**
             * Format: double
             * @description Global markup percentage.
             */
            basePercent: number;
            /** @description Rounding applied to calculated prices. */
            roundingMode: components["schemas"]["RoundingMode"];
            /**
             * Format: double
             * @description Low profit threshold in MXN.
             */
            minProfit: number;
            /**
             * Format: int32
             * @description Cost alert threshold.
             */
            costChangeAlertPercent: number;
        };
        /** @description One error inside a ProblemDetails response, so the panel can show each problem next to its field or row. */
        ProblemError: {
            code: components["schemas"]["ApiErrorCode"];
            /** @description The value that caused it, when there is one. */
            value: null | string;
            /**
             * Format: int32
             * @description Zero-based row of a submitted list the error belongs to, or null.
             */
            position: null | number;
        };
        /**
         * @description What the administrator does to every product of a batch at once.
         * @enum {unknown}
         */
        ProductBatchAction: "Hide" | "Show" | "Feature" | "Unfeature";
        /** @description Products the administrator selected and what to do to all of them. */
        ProductBatchRequest: {
            /** @description Selected products; repeated identifiers count once. */
            productIds: string[];
            /** @description What to do to them. */
            action: components["schemas"]["ProductBatchAction"];
        };
        /** @description What a batch changed, so the panel can tell the administrator. */
        ProductBatchResultDto: {
            /**
             * Format: int32
             * @description Products that changed, such as visible ones that are now hidden.
             */
            changedCount: number;
            /**
             * Format: int32
             * @description Products that were already as asked, such as ones that were already hidden.
             */
            unchangedCount: number;
        };
        /**
         * @description Cosmetic adjustment applied to the calculated price so it looks like a retail price.
         * @enum {unknown}
         */
        RoundingMode: "None" | "UpToNearestTen" | "EndsInNine";
        /** @description An exception that has not started yet and will sell perfumes below their cost when it does. */
        ScheduledLossExceptionDto: {
            /**
             * Format: uuid
             * @description Identifier of the exception.
             */
            ruleId: string;
            /** @description Whether it covers a brand or one perfume. */
            scope: components["schemas"]["PricingRuleScope"];
            /** @description Name of the brand, or name customers see of the perfume. */
            targetName: string;
            /**
             * Format: int32
             * @description Bottle size of the targeted perfume; null for a brand or when unknown.
             */
            targetSizeMl: null | number;
            targetGender: null | components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.
             */
            targetPieceCount: null | number;
            /**
             * Format: date-time
             * @description Instant it starts.
             */
            startsAt: string;
            /**
             * Format: int32
             * @description Perfumes it will sell below their cost, priced with today's cost.
             */
            lossProductCount: number;
        };
        /** @description Public data of the store. The message template stays out on purpose. */
        StoreInfoDto: {
            /** @description Store name. */
            storeName: string;
            /** @description Whether customers can buy through WhatsApp. */
            hasWhatsApp: boolean;
            /** @description Link to a chat with the store without a product message, for the footer; null when there is no number. */
            whatsAppUrl: null | string;
            /** @description Digits of the WhatsApp number with country code, already public inside WhatsAppUrl, so the footer can show it; null when there is no number. */
            whatsAppNumber: null | string;
            /** @description Instagram profile link for the footer; null when not configured. */
            instagramUrl: null | string;
            /** @description Facebook page link for the footer; null when not configured. */
            facebookUrl: null | string;
            /** @description When the store answers messages; null when not stated. */
            businessHours: null | string;
        };
        /** @description Store settings as the admin panel shows them, including the template the public endpoint must not expose. */
        StoreSettingsDto: {
            /** @description Store name. */
            storeName: string;
            /** @description Digits only, or empty when not configured. */
            whatsAppNumber: string;
            /** @description Message with the current placeholders, even when the saved one still has the English ones. */
            whatsAppMessageTemplate: string;
            /** @description Instagram profile link, or null when not configured. */
            instagramUrl: null | string;
            /** @description Facebook page link, or null when not configured. */
            facebookUrl: null | string;
            /** @description When the store answers messages, or null when not stated. */
            businessHours: null | string;
        };
        /** @description Store settings proposed by the administrator. */
        StoreSettingsValues: {
            /** @description Store name. */
            storeName: string;
            /** @description Number as typed, or empty to hide the buy button. */
            whatsAppNumber: string;
            /** @description Message with placeholders. */
            whatsAppMessageTemplate: string;
            /** @description Instagram profile link, or empty or null to hide it from the footer. */
            instagramUrl?: null | string;
            /** @description Facebook page link, or empty or null to hide it from the footer. */
            facebookUrl?: null | string;
            /** @description When the store answers messages, or empty or null to hide it from the footer. */
            businessHours?: null | string;
        };
        /**
         * @description What went wrong in one error of a sync, so the admin panel can explain it in the administrator's language
         *     instead of showing the technical message.
         * @enum {unknown}
         */
        SyncErrorKind: "Unknown" | "SitemapUnreadable" | "CatalogEmpty" | "ProductPageUnavailable" | "ProductPageUnreadable" | "ProductRejected" | "Interrupted" | "Cancelled" | "Unexpected";
        /** @description The catalog perfume a failed supplier page belongs to, so the panel can name it and lead to it. */
        SyncErrorProductDto: {
            /**
             * Format: uuid
             * @description Identifier of the perfume.
             */
            id: string;
            /** @description Name of the perfume as the supplier writes it, the one the admin product search finds. */
            name: string;
            /** @description Name customers see. */
            displayName: string;
            /**
             * Format: int32
             * @description Bottle size, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /** @description Brand of the perfume. */
            brandName: string;
        };
        /** @enum {unknown} */
        SyncFailureReason: "Unknown" | "SitemapUnreadable" | "CatalogEmpty" | "TooManyFailedPages" | "Interrupted" | "Cancelled" | "Unexpected" | null;
        /** @description One sync with the reason of every failure, for the admin detail page. */
        SyncRunDetailDto: {
            /** @description Outcome and counts. */
            run: components["schemas"]["SyncRunDto"];
            /** @description Failed pages and steps, in the order they happened. */
            errors: components["schemas"]["SyncRunErrorDto"][];
        };
        /** @description One sync in the admin history list. */
        SyncRunDto: {
            /**
             * Format: uuid
             * @description Identifier of the run.
             */
            id: string;
            /**
             * Format: date-time
             * @description UTC start.
             */
            startedAt: string;
            /**
             * Format: date-time
             * @description UTC end, or null while it is running.
             */
            finishedAt: null | string;
            /** @description Whether it was scheduled or started by hand. */
            trigger: components["schemas"]["SyncTrigger"];
            /** @description Running, succeeded or failed. */
            status: components["schemas"]["SyncStatus"];
            /**
             * Format: int32
             * @description Products imported for the first time.
             */
            createdCount: number;
            /**
             * Format: int32
             * @description Products whose supplier price changed.
             */
            priceChangedCount: number;
            /**
             * Format: int32
             * @description Products marked as discontinued.
             */
            discontinuedCount: number;
            /**
             * Format: int32
             * @description Discontinued products that came back.
             */
            reactivatedCount: number;
            /**
             * Format: int32
             * @description Pages or steps that failed.
             */
            errorCount: number;
            /** @description Step the run reached, or the one it ended in. */
            stage: components["schemas"]["SyncStage"];
            /**
             * Format: int32
             * @description Product pages the supplier listed, or null if the sitemap was never read.
             */
            totalProductCount: null | number;
            /**
             * Format: int32
             * @description Product pages handled, read or failed.
             */
            processedProductCount: number;
            failureReason: null | components["schemas"]["SyncFailureReason"];
        };
        /**
         * @description A failure of a sync as the admin panel shows it. The panel explains it from Kind in the administrator's
         *     language; the message is technical and only for the developer.
         */
        SyncRunErrorDto: {
            /** @description What went wrong. */
            kind: components["schemas"]["SyncErrorKind"];
            /** @description Supplier page, or "sitemap" or "sync" for problems of the whole run. */
            url: string;
            /** @description Why it failed, in technical terms. */
            message: string;
            product: null | components["schemas"]["SyncErrorProductDto"];
        };
        /** @description One page of the sync history. */
        SyncRunPageDto: {
            /** @description Runs of this page, most recent first. */
            items: components["schemas"]["SyncRunDto"][];
            /**
             * Format: int32
             * @description Runs in the whole history.
             */
            totalCount: number;
            /**
             * Format: int32
             * @description Number of this page, starting at 1.
             */
            page: number;
            /**
             * Format: int32
             * @description Runs per page.
             */
            pageSize: number;
            /**
             * Format: int32
             * @description Pages in the whole history; zero when there are no runs.
             */
            totalPages: number;
        };
        /** @description Whether the catalog updates by itself every day and when it will next do so, for the panel to warn when it does not. */
        SyncScheduleDto: {
            /** @description Whether the daily sync really runs: switched on in the settings and allowed in this environment. */
            isDailySyncOn: boolean;
            /**
             * Format: time
             * @description Local time of the daily sync, always in Mexico City time.
             */
            dailySyncTime: string;
            /**
             * Format: date-time
             * @description UTC instant of the next daily sync, or null when the daily sync is off.
             */
            nextRunAt: null | string;
            /**
             * Format: date-time
             * @description UTC end of the last sync that finished, or null when none has. Failed, interrupted and cancelled syncs do not count: they change nothing, so the costs are as old as the last one that finished.
             */
            lastSucceededAt: null | string;
        };
        /** @description Sync settings as the admin panel shows them. */
        SyncSettingsDto: {
            /** @description Whether the daily sync is scheduled. */
            isDailySyncEnabled: boolean;
            /**
             * Format: time
             * @description Local time of the daily sync, always in Mexico City time.
             */
            dailySyncTime: string;
            /**
             * Format: int32
             * @description Failure percentage that cancels a sync.
             */
            failureThresholdPercent: number;
            /**
             * Format: int32
             * @description Pause between supplier requests in milliseconds.
             */
            delayBetweenRequestsMs: number;
            /**
             * Format: int32
             * @description Timeout per supplier page in seconds.
             */
            requestTimeoutSeconds: number;
        };
        /** @description Sync settings proposed by the administrator. */
        SyncSettingsValues: {
            /** @description Whether the daily sync is scheduled. */
            isDailySyncEnabled: boolean;
            /**
             * Format: time
             * @description Local time of the daily sync in Mexico City, in whole minutes.
             */
            dailySyncTime: string;
            /**
             * Format: int32
             * @description Failure percentage that cancels a sync.
             */
            failureThresholdPercent: number;
            /**
             * Format: int32
             * @description Pause between supplier requests in milliseconds.
             */
            delayBetweenRequestsMs: number;
            /**
             * Format: int32
             * @description Timeout per supplier page in seconds.
             */
            requestTimeoutSeconds: number;
        };
        /**
         * @description Step a sync is in, in the order they happen; a run never goes back to an earlier stage.
         * @enum {unknown}
         */
        SyncStage: "ReadingSitemap" | "DownloadingProducts" | "ApplyingChanges";
        /**
         * @description Outcome of a catalog sync.
         * @enum {unknown}
         */
        SyncStatus: "Running" | "Succeeded" | "Failed";
        /**
         * @description What started a catalog sync.
         * @enum {unknown}
         */
        SyncTrigger: "Scheduled" | "Manual";
        /** @description A pricing alert nobody has reviewed yet, short as the summary lists it. */
        UnreviewedAlertDto: {
            /**
             * Format: uuid
             * @description Identifier of the perfume.
             */
            productId: string;
            /** @description Low profit or cost change. */
            kind: components["schemas"]["PricingAlertKind"];
            /** @description Name as the supplier wrote it, to search it in the product list. */
            name: string;
            /** @description Name customers see. */
            displayName: string;
            /**
             * Format: int32
             * @description Bottle size, or null when unknown.
             */
            sizeMl: null | number;
            /** @description Audience of the perfume. */
            gender: components["schemas"]["Gender"];
            /**
             * Format: int32
             * @description Number of pieces when it is a gift set, or null when it is a single bottle.
             */
            pieceCount: null | number;
            /**
             * Format: double
             * @description Profit of the current price.
             */
            profit: number;
            /**
             * Format: double
             * @description Signed change of the cost, only for a cost change.
             */
            changePercent: null | number;
            /** @description What sets the price, so the summary links to the exception or to the product list. */
            appliedRuleType: components["schemas"]["AppliedRuleType"];
            /**
             * Format: uuid
             * @description Exception that sets the price, or null under the general profit.
             */
            appliedRuleId: null | string;
        };
        /**
         * @description Alerts nobody has reviewed: the same count as the alert list and the navigation, and a few examples that leave out
         *     the perfumes the summary already shows as losses.
         */
        UnreviewedAlertsDto: {
            /**
             * Format: int32
             * @description Every pending alert.
             */
            count: number;
            /** @description The first ones not shown among the losses. */
            examples: components["schemas"]["UnreviewedAlertDto"][];
            /**
             * Format: int32
             * @description Pending alerts the summary shows nowhere, neither as examples nor among the losses listed above: the "y N más".
             */
            remainingCount: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
