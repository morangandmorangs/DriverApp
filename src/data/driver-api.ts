import { advanceDeliveryMutation, rejectDeliveryMutation, setOnlineMutation } from '@/api/driver';
import { errorMessage } from '@/api/errors';
import { runMutation } from '@/api/mutate';

import type { Delivery, DeliveryStage } from './types';

/**
 * Driver actions: each one is a TanStack Query mutation against localMart-BE (see api/driver.ts).
 * Components never call the API directly. The server is the authority on every move (it checks that
 * you are online, that you hold only one delivery, and that nobody else got there first), so these
 * throw its message for the screen to show.
 */

/** The only moves a driver can make. Earlier stages belong to the merchant. */
export const driverTransitions: Partial<Record<DeliveryStage, DeliveryStage>> = {
  offered: 'accepted',
  available: 'accepted',
  accepted: 'picked_up',
  picked_up: 'delivered',
};

/** A driver carries one delivery at a time. */
export const isActive = (d: Delivery) => d.stage === 'accepted' || d.stage === 'picked_up';

async function run<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

export const advanceDelivery = (id: string) => run(runMutation(advanceDeliveryMutation, id));

/**
 * Turns a delivery down: an offer made to you, one open to everyone, or one you accepted but haven't
 * collected. It goes to the next nearest driver and never comes back to you. Not possible once picked up.
 */
export const rejectDelivery = (id: string) => run(runMutation(rejectDeliveryMutation, id));

export async function setOnline(online: boolean) {
  await run(runMutation(setOnlineMutation, online));
}
