/** Limits the API accepts for the sync settings, shown next to each field. */
export const syncSettingLimits = {
  failureThresholdPercent: { min: 1, max: 100 },
  delayBetweenRequestsMs: { min: 250, max: 10_000 },
  requestTimeoutSeconds: { min: 5, max: 120 },
} as const;

/** Limits the API accepts for the store settings. */
export const storeSettingLimits = {
  storeNameMaxLength: 80,
  messageTemplateMaxLength: 500,
  businessHoursMaxLength: 80,
} as const;

/** Placeholders the WhatsApp message accepts, with what each one becomes. */
export const messagePlaceholders = [
  { placeholder: '{product}', meaning: 'Marca y nombre del perfume' },
  { placeholder: '{brand}', meaning: 'Marca' },
  { placeholder: '{size}', meaning: 'Tamaño, o nada si no lo tiene' },
  { placeholder: '{price}', meaning: 'Precio de venta' },
] as const;

/** Perfume used to show how the WhatsApp message will look. */
export const examplePerfume = {
  product: 'Rasasi Hawas Private Dulce Extrait de Parfum 100ml Unisex',
  brand: 'Rasasi',
  size: '100ml',
  price: 1390,
} as const;
