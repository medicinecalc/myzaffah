import { Platform } from 'react-native';

/**
 * On the web, picked photos arrive as full-size data. Everything is saved in the browser for now,
 * which holds only a few megabytes, so photos are scaled down (longest side 900 px, JPEG) before saving.
 * On phones the picked file's address is kept as it is.
 */
export async function shrinkPhoto(uri: string, max = 900): Promise<string> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return uri;
  try {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('image'));
      img.src = uri;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return uri;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  } catch {
    return uri;
  }
}

export const shrinkAll = (uris: string[], max?: number) => Promise.all(uris.map((u) => shrinkPhoto(u, max)));
