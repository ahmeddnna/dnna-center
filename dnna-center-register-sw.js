if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('./dnna-center-sw.js').catch(() => {})); }
