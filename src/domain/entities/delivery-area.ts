/**
 * Supported delivery areas, in the order shown to customers.
 * The stable IDs are used in the order data and map to localized labels.
 */
export const DELIVERY_AREA_IDS = [
  'latakia',
  'baniyas',
  'tartus',
  'rural-damascus',
  'hama',
  'aleppo',
  'homs',
  'quneitra',
  'daraa',
  'idlib',
] as const;

export type DeliveryAreaId = (typeof DELIVERY_AREA_IDS)[number];

export function isDeliveryAreaId(value: string): value is DeliveryAreaId {
  return (DELIVERY_AREA_IDS as readonly string[]).includes(value);
}
