// MoveMyTodo service worker: present only so the site can be installed as an app
// (Microsoft Store package). It has no fetch handler and caches nothing, so every
// request, including the Microsoft and Google sign-in returns, goes straight to the network.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
