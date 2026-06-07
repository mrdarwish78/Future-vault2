const CACHE_NAME = 'knowledge-vault-v1'
const URLS_TO_CACHE = [
  './',
  './index.html',
  './assets/index-Cdmje6uE.css',
  './assets/index--PR1MCzU.js',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE))
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request)
    })
  )
})

self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME]
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((name) => {
          if (!cacheWhitelist.includes(name)) return caches.delete(name)
        })
      )
    )
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const data = event.notification.data || {}
  const entryId = data.entryId

  if (event.action === 'snooze') {
    event.waitUntil(
      new Promise((resolve) => {
        setTimeout(() => {
          self.registration.showNotification(event.notification.title, {
            body: 'Reminder: ' + (event.notification.body || ''),
            tag: `snoozed-${entryId}`,
            data: { entryId },
          })
          resolve()
        }, 3600000)
      })
    )
    return
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        return clientList[0].focus().then(() => {
          clientList[0].postMessage({ type: 'NOTIFICATION_CLICK', action: event.action, entryId })
        })
      }
      return clients.openWindow('./').then((client) => {
        if (client) client.postMessage({ type: 'NOTIFICATION_CLICK', action: event.action, entryId })
      })
    })
  )
})
