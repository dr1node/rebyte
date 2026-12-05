'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { queueRequest, syncQueuedRequests } from '../lib/offlineQueue';
import { categories, tools } from '../lib/tools';
import { useLanguage } from '../lib/LanguageContext';
import { getLocalizedHref } from '../lib/localeRouting';

const englishOfflineRoutes = [
  '/',
  '/tools',
  '/about',
  '/privacy',
  '/terms',
  '/tools/hash-generator',
  ...categories.map((category) => `/tools?category=${encodeURIComponent(category.key)}`),
  ...tools.map((tool) => `/tools/${tool.slug}`),
];
const offlineRoutes = englishOfflineRoutes.flatMap((path) => [path, getLocalizedHref(path, 'id')]);

function sendWorkerMessage(worker: ServiceWorker, message: Record<string, unknown>) {
  return new Promise<{ success: boolean; failed?: number }>((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => {
      channel.port1.close();
      reject(new Error('Timed out while preparing offline resources.'));
    }, 30000);

    channel.port1.onmessage = (event: MessageEvent<{ success: boolean; failed?: number }>) => {
      window.clearTimeout(timeout);
      channel.port1.close();
      if (event.data.success) resolve(event.data);
      else reject(new Error('The service worker could not prepare offline resources.'));
    };

    worker.postMessage(message, [channel.port2]);
  });
}

async function sendPageView(pathname: string) {
  const payload = {
    type: 'page_view',
    url: pathname,
    timestamp: Date.now(),
    userAgent: navigator.userAgent,
  };

  try {
    const response = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Analytics request failed.');
    }
  } catch {
    await queueRequest('analytics', payload);
  }
}

export default function PwaRegister() {
  const pathname = usePathname();
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const { language } = useLanguage();
  const [offlineStatus, setOfflineStatus] = useState<'preparing' | 'ready' | 'partial' | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return undefined;
    const isSecureContext = window.isSecureContext || window.location.hostname === 'localhost';

    if ('serviceWorker' in navigator && isSecureContext) {
      let isPreparing = false;
      const prepareOffline = async () => {
        if (!navigator.onLine || isPreparing) return;
        const worker = navigator.serviceWorker.controller ?? registrationRef.current?.active;
        if (!worker) return;
        isPreparing = true;
        setOfflineStatus('preparing');
        let failed = 0;

        try {
          const response = await fetch('/offline-assets.json', { cache: 'no-store' });
          if (!response.ok) throw new Error('Offline asset manifest could not be loaded.');
          const manifest = await response.json() as { assets?: unknown; routes?: unknown };
          if (!Array.isArray(manifest.assets) || !Array.isArray(manifest.routes)) {
            throw new Error('Offline asset manifest is invalid.');
          }

          const routes = manifest.routes.filter((route): route is string => (
            typeof route === 'string' && route.startsWith('/') && !route.startsWith('//')
          ));
          const allRoutes = [...new Set([...offlineRoutes, ...routes])];
          for (let index = 0; index < allRoutes.length; index += 4) {
            const result = await sendWorkerMessage(worker, {
              type: 'PRECACHE_ROUTES',
              paths: allRoutes.slice(index, index + 4),
            });
            failed += result.failed ?? 0;
            if (result.failed) console.warn('Some pages could not be cached for offline use:', result.failed);
          }

          const assets = manifest.assets.filter((asset): asset is string => (
            typeof asset === 'string'
            && (asset.startsWith('/_next/static/') || asset.startsWith('/icons/'))
          ));
          for (let index = 0; index < assets.length; index += 8) {
            const result = await sendWorkerMessage(worker, {
              type: 'PRECACHE_ASSETS',
              paths: assets.slice(index, index + 8),
            });
            failed += result.failed ?? 0;
            if (result.failed) console.warn('Some assets could not be cached for offline use:', result.failed);
          }
          setOfflineStatus(failed ? 'partial' : 'ready');
          window.setTimeout(() => setOfflineStatus(null), failed ? 8000 : 3500);
        } catch (error) {
          console.warn('PWA offline preparation failed:', error);
          setOfflineStatus('partial');
          window.setTimeout(() => setOfflineStatus(null), 8000);
        } finally {
          isPreparing = false;
        }
      };
      const handleOfflineNavigation = (event: MouseEvent) => {
        if (navigator.onLine || !(event.target instanceof Element)) return;
        const link = event.target.closest('a');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

        const destination = new URL(link.href, window.location.href);
        if (destination.origin !== window.location.origin || destination.hash && destination.pathname === window.location.pathname) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        window.location.assign(destination.href);
      };
      const handleOnline = () => { void prepareOffline(); };

      document.addEventListener('click', handleOfflineNavigation, true);
      window.addEventListener('online', handleOnline);

      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then(async (registration) => {
          registrationRef.current = registration;
          await navigator.serviceWorker.ready;
          await prepareOffline();
        })
        .catch((error) => console.warn('PWA service worker registration failed:', error));

      return () => {
        document.removeEventListener('click', handleOfflineNavigation, true);
        window.removeEventListener('online', handleOnline);
      };
    }

    return undefined;
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      void syncQueuedRequests();
    };

    window.addEventListener('online', handleOnline);
    void syncQueuedRequests();

    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  useEffect(() => {
    if (!pathname) return;
    void sendPageView(pathname);
    if (navigator.onLine) {
      const worker = navigator.serviceWorker?.controller ?? registrationRef.current?.active;
      worker?.postMessage({ type: 'PRECACHE_ROUTES', paths: [pathname] });
    }
  }, [pathname]);

  if (!offlineStatus) return null;

  const statusText = language === 'id'
    ? {
        preparing: 'Menyiapkan halaman dan aset untuk penggunaan offline...',
        ready: 'Halaman dan aset aplikasi siap digunakan offline.',
        partial: 'Persiapan offline belum lengkap. Tetap online dan coba lagi.',
      }
    : {
        preparing: 'Preparing pages and assets for offline use...',
        ready: 'App pages and assets are ready for offline use.',
        partial: 'Offline preparation is incomplete. Stay online and try again.',
      };

  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-lg rounded-2xl border border-sky-200 bg-white/95 px-4 py-3 text-sm font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100">
      {statusText[offlineStatus]}
    </div>
  );
}
