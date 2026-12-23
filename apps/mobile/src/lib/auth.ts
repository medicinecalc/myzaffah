import type { Admin } from '../data/admin';
import { serverSignIn, supabase } from './backend';

/**
 * Real sign-in once the server is connected: Supabase emails a 6-digit code and checks it.
 * Text-message codes need an SMS provider and come later.
 */
export async function sendEmailCode(email: string): Promise<string | null> {
  if (!supabase) return null;
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
  return error ? error.message : null;
}

export async function verifyEmailCode(email: string, code: string): Promise<string | null> {
  if (!supabase) return null;
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: 'email' });
  return error ? error.message : null;
}

export async function serverSignOut() {
  if (supabase && serverSignIn) await supabase.auth.signOut().catch(() => {});
}

/** Saves who signed in (couple or vendor) to the server's account list. */
export async function saveProfile(kind: 'couple' | 'vendor', displayName: string, phone?: string) {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return;
  await supabase.from('profiles').upsert({ id: user.id, kind, display_name: displayName, email: user.email, phone: phone ?? null });
}

/** The server decides who is an admin, from the email it verified. */
export async function serverIsAdmin(): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

export async function loadServerAdmins(): Promise<Admin[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('admins').select('email, name, role, added_at').order('added_at');
  if (error || !data) return null;
  return data.map((a) => ({ id: `srv-${a.email}`, name: a.name, contact: a.email, role: a.role, addedAt: String(a.added_at).slice(0, 10) }));
}

export async function addServerAdmin(name: string, email: string): Promise<string | null> {
  if (!supabase) return null;
  const { error } = await supabase.from('admins').insert({ email: email.trim().toLowerCase(), name: name.trim(), role: 'admin' });
  return error ? error.message : null;
}

export async function removeServerAdmin(email: string): Promise<string | null> {
  if (!supabase) return null;
  const { error } = await supabase.from('admins').delete().eq('email', email);
  return error ? error.message : null;
}

/** True when the server holds a signed-in session (used to drop a stale local sign-in). */
export async function hasServerSession(): Promise<boolean> {
  if (!supabase || !serverSignIn) return true;
  const { data } = await supabase.auth.getSession();
  return !!data.session;
}

/** True when sign-in goes through the server. */
export const backendEnabled = serverSignIn;
