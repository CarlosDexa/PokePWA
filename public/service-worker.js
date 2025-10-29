self.addEventListener("install", () => {
  console.log("Service Worker instalado ✅");
});

self.addEventListener("activate", () => {
  console.log("Service Worker activo ✅");
});

self.addEventListener("message", (event) => {
  const { title, options } = event.data;
  self.registration.showNotification(title, options);
});
