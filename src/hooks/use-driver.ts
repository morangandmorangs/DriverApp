import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { deliveriesQuery } from '@/api/driver';
import { errorMessage } from '@/api/errors';
import { isActive } from '@/data/driver-api';
import type { DriverState } from '@/data/types';
import { useAppSelector } from '@/store/hooks';
import { selectNoticeError } from '@/store/slices/notice-slice';

/**
 * The cached deliveries plus the banner error. A failed sync keeps the last good data and sets `error`.
 * `enabled: false` makes this a read of the cache: it never fetches (only `useDriverSync` does), so a
 * screen outside the signed-in tabs cannot trigger a request.
 */
export function useDriver(): DriverState {
  const query = useQuery({ ...deliveriesQuery, enabled: false });
  const notice = useAppSelector(selectNoticeError);
  return useMemo(() => {
    const failed = query.isError;
    return {
      online: query.data?.online ?? false,
      deliveries: query.data?.deliveries ?? [],
      loaded: query.data !== undefined || failed,
      error: notice ?? (failed ? errorMessage(query.error) : null),
    };
  }, [query.data, query.isError, query.error, notice]);
}

/** How often the open app re-reads deliveries, so a newly ready order shows up without a manual refresh. */
const POLL_MS = 15_000;
/** While online, a delivery offer lasts only about half a minute, so look often. Push is the faster path when it works. */
const ONLINE_POLL_MS = 5_000;

/** Keeps deliveries in sync while the app is open: now, on an interval, and whenever it returns to the foreground. */
export function useDriverSync() {
  useQuery({ ...deliveriesQuery, refetchInterval: (query) => (query.state.data?.online ? ONLINE_POLL_MS : POLL_MS) });
}

const isToday = (iso?: string) => iso != null && new Date(iso).toDateString() === new Date().toDateString();

export function useDashboard() {
  const { online, deliveries } = useDriver();
  const done = deliveries.filter((d) => d.stage === 'delivered');
  const doneToday = done.filter((d) => isToday(d.deliveredAt));
  return {
    online,
    active: deliveries.find(isActive),
    /** A delivery offered to this driver alone, waiting for their answer. */
    offer: deliveries.find((d) => d.stage === 'offered'),
    available: deliveries.filter((d) => d.stage === 'available'),
    done,
    doneToday,
    earnedMinor: done.reduce((sum, d) => sum + d.payoutMinor, 0),
    earnedTodayMinor: doneToday.reduce((sum, d) => sum + d.payoutMinor, 0),
  };
}
