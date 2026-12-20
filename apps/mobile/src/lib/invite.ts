import { Linking, Platform, Share } from 'react-native';
import { INVITE_STYLES, type Invitation } from '../data/planning';
import type { RegionId } from '../data/regions';
import { toWesternDigits } from './format';

const SITE = 'https://medicinecalc.github.io/myzaffah';

/** The public address of the wedding page, where a guest replies. Each household gets its own code. */
export function rsvpLink(code: string): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const base = window.location.pathname.startsWith('/myzaffah') ? '/myzaffah' : '';
    return `${window.location.origin}${base}/rsvp/${code}`;
  }
  return `${SITE}/rsvp/${code}`;
}

const DIAL: Record<RegionId, string> = { SA: '966', AE: '971', JO: '962', IQ: '964', KW: '965', QA: '974', BH: '973', OM: '968', LB: '961' };

/** Turns a local number like 0501234567 into the international form WhatsApp links need. */
export function waNumber(phone: string, region: RegionId): string {
  const d = toWesternDigits(phone).replace(/\D/g, '');
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith(DIAL[region])) return d;
  return DIAL[region] + d.replace(/^0+/, '');
}

/** Opens WhatsApp with the invitation text and the household's RSVP link. Free: it uses the couple's own WhatsApp. */
export function openWhatsApp(phone: string, region: RegionId, text: string) {
  const url = `https://wa.me/${waNumber(phone, region)}?text=${encodeURIComponent(text)}`;
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.open(url, '_blank');
  else Linking.openURL(url).catch(() => {});
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Builds the invitation card in the chosen style as an SVG document (1080 × 1520). */
export function inviteSvg(inv: Invitation, date: string, photoData?: string | null): string {
  const s = INVITE_STYLES.find((x) => x.id === inv.style) ?? INVITE_STYLES[0];
  const top = photoData ? 600 : 560;
  const photo = photoData
    ? `<defs><clipPath id="ph"><circle cx="540" cy="430" r="130"/></clipPath></defs>
  <circle cx="540" cy="430" r="138" fill="${s.frame}"/>
  <image href="${photoData}" x="410" y="300" width="260" height="260" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph)"/>`
    : `<text x="540" y="470" text-anchor="middle" font-family="Amiri, serif" font-size="44" fill="${s.accent}">بسم الله الرحمن الرحيم</text>`;
  const y0 = photoData ? 700 : 640;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1520" viewBox="0 0 1080 1520" direction="rtl">
  <rect width="1080" height="1520" fill="${s.bg}"/>
  <path d="M140 1400 V${top} A400 400 0 0 1 940 ${top} V1400 Z" fill="${s.card}" stroke="${s.frame}" stroke-width="6"/>
  <path d="M170 1370 V${top + 10} A370 370 0 0 1 910 ${top + 10} V1370 Z" fill="none" stroke="${s.frame}" stroke-width="2"/>
  ${photo}
  <text x="540" y="${y0}" text-anchor="middle" font-family="Amiri, serif" font-size="38" fill="${s.ink}" opacity="0.8">${esc(inv.hosts)}</text>
  <text x="540" y="${y0 + 60}" text-anchor="middle" font-family="Amiri, serif" font-size="36" fill="${s.ink}" opacity="0.8">يتشرفون بدعوتكم لحضور حفل زفاف</text>
  <text x="540" y="${y0 + 190}" text-anchor="middle" font-family="Aref Ruqaa, Amiri, serif" font-size="92" fill="${s.ink}">${esc(inv.names)}</text>
  <line x1="380" y1="${y0 + 250}" x2="700" y2="${y0 + 250}" stroke="${s.accent}" stroke-width="3"/>
  <text x="540" y="${y0 + 340}" text-anchor="middle" font-family="Amiri, serif" font-size="46" fill="${s.ink}">${esc(date)}</text>
  <text x="540" y="${y0 + 410}" text-anchor="middle" font-family="Amiri, serif" font-size="40" fill="${s.ink}" opacity="0.85">${esc(inv.venue)}</text>
  <text x="540" y="${y0 + 560}" text-anchor="middle" font-family="Amiri, serif" font-size="34" fill="${s.accent}">${esc(inv.message)}</text>
</svg>`;
}

async function toDataUrl(uri: string): Promise<string | null> {
  if (uri.startsWith('data:')) return uri;
  try {
    const blob = await (await fetch(uri)).blob();
    return await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => res(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/** Draws the SVG card into a PNG, so it can be sent as a picture in WhatsApp. Web only. */
async function svgToPng(svg: string): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new window.Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('load'));
      img.src = url;
    });
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1520;
    c.getContext('2d')?.drawImage(img, 0, 0);
    return await new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Saves the card as a picture: a PNG download on the web (SVG if the browser can't draw it), the share sheet on phones. */
export async function downloadInvite(inv: Invitation, date: string) {
  const photo = inv.photoUri && Platform.OS === 'web' ? await toDataUrl(inv.photoUri) : null;
  const svg = inviteSvg(inv, date, photo);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const png = await svgToPng(svg);
    const blob = png ?? new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = png ? 'myzaffah-invitation.png' : 'myzaffah-invitation.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  await Share.share({ message: svg, title: 'myzaffah-invitation.svg' }).catch(() => {});
}

/**
 * Shares the card picture with the link under it. Phones' browsers can attach the picture directly;
 * elsewhere WhatsApp opens with the text and link, and the couple attaches the downloaded card.
 */
export async function shareInvite(inv: Invitation, date: string, text: string): Promise<'shared' | 'text'> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && 'canShare' in navigator) {
    const photo = inv.photoUri ? await toDataUrl(inv.photoUri) : null;
    const png = await svgToPng(inviteSvg(inv, date, photo));
    if (png) {
      const file = new File([png], 'myzaffah-invitation.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
          return 'shared';
        } catch {
          /* cancelled: fall through to the text link */
        }
      }
    }
  }
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.open(url, '_blank');
  else Linking.openURL(url).catch(() => {});
  return 'text';
}
