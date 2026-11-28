'use client';

export interface PushCapabilityStatus {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  backendConfigured: boolean;
  subscribed: boolean;
}

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const PUSH_PREF_KEY = 'ep_pwa_push_pref_v1';

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer;
}

export async function getPushCapabilityStatus(): Promise<PushCapabilityStatus> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return {
      supported: false,
      permission: 'unsupported',
      backendConfigured: Boolean(VAPID_PUBLIC_KEY),
      subscribed: false,
    };
  }

  let subscribed = false;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    subscribed = Boolean(sub);
  } catch {
    subscribed = false;
  }

  return {
    supported: true,
    permission: Notification.permission,
    backendConfigured: Boolean(VAPID_PUBLIC_KEY),
    subscribed,
  };
}

/**
 * Frontend-ready push notification opt-in.
 * Requires server-side VAPID public key + /api/push/subscribe endpoint to complete real Web Push delivery;
 * never pretends a dummy subscription is live when backend push keys are absent.
 */
export async function subscribeToOrderUpdates(): Promise<{
  ok: boolean;
  reason?: 'unsupported' | 'denied' | 'missing_backend_vapid' | 'error';
  message: string;
}> {
  const status = await getPushCapabilityStatus();
  if (!status.supported) {
    return {
      ok: false,
      reason: 'unsupported',
      message: 'Push notifications are not supported in this browser.',
    };
  }

  const permission =
    status.permission === 'granted' ? 'granted' : await Notification.requestPermission();

  if (permission !== 'granted') {
    return {
      ok: false,
      reason: 'denied',
      message: 'Notification permission was denied in browser settings.',
    };
  }

  if (!VAPID_PUBLIC_KEY) {
    try {
      localStorage.setItem(PUSH_PREF_KEY, 'opted_in_awaiting_vapid');
    } catch {
      // Ignore storage failures
    }
    return {
      ok: false,
      reason: 'missing_backend_vapid',
      message:
        'Browser permission granted. Real Web Push delivery activates once NEXT_PUBLIC_VAPID_PUBLIC_KEY and push subscription storage are configured on the server.',
    };
  }

  try {
    const reg = await navigator.serviceWorker.ready;
    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription),
    });

    if (!res.ok) {
      return {
        ok: false,
        reason: 'missing_backend_vapid',
        message: 'Subscription created locally, awaiting /api/push/subscribe backend persistence.',
      };
    }

    return { ok: true, message: 'Subscribed to packaging order status notifications.' };
  } catch {
    return {
      ok: false,
      reason: 'error',
      message: 'Could not register push subscription right now.',
    };
  }
}

export async function unsubscribeFromOrderUpdates(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    if (sub) {
      await sub.unsubscribe();
    }
    localStorage.removeItem(PUSH_PREF_KEY);
    return true;
  } catch {
    return false;
  }
}
