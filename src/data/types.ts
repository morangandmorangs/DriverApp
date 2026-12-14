/**
 * Delivery stages as the driver sees them. They map onto the order statuses the merchant app
 * uses: offered = ready and offered to this driver alone (they have until `offerExpiresAt` to accept
 * or reject), available = ready and open to every online driver, accepted = ready + assigned, picked_up = out_for_delivery.
 */
export type DeliveryStage = 'offered' | 'available' | 'accepted' | 'picked_up' | 'delivered';

/** One stretch of a trip: estimated road kilometres and minutes. */
export type TripLeg = { km: number; minutes: number };

export type Trip = {
  /** From you to the shop; only when the app sent your position and the order isn't collected yet. */
  toShop?: TripLeg;
  /** On to the customer's door. */
  toCustomer: TripLeg;
  /** Minutes until the customer has the order, counting waits at the shop and at the door. */
  etaMinutes: number;
};

export type Delivery = {
  id: string;
  /** Order number shown to the merchant and customer. */
  number: string;
  stage: DeliveryStage;
  shopName: string;
  shopArea: string;
  customerName: string;
  address: string;
  /** Items to hand over, as "qty × name". */
  items: string[];
  note?: string;
  /** What the driver earns for this drop, in minor units (paise). */
  payoutMinor: number;
  /** The trip's estimated road distance: to the shop (when the backend had your position) and on to the door. */
  distanceKm?: number;
  /** The shop front, from the merchant's photo, so you can recognise the shop. */
  shopPhotoUrl?: string;
  /** What is left of the trip, estimated by the backend; absent while the shop or the door has no position. */
  trip?: Trip;
  /** Google Maps turn-by-turn links. The door's link comes only once the delivery is yours. */
  navigation?: { toShop?: string; toCustomer?: string };
  readyAt?: string;
  deliveredAt?: string;
  /** For an `offered` delivery: when the offer lapses and goes to the next driver (ISO time). */
  offerExpiresAt?: string;
};

export type DriverState = {
  /** False until the first fetch finishes. */
  loaded: boolean;
  /** The last sync failure, cleared by the next success. */
  error: string | null;
  online: boolean;
  deliveries: Delivery[];
};
