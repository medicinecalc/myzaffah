import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

/**
 * The myzaffah back end (a Supabase project).
 * Both values are public by design: the publishable key only reaches what the database's
 * row level security rules allow. Never put the secret key (sb_secret_…) in the app.
 * They can also come from EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY at build time.
 * While they are empty, the app keeps everything on the device as before.
 */
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://hrrnrrkmnhqrljkhbymb.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || 'sb_publishable_z_Q7A7aYoc9hLC84-f-Lmw_9toHIIyq';

export const backendEnabled = !!SUPABASE_URL && !!SUPABASE_PUBLISHABLE_KEY;

/**
 * Real sign-in (step 2) switches on separately, once the database setup has been run and the
 * email templates send a 6-digit code. Until then sign-in stays on the device.
 */
const SIGN_IN_ON = false;
export const serverSignIn = backendEnabled && (SIGN_IN_ON || process.env.EXPO_PUBLIC_SERVER_SIGN_IN === '1');

export const supabase: SupabaseClient | null = backendEnabled
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    })
  : null;

export type BackendStatus = { state: 'off' } | { state: 'ok'; host: string; ms: number } | { state: 'error'; host: string; message: string };

/** Asks the server for its public sign-in settings: a cheap way to show the app can reach it. */
export async function checkBackend(): Promise<BackendStatus> {
  if (!backendEnabled) return { state: 'off' };
  const host = SUPABASE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const started = Date.now();
  try {
    const res = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/settings`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } });
    if (!res.ok) return { state: 'error', host, message: `HTTP ${res.status}` };
    return { state: 'ok', host, ms: Date.now() - started };
  } catch (e) {
    return { state: 'error', host, message: e instanceof Error ? e.message : String(e) };
  }
}
