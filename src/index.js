import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// 🧩 Importa el service worker (asegúrate de tenerlo creado)
import * as serviceWorkerRegistration from './serviceWorkerRegistration';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// 🚀 Activa el Service Worker para modo offline
serviceWorkerRegistration.register();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js")
    .then(() => console.log("Service Worker registrado 🚀"));
}


// 📊 (Opcional) Para medir el rendimiento
reportWebVitals();
