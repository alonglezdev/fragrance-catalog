import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { ApiError } from './api-error';

/** Every error code the API can answer with today, taken from the error enums and constants of the backend. */
export const apiErrorCodes = [
  'NoRanges',
  'RangesDoNotStartAtZero',
  'RangesHaveGap',
  'RangesOverlap',
  'OpenRangeNotLast',
  'LastRangeNotOpen',
  'NegativeMinCost',
  'MaxCostNotAboveMinCost',
  'FixedPriceNotAllowedInRange',
  'UnknownPriceAction',
  'NegativeAmount',
  'PercentOutOfRange',
  'UnknownRuleScope',
  'RuleTargetRequired',
  'FixedPriceNotAboveZero',
  'EndsNotAfterStart',
  'UnknownBaseStrategy',
  'BasePercentOutOfRange',
  'UnknownRoundingMode',
  'NegativeMinProfit',
  'CostChangeAlertPercentOutOfRange',
  'StoreNameRequired',
  'StoreNameTooLong',
  'InvalidWhatsAppNumber',
  'MessageTemplateRequired',
  'MessageTemplateTooLong',
  'UnknownPlaceholder',
  'DailySyncTimeNotWholeMinute',
  'UnknownTimeZone',
  'FailureThresholdPercentOutOfRange',
  'DelayBetweenRequestsOutOfRange',
  'RequestTimeoutOutOfRange',
  'InvalidPage',
  'InvalidPageSize',
  'InvalidPriceRange',
  'InvalidBrandSlug',
  'UnknownGender',
  'UnknownSort',
  'ProductNotFound',
  'PricingRuleNotFound',
  'BrandNotFound',
  'DuplicateActiveRule',
  'SyncAlreadyRunning',
  'SyncRunNotFound',
  'InvalidCredentials',
  'TooManyLoginAttempts',
] as const;

/** An error code known to the panel. */
export type ApiErrorCode = (typeof apiErrorCodes)[number];

type MessageTemplate = string | ((value: string) => string);

const messagesByCode: Readonly<Record<ApiErrorCode, MessageTemplate>> = {
  NoRanges: 'Agrega al menos un rango.',
  RangesDoNotStartAtZero: 'El primer rango debe empezar en $0.',
  RangesHaveGap:
    'Hay un hueco entre dos rangos: cada rango debe empezar donde termina el anterior.',
  RangesOverlap: 'Hay rangos que se enciman: cada rango debe empezar donde termina el anterior.',
  OpenRangeNotLast: 'Solo el último rango puede quedar sin costo máximo.',
  LastRangeNotOpen: 'El último rango debe quedar sin costo máximo, para cubrir cualquier costo.',
  NegativeMinCost: 'El costo mínimo no puede ser negativo.',
  MaxCostNotAboveMinCost: 'El costo máximo debe ser mayor que el mínimo.',
  FixedPriceNotAllowedInRange: 'Los rangos no aceptan precio fijo: usa un monto o un porcentaje.',
  UnknownPriceAction: 'Elige si se suma un monto, un porcentaje o un precio fijo.',
  NegativeAmount: 'El monto no puede ser negativo.',
  PercentOutOfRange: 'El porcentaje debe estar entre 0 y 500.',
  UnknownRuleScope: 'Elige si la regla es para una marca o para un perfume.',
  RuleTargetRequired: 'Elige la marca o el perfume de la regla.',
  FixedPriceNotAboveZero: 'El precio fijo debe ser mayor que $0.',
  EndsNotAfterStart: 'La fecha de fin debe ser posterior a la de inicio.',
  UnknownBaseStrategy: 'Elige si el precio base sale de los rangos o de un porcentaje.',
  BasePercentOutOfRange: 'El porcentaje general debe estar entre 0 y 500.',
  UnknownRoundingMode: 'Elige un tipo de redondeo.',
  NegativeMinProfit: 'La ganancia mínima no puede ser negativa.',
  CostChangeAlertPercentOutOfRange: 'El porcentaje de cambio de costo debe estar entre 1 y 100.',
  StoreNameRequired: 'Escribe el nombre de la tienda.',
  StoreNameTooLong: 'El nombre de la tienda puede tener hasta 80 caracteres.',
  InvalidWhatsAppNumber:
    'El número de WhatsApp debe tener entre 10 y 15 dígitos, con la lada del país (por ejemplo 523312345678).',
  MessageTemplateRequired: 'Escribe el mensaje de WhatsApp.',
  MessageTemplateTooLong: 'El mensaje de WhatsApp puede tener hasta 500 caracteres.',
  UnknownPlaceholder: (placeholder) =>
    `El marcador ${placeholder} no existe. Usa {product}, {brand}, {size} o {price}.`,
  DailySyncTimeNotWholeMinute: 'La hora debe ser en minutos exactos, sin segundos.',
  UnknownTimeZone: 'Esa zona horaria no existe. Usa un nombre como America/Mexico_City.',
  FailureThresholdPercentOutOfRange: 'El porcentaje de fallas debe estar entre 1 y 100.',
  DelayBetweenRequestsOutOfRange: 'La pausa entre peticiones debe estar entre 250 y 10,000 ms.',
  RequestTimeoutOutOfRange: 'El tiempo de espera debe estar entre 5 y 120 segundos.',
  InvalidPage: 'Esa página no existe.',
  InvalidPageSize: 'El tamaño de página no es válido.',
  InvalidPriceRange: 'El precio mínimo debe ser menor que el máximo.',
  InvalidBrandSlug: 'Esa marca no existe.',
  UnknownGender: 'Ese filtro de género no existe.',
  UnknownSort: 'Ese orden no existe.',
  ProductNotFound: 'No encontramos ese perfume.',
  PricingRuleNotFound: 'Esa regla ya no existe. Recarga la página.',
  BrandNotFound: 'No encontramos esa marca.',
  DuplicateActiveRule: 'Ya hay una regla activa para esa marca o perfume. Desactívala o edítala.',
  SyncAlreadyRunning: 'Ya hay una actualización en curso. Espera a que termine.',
  SyncRunNotFound: 'No encontramos esa actualización.',
  InvalidCredentials: 'El correo o la contraseña no son correctos.',
  TooManyLoginAttempts: 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.',
};

