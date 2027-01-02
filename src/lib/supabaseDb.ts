import type { User } from '@supabase/supabase-js';
import type { BirthInput } from './astroEngine';
import { supabase } from './supabase';

export interface UserProfileRecord {
  id: string;
  email: string;
  fullName: string;
  mobileNumber: string;
}

interface KundliProfileRow {
  id: string;
  user_id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  birth_date: string;
  birth_time: string;
  city: string;
  lat: number;
  lon: number;
  tz_offset: number;
  updated_at?: string;
}

export function normalizeMobile(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) {
    return '+' + cleaned.slice(1).replace(/\D/g, '');
  }
  return cleaned.replace(/\D/g, '');
}

export function isValidMobile(raw: string): boolean {
  return /^\+?[0-9]{10,15}$/.test(normalizeMobile(raw));
}

export async function syncUserProfile(
  user: User,
  overrides?: { fullName?: string; mobileNumber?: string }
): Promise<{ ok: boolean }> {
  if (!supabase) return { ok: false };

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = (
    overrides?.fullName ??
    (typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : '')
  ).trim();
  const rawMetaMobile =
    (typeof meta.mobile_number === 'string' && meta.mobile_number) ||
    (typeof meta.phone_number === 'string' && meta.phone_number) ||
    (typeof meta.phone === 'string' && meta.phone) ||
    (typeof meta.mobile === 'string' && meta.mobile) ||
    user.phone ||
    '';
  const mobileNumber = normalizeMobile(overrides?.mobileNumber ?? rawMetaMobile);

  if (fullName.length < 2 || !isValidMobile(mobileNumber)) {
    return { ok: false };
  }

  const e164 = mobileNumber.startsWith('+')
    ? mobileNumber
    : mobileNumber.length === 10 && /^[6-9]/.test(mobileNumber)
    ? `+91${mobileNumber}`
    : `+${mobileNumber}`;

  const { error } = await supabase.from('user_profiles').upsert(
    {
      id: user.id,
      email: (user.email ?? '').trim().toLowerCase(),
      full_name: fullName.slice(0, 100),
      mobile_number: e164,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  // Best-effort sync to public."User" as well when RLS allows
  await supabase.from('User').upsert(
    {
      id: user.id,
      email: (user.email ?? '').trim().toLowerCase(),
      full_name: fullName.slice(0, 100),
      mobile_number: e164,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  return { ok: !error };
}

export async function fetchUserProfile(user: User): Promise<UserProfileRecord> {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const metaMobile =
    (typeof meta.mobile_number === 'string' && meta.mobile_number.trim()) ||
    (typeof meta.phone_number === 'string' && meta.phone_number.trim()) ||
    (typeof meta.phone === 'string' && meta.phone.trim()) ||
    (typeof meta.mobile === 'string' && meta.mobile.trim()) ||
    (user.phone?.trim() ?? '');
  const fallback: UserProfileRecord = {
    id: user.id,
    email: user.email ?? '',
    fullName:
      typeof meta.full_name === 'string'
        ? meta.full_name.trim()
        : typeof meta.name === 'string'
        ? meta.name.trim()
        : '',
    mobileNumber: metaMobile,
  };

  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, email, full_name, mobile_number')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !data) return fallback;

  return {
    id: data.id,
    email: data.email || fallback.email,
    fullName: data.full_name || fallback.fullName,
    mobileNumber: data.mobile_number || fallback.mobileNumber,
  };
}

export async function fetchKundliProfiles(userId: string): Promise<{
  profiles: BirthInput[];
  error: boolean;
}> {
  if (!supabase || !userId) return { profiles: [], error: true };

  const { data, error } = await supabase
    .from('kundli_profiles')
    .select('id, user_id, name, gender, birth_date, birth_time, city, lat, lon, tz_offset, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error || !data) return { profiles: [], error: true };

  const rows = data as KundliProfileRow[];
  const profiles: BirthInput[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    gender: row.gender,
    date: row.birth_date,
    time: row.birth_time,
    city: row.city,
    lat: Number(row.lat),
    lon: Number(row.lon),
    tzOffset: Number(row.tz_offset),
  }));

  return { profiles, error: false };
}

export async function saveKundliProfile(
  userId: string,
  input: BirthInput
): Promise<{ ok: boolean }> {
  if (!supabase || !userId) return { ok: false };

  const cleanName = input.name.trim().slice(0, 120);
  const cleanCity = input.city.trim().slice(0, 200);
  const validGender = input.gender === 'female' || input.gender === 'other' ? input.gender : 'male';

  if (!cleanName || !cleanCity) return { ok: false };

  const row = {
    id: input.id.slice(0, 100),
    user_id: userId,
    name: cleanName,
    gender: validGender,
    birth_date: input.date,
    birth_time: input.time,
    city: cleanCity,
    lat: Number(input.lat),
    lon: Number(input.lon),
    tz_offset: Number(input.tzOffset),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('kundli_profiles')
    .upsert(row, { onConflict: 'user_id,id' });

  if (!error) return { ok: true };

  // Fallback if table uses a single-column primary key or lacks composite conflict constraint
  const { error: insertErr } = await supabase.from('kundli_profiles').insert(row);
  if (!insertErr) return { ok: true };

  const { error: updateErr } = await supabase
    .from('kundli_profiles')
    .update({
      name: row.name,
      gender: row.gender,
      birth_date: row.birth_date,
      birth_time: row.birth_time,
      city: row.city,
      lat: row.lat,
      lon: row.lon,
      tz_offset: row.tz_offset,
      updated_at: row.updated_at,
    })
    .eq('user_id', userId)
    .eq('id', row.id);

  return { ok: !updateErr };
}

export async function deleteKundliProfile(
  userId: string,
  profileId: string
): Promise<{ ok: boolean }> {
  if (!supabase || !userId || !profileId) return { ok: false };

  const { error } = await supabase
    .from('kundli_profiles')
    .delete()
    .eq('user_id', userId)
    .eq('id', profileId);

  return { ok: !error };
}
