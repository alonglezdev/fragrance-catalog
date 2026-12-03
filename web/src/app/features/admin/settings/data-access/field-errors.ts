import { ErrorMessage } from '../../../../core/errors/error-messages';

/** Error codes of the API that belong to each field of a form. */
export type FieldCodes<TField extends string> = Readonly<Record<TField, readonly string[]>>;

/** First message of the errors that belong to a field, or null. */
export function fieldError<TField extends string>(
  errors: readonly ErrorMessage[],
  codes: FieldCodes<TField>,
  field: TField,
): string | null {
  return (
    errors.find((error) => error.code !== null && codes[field].includes(error.code))?.message ??
    null
  );
}

/** Errors that belong to no field, for the top of the form. */
export function formLevelErrors<TField extends string>(
  errors: readonly ErrorMessage[],
  codes: FieldCodes<TField>,
): ErrorMessage[] {
  const fieldCodes = new Set(Object.values<readonly string[]>(codes).flat());
  return errors.filter((error) => error.code === null || !fieldCodes.has(error.code));
}
