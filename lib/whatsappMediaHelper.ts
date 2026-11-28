'use client';

/**
 * Fetches an image URL and converts it via Canvas into a clipboard-compatible PNG Blob.
 */
export async function preloadImageAsPngBlob(imageUrl: string): Promise<Blob | null> {
  if (typeof window === 'undefined' || !imageUrl) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 600;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

/**
 * Writes the selected packaging box photo onto the system clipboard so the user
 * can press Ctrl+V (or Paste) inside WhatsApp Web to send the exact image.
 */
export async function copyImageBlobToClipboard(
  cachedBlob: Blob | null,
  imageUrl?: string
): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }

  try {
    if (cachedBlob) {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': cachedBlob }),
      ]);
      return true;
    }

    if (imageUrl) {
      const pngPromise = preloadImageAsPngBlob(imageUrl).then((blob) => {
        if (!blob) throw new Error('Image unavailable');
        return blob;
      });
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': pngPromise }),
      ]);
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

/**
 * Uses the native Web Share API with image file attachment when supported (mobile browsers).
 */
export async function shareBoxPhotoWithText(params: {
  imageUrl: string;
  title: string;
  text: string;
}): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function'
  ) {
    return false;
  }

  try {
    const res = await fetch(params.imageUrl);
    const blob = await res.blob();
    const ext = blob.type.includes('png') ? 'png' : 'jpg';
    const file = new File([blob], `executive-packs-box.${ext}`, {
      type: blob.type || 'image/jpeg',
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: params.title,
        text: params.text,
      });
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

/**
 * Fires a background request to the Baileys WhatsApp Gateway (if connected in /admin)
 * so the real box product photo and caption are delivered straight to +92 337 3714845.
 */
export function triggerOrderWhatsAppMediaDispatch(payload: {
  productImage: string;
  caption: string;
  artworkDataUrl?: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    void fetch('/api/order-whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking fallback; client wa.me flow still completes
  }
}

export function getOriginSafe(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin || '';
}

export function buildBoxPreviewUrl(productId: string): string {
  const origin = getOriginSafe();
  return `${origin}/box/${encodeURIComponent(productId)}`;
}
