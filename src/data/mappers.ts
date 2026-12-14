import type { Delivery, DeliveryStage, Trip } from './types';

/** Wire shape from localMart-BE. Money is in rupees there; the app works in paise. */
export type DeliveryDto = {
  id: string;
  number: number;
  stage: DeliveryStage;
  shopName: string;
  shopArea: string;
  customerName: string;
  address: string;
  items: string[];
  payout: number;
  readyAt?: string;
  deliveredAt?: string;
  offerExpiresAt?: string;
  pickup?: { lat: number; lng: number };
  shopPhotoUrl?: string;
  dropoff?: { lat: number; lng: number };
  trip?: Trip;
  navigation?: { toShop?: string; toCustomer?: string };
};

export const toMinor = (rupees: number) => Math.round(rupees * 100);

export const toDelivery = (d: DeliveryDto): Delivery => ({
  id: d.id,
  number: `#${d.number}`,
  stage: d.stage,
  shopName: d.shopName,
  shopArea: d.shopArea,
  customerName: d.customerName,
  address: d.address,
  items: d.items,
  payoutMinor: toMinor(d.payout),
  readyAt: d.readyAt,
  deliveredAt: d.deliveredAt,
  offerExpiresAt: d.offerExpiresAt,
  distanceKm: d.trip ? Math.round(((d.trip.toShop?.km ?? 0) + d.trip.toCustomer.km) * 10) / 10 : undefined,
  shopPhotoUrl: d.shopPhotoUrl,
  trip: d.trip,
  navigation: d.navigation,
});
