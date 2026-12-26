// Added to every game by the build: works offline, and asks the browser to keep saved progress.
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
if (navigator.storage && navigator.storage.persist) addEventListener('pointerdown', () => navigator.storage.persist().catch(() => { }), { once: true });
