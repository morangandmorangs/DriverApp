import { queryOptions, type MutationObserverOptions } from '@tanstack/react-query';

import { appConfig } from '@/config/app-config';
import { toDelivery, type DeliveryDto } from '@/data/mappers';
import type { Delivery } from '@/data/types';
import { driverPosition } from '@/lib/driver-position';
import type { Profile } from '@/store/slices/auth-slice';
import { clearError } from '@/store/slices/notice-slice';
import { store } from '@/store/store';

import { apiRequest, type Envelope } from './client';
import * as mock from './mock-server';
import { queryClient } from './query-client';

/** In mock mode every call below goes to the in-memory stand-in instead of the backend. */
const useMock = appConfig.useMockData;

export type LoginResult = Profile & { token: string };

/** Everything the app shows, fetched together and cached as one entry. */
export type DeliveriesData = { online: boolean; deliveries: Delivery[] };

export const driverKeys = {
  profile: ['profile'] as const,
  deliveries: ['deliveries'] as const,
};

// ---- Queries ----

export const profileQuery = queryOptions({
  queryKey: driverKeys.profile,
  queryFn: async ({ signal }) => (useMock ? mock.getProfile() : (await apiRequest<Envelope<Profile>>('/drivers/me', { signal })).data),
});

/** `?lat=&lng=` with the driver's position, so trips start from here and the nearest delivery comes first. */
const positionQuery = () => {
  const at = driverPosition();
  return at ? `?lat=${at.lat.toFixed(6)}&lng=${at.lng.toFixed(6)}` : '';
};

export const deliveriesQuery = queryOptions({
  queryKey: driverKeys.deliveries,
  // Always stale: coming back to the foreground re-reads it.
  staleTime: 0,
  queryFn: async ({ signal }): Promise<DeliveriesData> => {
    const data = useMock
      ? await mock.getDeliveries()
      : (await apiRequest<Envelope<{ online: boolean; deliveries: DeliveryDto[] }>>(`/drivers/me/deliveries${positionQuery()}`, { signal })).data;
    // A successful sync clears the error banner.
    store.dispatch(clearError());
    return { online: data.online, deliveries: data.deliveries.map(toDelivery) };
  },
});

// ---- Account mutations ----

type Options<TData, TVariables> = MutationObserverOptions<TData, Error, TVariables>;

export const loginMutation: Options<LoginResult, { email: string; password: string }> = {
  mutationFn: async (body) =>
    useMock ? mock.signIn(body.email) : (await apiRequest<Envelope<LoginResult>>('/drivers/login', { method: 'POST', body })).data,
};

/** `phoneIdToken` is a Firebase phone-OTP ID token proving `phoneNumber`; the server then stores it as verified. */
export const registerMutation: Options<
  LoginResult,
  { name: string; email: string; password: string; phoneNumber: string; phoneIdToken?: string }
> = {
  mutationFn: async (body) =>
    useMock ? mock.signIn(body.email, body.name) : (await apiRequest<Envelope<LoginResult>>('/drivers/register', { method: 'POST', body })).data,
};

/** `idToken` is a Firebase ID token from Google sign-in. `phoneNumber` is kept when this creates the account. */
export const googleLoginMutation: Options<LoginResult, { idToken: string; phoneNumber?: string }> = {
  mutationFn: async (body) =>
    useMock ? mock.signIn('') : (await apiRequest<Envelope<LoginResult>>('/drivers/auth/google', { method: 'POST', body })).data,
};

export const phoneLoginMutation: Options<LoginResult, { idToken: string; name?: string }> = {
  mutationFn: async (body) =>
    useMock ? mock.signIn('', body.name) : (await apiRequest<Envelope<LoginResult>>('/drivers/auth/phone', { method: 'POST', body })).data,
};

/** Hosts one file and returns its URL. */
export const uploadDocumentMutation: Options<{ url: string }, FormData> = {
  mutationFn: async (body) =>
    useMock ? mock.uploadDocument() : (await apiRequest<Envelope<{ url: string }>>('/drivers/me/documents/upload', { method: 'POST', body })).data,
};

/** Sends the hosted URLs for review; the reply is the profile with its new status. */
export const submitDocumentsMutation: Options<Profile, { kind: string; url: string }[]> = {
  mutationFn: async (documents) =>
    useMock
      ? mock.submitDocuments()
      : (await apiRequest<Envelope<Profile>>('/drivers/me/documents', { method: 'POST', body: { documents } })).data,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: driverKeys.profile }),
};

// ---- Delivery mutations ----

/**
 * The server is the authority on every move (online, one delivery at a time, nobody got there
 * first). Success or not, re-read: a failure usually means the world moved.
 */
export const advanceDeliveryMutation: Options<void, string> = {
  mutationFn: async (id) => {
    if (useMock) return mock.advance(id);
    await apiRequest(`/drivers/me/deliveries/${id}/advance`, { method: 'POST' });
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: driverKeys.deliveries }),
};

/** Turning a delivery down passes it to the next driver; re-read whatever the outcome. */
export const rejectDeliveryMutation: Options<void, string> = {
  mutationFn: async (id) => {
    if (useMock) return mock.reject(id);
    await apiRequest(`/drivers/me/deliveries/${id}/reject`, { method: 'POST' });
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: driverKeys.deliveries }),
};

export const setOnlineMutation: Options<{ online: boolean }, boolean> = {
  mutationFn: async (online) =>
    useMock
      ? mock.setOnline(online)
      : (await apiRequest<Envelope<{ online: boolean }>>('/drivers/me/online', { method: 'PATCH', body: { online } })).data,
  onSuccess: ({ online }) =>
    queryClient.setQueryData<DeliveriesData>(driverKeys.deliveries, (data) => (data ? { ...data, online } : data)),
};
