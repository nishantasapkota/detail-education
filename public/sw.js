// Shows staff notifications and opens the matching admin page when tapped.
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {}
  event.waitUntil(
    self.registration.showNotification(data.title || "Detail admin", {
      body: data.body || "",
      icon: "/images/admin-icon-192.png",
      data: { url: data.url || "/admin" },
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data.url))
})
