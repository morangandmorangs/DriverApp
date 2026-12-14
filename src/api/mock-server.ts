import { mockDeliveries, mockIncoming } from '@/data/mock-deliveries';
import type { DeliveryDto } from '@/data/mappers';
import type { Profile } from '@/store/slices/auth-slice';

import { ApiError } from './errors';

/**
 * Stands in for localMart-BE's driver API when `appConfig.useMockData` is on. It keeps its state in
 * memory (a reload starts over) and enforces the same rules as the server: you must be online, you hold
 * one delivery at a time, and you can't go offline mid-delivery. Refusals are ApiErrors with a message,
 * so the screens show them exactly as they would the server's.
 */

const LATENCY_MS = 300;
const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

const refuse = (message: string) => new ApiError(409, message);

let profile: Profile = { name: 'Rahul Das', email: 'driver@demo.localmart', profileStatus: 'approved', canOperate: true };
let online = true;
let deliveries: DeliveryDto[] = mockDeliveries;
let incoming = mockIncoming;

const isActive = (d: DeliveryDto) => d.stage === 'accepted' || d.stage === 'picked_up';

/** Tops the waiting list up to two while there are sample orders left. */
function markReady() {
  if (!online || incoming.length === 0) return;
  if (deliveries.filter((d) => d.stage === 'available').length >= 2) return;
  const [next, ...rest] = incoming;
  incoming = rest;
  deliveries = [{ ...next, stage: 'available', readyAt: new Date().toISOString() }, ...deliveries];
}

export async function signIn(email: string, name?: string): Promise<Profile & { token: string }> {
  await wait();
  profile = { ...profile, ...(email ? { email } : {}), ...(name ? { name } : {}) };
  return { ...profile, token: 'mock-token' };
}

export async function getProfile(): Promise<Profile> {
  await wait();
  return profile;
}

export async function getDeliveries(): Promise<{ online: boolean; deliveries: DeliveryDto[] }> {
  await wait();
  markReady();
  return { online, deliveries };
}

export async function advance(id: string): Promise<void> {
  await wait();
  const delivery = deliveries.find((d) => d.id === id);
  if (!delivery) throw new ApiError(404, 'This delivery no longer exists.');
  if (!online) throw refuse('Go online to take deliveries.');

  let next: Partial<DeliveryDto>;
  if (delivery.stage === 'available') {
    if (deliveries.some(isActive)) throw refuse('Finish your current delivery first.');
    next = { stage: 'accepted' };
  } else if (delivery.stage === 'accepted') {
    next = { stage: 'picked_up' };
  } else if (delivery.stage === 'picked_up') {
    next = { stage: 'delivered', deliveredAt: new Date().toISOString() };
  } else {
    throw refuse('This delivery is already done.');
  }
  deliveries = deliveries.map((d) => (d.id === id ? { ...d, ...next } : d));
}

export async function reject(id: string): Promise<void> {
  await wait();
  const delivery = deliveries.find((d) => d.id === id);
  if (!delivery) throw new ApiError(404, 'This delivery no longer exists.');
  if (delivery.stage !== 'available' && delivery.stage !== 'offered' && delivery.stage !== 'accepted') {
    throw refuse("This delivery can't be turned down.");
  }
  // Gone for this driver; the server would offer it to the next one.
  deliveries = deliveries.filter((d) => d.id !== id);
}

export async function setOnline(next: boolean): Promise<{ online: boolean }> {
  await wait();
  if (!next && deliveries.some(isActive)) throw refuse('Finish your current delivery before going offline.');
  online = next;
  return { online };
}

export async function uploadDocument(): Promise<{ url: string }> {
  await wait();
  return { url: 'https://example.com/mock-document.jpg' };
}

/** Mock mode approves at once, so the app opens straight after the documents step. */
export async function submitDocuments(): Promise<Profile> {
  await wait();
  profile = { ...profile, profileStatus: 'approved', canOperate: true };
  return profile;
}
