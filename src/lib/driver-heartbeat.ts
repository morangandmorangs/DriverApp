import { useEffect } from 'react';
import { AppState } from 'react-native';

import { driverKeys } from '@/api/driver';
import { apiRequest, type Envelope } from '@/api/client';
import { queryClient } from '@/api/query-client';
import { appConfig } from '@/config/app-config';
import { driverPosition } from '@/lib/driver-position';

/**
 * Tells the backend "I'm still here" while the driver is online. The backend decides who is online: a driver
 * with no heartbeat for about a minute is set offline there (the app can be killed or lose signal without
 * any chance to say goodbye), so this only has to keep arriving.
 *
 * - One at once when going online and whenever the app returns to the foreground, then every 15 s.
 * - A failed beat (no signal) is simply tried again on the next tick; nothing is shown.
 * - If the backend answers that this driver is offline (it expired while the phone had no signal), the
 *   deliveries are re-read so the Home switch shows Offline. The driver goes online again by choice: an
 *   offline driver is never silently turned back on.
 * - Going offline stops the beat (the effect's cleanup), and the offline request is sent by `setOnline`.
 */
const BEAT_MS = 15_000;

async function beat() {
  try {
    const at = driverPosition();
    const res = await apiRequest<Envelope<{ online: boolean }>>('/drivers/me/heartbeat', {
      method: 'POST',
      body: at ? { lat: at.lat, lng: at.lng } : {},
    });
    if (!res.data.online) await queryClient.invalidateQueries({ queryKey: driverKeys.deliveries });
  } catch {
    // Offline or a blip: the next beat tries again.
  }
}

export function useDriverHeartbeat(online: boolean) {
  useEffect(() => {
    if (!online || appConfig.useMockData) return;
    void beat();
    const timer = setInterval(() => void beat(), BEAT_MS);
    const resume = AppState.addEventListener('change', (state) => {
      if (state === 'active') void beat();
    });
    return () => {
      clearInterval(timer);
      resume.remove();
    };
  }, [online]);
}
