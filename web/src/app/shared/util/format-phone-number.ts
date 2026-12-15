const mexicoCountryCode = '52';
const mexicoMobilePrefix = '1';
const nationalNumberLength = 10;
const areaCodeLength = 2;
const middleGroupLength = 4;

const nationalDigitsOf = (digits: string): string | null => {
  if (digits.length === nationalNumberLength) {
    return digits;
  }
  if (!digits.startsWith(mexicoCountryCode)) {
    return null;
  }
  const withoutCountryCode = digits.slice(mexicoCountryCode.length);
  const withoutMobilePrefix =
    withoutCountryCode.length === nationalNumberLength + mexicoMobilePrefix.length &&
    withoutCountryCode.startsWith(mexicoMobilePrefix)
      ? withoutCountryCode.slice(mexicoMobilePrefix.length)
      : withoutCountryCode;
  return withoutMobilePrefix.length === nationalNumberLength ? withoutMobilePrefix : null;
};

/**
 * Shows a phone number the way people in Mexico write it, "33 1234 5678": the store keeps it with the country code, as
 * WhatsApp needs it, but customers here read and dial the ten national digits. A number from another country keeps its
 * country code, as "+15551234567", since leaving it out would make it impossible to dial.
 */
export function formatPhoneNumber(digits: string): string {
  const nationalDigits = nationalDigitsOf(digits);
  if (nationalDigits === null) {
    return `+${digits}`;
  }
  const lineStart = areaCodeLength + middleGroupLength;
  return [
    nationalDigits.slice(0, areaCodeLength),
    nationalDigits.slice(areaCodeLength, lineStart),
    nationalDigits.slice(lineStart),
  ].join(' ');
}
