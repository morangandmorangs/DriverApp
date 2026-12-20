import { Platform } from 'react-native';

import { apiRequest, type Envelope } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { unregisterDevice } from '@/lib/push';
import {
  googleLoginMutation,
  loginMutation,
  phoneLoginMutation,
  profileQuery,
  registerMutation,
  submitDocumentsMutation,
  uploadDocumentMutation,
} from '@/api/driver';
import { runMutation } from '@/api/mutate';
import { queryClient } from '@/api/query-client';
import { useAppSelector } from '@/store/hooks';
import { profileLoaded, restoreFailed, signedIn, signedOut, type Profile } from '@/store/slices/auth-slice';
import { store } from '@/store/store';

/** What screens read about the signed-in driver. The token and profile live in the Redux `auth` slice. */
export type Session = {
  /** `loading` until the stored token has been checked against the server. */
  status: 'loading' | 'signedOut' | 'signedIn';
  name?: string;
  email?: string;
  /** pending-documents | under-review | approved | rejected | suspended */
  profileStatus?: string;
  /** Only an approved, active profile may trade; every other state is "on hold". */
  canOperate: boolean;
  reviewNote?: string;
};

export function useSession(): Session {
  const status = useAppSelector((s) => s.auth.status);
  const profile = useAppSelector((s) => s.auth.profile);
  return {
    status,
    name: profile?.name,
    email: profile?.email,
    profileStatus: profile?.profileStatus,
    canOperate: profile?.canOperate ?? false,
    reviewNote: profile?.reviewNote,
  };
}

/** Awaits an API call and throws a plain Error whose message is safe to show. */
async function run<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

const { dispatch } = store;

export const signOut = async () => {
  // First, while still signed in: stop this driver's alerts reaching this phone.
  await unregisterDevice();
  dispatch(signedOut());
};

/**
 * Deletes this driver's account on the server, then signs out. The server refuses (409) while an order or
 * delivery is still in progress, and the message says so. The server already removed this phone's push token.
 */
export async function deleteAccount() {
  await run(apiRequest<Envelope<null>>('/drivers/me', { method: 'DELETE' }));
  queryClient.clear();
  dispatch(signedOut());
}

/** On launch: if a token was restored from secure storage, confirm it with the server; otherwise show sign-in. */
export async function restoreSession() {
  if (!store.getState().auth.token) return void dispatch(signedOut());
  try {
    const profile = await queryClient.fetchQuery({ ...profileQuery, staleTime: 0 });
    dispatch(profileLoaded(profile));
  } catch {
    // An expired or revoked token already signed out through the auth guard. For a plain network
    // failure, stay signed out rather than showing a half-loaded app (the token is kept for next launch).
    if (store.getState().auth.status === 'loading') dispatch(restoreFailed());
  }
}

/** Re-reads the profile: how a held driver finds out they have been approved. */
export async function refreshProfile() {
  const profile = await run(queryClient.fetchQuery({ ...profileQuery, staleTime: 0 }));
  dispatch(profileLoaded(profile));
}

function startSession({ token, ...profile }: Profile & { token: string }) {
  dispatch(signedIn({ token, profile }));
}

export async function signIn(email: string, password: string) {
  startSession(await run(runMutation(loginMutation, { email, password })));
}

/** With `phoneIdToken` (from a text-message code for `phoneNumber`) the account's number is verified. */
export async function register(input: { name: string; email: string; password: string; phoneNumber: string; phoneIdToken?: string }) {
  startSession(await run(runMutation(registerMutation, input)));
}

/** `idToken` is a Firebase ID token from Google sign-in. `phoneNumber` is kept when this creates the account. */
export async function signInWithGoogle(idToken: string, phoneNumber?: string) {
  startSession(await run(runMutation(googleLoginMutation, { idToken, phoneNumber })));
}

/** `idToken` is a Firebase phone-OTP ID token. `name` is used only when this creates the account. */
export async function signInWithPhone(idToken: string, name?: string) {
  startSession(await run(runMutation(phoneLoginMutation, { idToken, name })));
}

export type PickedFile = { uri: string; name: string; mimeType: string; file?: File };

/** Hosts one file and returns its URL. */
export async function uploadDocument(picked: PickedFile) {
  const form = new FormData();
  if (Platform.OS === 'web') {
    form.append('file', picked.file ?? (await (await fetch(picked.uri)).blob()), picked.name);
  } else {
    form.append('file', { uri: picked.uri, name: picked.name, type: picked.mimeType } as unknown as Blob);
  }
  return (await run(runMutation(uploadDocumentMutation, form))).url;
}

/** Sends the hosted URLs for review, then follows the new status. */
export async function submitDocuments(documents: { kind: string; url: string }[]) {
  dispatch(profileLoaded(await run(runMutation(submitDocumentsMutation, documents))));
}
