import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import type { ManifestEntry } from 'workbox-build';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkOnly } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: ManifestEntry[] };

cleanupOutdatedCaches();

precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/\/api\//, /~\.well-known\//, /\/sw\.js$/, /\/manifest\.webmanifest$/],
  }),
);

registerRoute(
  ({ url, request }) =>
    request.destination === 'image' && url.pathname.startsWith('/storefront/'),
  new CacheFirst({
    cacheName: 'ritel-pos-storefront-images',
    plugins: [new ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 7 })],
  }),
);

registerRoute(({ url }) => url.pathname.startsWith('/api/'), new NetworkOnly());
