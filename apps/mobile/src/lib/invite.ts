import { Platform, Share } from 'react-native';

/** Builds the printable invitation card (arch frame, gold on ivory) as an SVG document. */
export function inviteSvg({ names, date, place }: { names: string; date: string; place: string }): string {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1520" viewBox="0 0 1080 1520" direction="rtl">
  <rect width="1080" height="1520" fill="#0F3B30"/>
  <path d="M140 1400 V560 A400 400 0 0 1 940 560 V1400 Z" fill="#FAF6EE" stroke="#B4873A" stroke-width="6"/>
  <path d="M170 1370 V570 A370 370 0 0 1 910 570 V1370 Z" fill="none" stroke="#B4873A" stroke-width="2"/>
  <text x="540" y="470" text-anchor="middle" font-family="Amiri, serif" font-size="44" fill="#8A6527">بسم الله الرحمن الرحيم</text>
  <text x="540" y="640" text-anchor="middle" font-family="Amiri, serif" font-size="40" fill="#4A433D">يتشرفون بدعوتكم لحضور حفل زفاف</text>
  <text x="540" y="800" text-anchor="middle" font-family="Aref Ruqaa, Amiri, serif" font-size="96" fill="#0F3B30">${esc(names)}</text>
  <line x1="380" y1="870" x2="700" y2="870" stroke="#B4873A" stroke-width="3"/>
  <text x="540" y="980" text-anchor="middle" font-family="Amiri, serif" font-size="46" fill="#231F1C">${esc(date)}</text>
  <text x="540" y="1060" text-anchor="middle" font-family="Amiri, serif" font-size="40" fill="#4A433D">${esc(place)}</text>
  <text x="540" y="1240" text-anchor="middle" font-family="Amiri, serif" font-size="34" fill="#8A6527">وبحضوركم يكتمل فرحنا</text>
</svg>`;
}

/** Saves the card: a file download on the web, the share sheet on phones. */
export async function downloadInvite(svg: string, fileName = 'myzaffah-invitation.svg') {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  await Share.share({ message: svg, title: fileName }).catch(() => {});
}
