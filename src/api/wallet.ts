import { queryOptions } from '@tanstack/react-query';

import { apiRequest, type Envelope } from './client';

/** One earning: money from a delivered order, held for a while before it can be paid to the bank. */
export type WalletEntry = {
  id: string;
  orderId: string;
  orderNumber: number;
  /** Paise. */
  amountMinor: number;
  status: 'held' | 'available' | 'paid' | 'reversed';
  releaseAt: string;
  paidAt?: string;
  payoutRef?: string;
  createdAt: string;
};

export type Wallet = {
  /** Paise delivered but not yet released. */
  heldMinor: number;
  /** Paise released and waiting for the bank transfer. */
  availableMinor: number;
  /** Paise already paid to the bank. */
  paidMinor: number;
  holdHours: number;
  nextReleaseAt?: string;
  entries: WalletEntry[];
};

type WalletEntryDto = Omit<WalletEntry, 'amountMinor'> & { amount: number };
type WalletDto = {
  held: number;
  available: number;
  paid: number;
  holdHours: number;
  nextReleaseAt?: string;
  entries: WalletEntryDto[];
};

const minor = (rupees: number) => Math.round(rupees * 100);

export const walletQuery = queryOptions({
  queryKey: ['wallet'] as const,
  // Always stale: opening the screen re-reads it.
  staleTime: 0,
  queryFn: async ({ signal }): Promise<Wallet> => {
    const { data } = await apiRequest<Envelope<WalletDto>>('/drivers/me/wallet', { signal });
    return {
      heldMinor: minor(data.held),
      availableMinor: minor(data.available),
      paidMinor: minor(data.paid),
      holdHours: data.holdHours,
      nextReleaseAt: data.nextReleaseAt,
      entries: data.entries.map(({ amount, ...rest }) => ({ ...rest, amountMinor: minor(amount) })),
    };
  },
});