const genericMessage = 'Algo salió mal. Inténtalo de nuevo.';

/** Messages of the checks the panel makes before calling the API, kept next to the API messages so all texts live here. */
export const formMessages = {
  requiredValue: 'Escribe un valor.',
  requiredMinCost: 'Escribe el costo mínimo.',
  requiredMaxCost: 'Escribe el costo máximo o deja vacío solo el último rango.',
  previewRequired: 'Revisa la vista previa antes de guardar.',
  invalidDate: 'Esa fecha no es válida.',
} as const;
const connectionMessage =
  'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.';

const messagesByStatus: Readonly<Partial<Record<number, string>>> = {
  [HttpStatusCode.BadRequest]: 'Revisa los datos e inténtalo de nuevo.',
  [HttpStatusCode.Unauthorized]: 'Tu sesión terminó. Vuelve a entrar.',
  [HttpStatusCode.Forbidden]: 'No tienes permiso para hacer esto.',
  [HttpStatusCode.NotFound]: 'No encontramos lo que buscas.',
  [HttpStatusCode.Conflict]: 'Alguien más cambió esto. Recarga la página.',
  [HttpStatusCode.TooManyRequests]: 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.',
};

/** A problem ready to show, with the row of the submitted list it belongs to, if any. */
export interface ErrorMessage {
  /** Code of the problem, or null when the response carried none. */
  readonly code: string | null;
  /** Text in Spanish for the administrator or the customer. */
  readonly message: string;
  /** Zero-based row of the submitted list, or null for the whole form. */
  readonly position: number | null;
}

const isKnownCode = (code: string): code is ApiErrorCode => Object.hasOwn(messagesByCode, code);

/** Spanish text for one error code; unknown codes get the generic message. */
export function messageForCode(code: string, value: string | null = null): string {
  if (!isKnownCode(code)) {
    return genericMessage;
  }
  const template = messagesByCode[code];
  return typeof template === 'function' ? template(value ?? '') : template;
}

/** Spanish text for a response that carried no error codes, chosen by its HTTP status. */
export function messageForStatus(status: number): string {
  if (status === 0) {
    return connectionMessage;
  }
  return messagesByStatus[status] ?? genericMessage;
}

const messagesOfApiError = (error: ApiError): ErrorMessage[] => {
  if (error.errors.length === 0) {
    return [{ code: null, message: messageForStatus(error.status), position: null }];
  }
  return error.errors.map((detail) => ({
    code: detail.code,
    message: messageForCode(detail.code, detail.value),
    position: detail.position,
  }));
};

/** Turns any failure of an API call into messages ready to show, keeping the row each one belongs to. */
export function errorMessagesOf(error: unknown): ErrorMessage[] {
  if (error instanceof ApiError) {
    return messagesOfApiError(error);
  }
  if (error instanceof HttpErrorResponse) {
    return [{ code: null, message: messageForStatus(error.status), position: null }];
  }
  return [{ code: null, message: genericMessage, position: null }];
}

/** The first message to show for a failed call, for places that show a single line instead of a list. */
export function firstErrorMessage(error: unknown): string {
  return errorMessagesOf(error)[0]?.message ?? genericMessage;
}
