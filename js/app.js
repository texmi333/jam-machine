// Jam Machine: app start-up.
// Shows the version number and looks after the offline helper (sw.js),
// including the "Update ready, tap to reload" note.

const versionEl = document.getElementById('version');
if (versionEl) versionEl.textContent = 'v' + (self.JM_VERSION || '?');

setupOfflineAndUpdates();

function setupOfflineAndUpdates() {
  if (!('serviceWorker' in navigator)) return;

  const note = document.getElementById('update-note');
  let updateTapped = false;
  let reloading = false;

  // After the user taps the note and the new version takes over,
  // reload once so the page uses it. (On a first visit the helper also
  // takes over, but there is nothing to reload for then.)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updateTapped || reloading) return;
    reloading = true;
    location.reload();
  });

  function offerUpdate(worker) {
    // Only offer an update if an older version is already running.
    // On the very first visit there is nothing to update from.
    if (!navigator.serviceWorker.controller) return;
    note.hidden = false;
    note.onclick = () => {
      updateTapped = true;
      note.disabled = true;
      note.textContent = 'Updating…';
      worker.postMessage('skip-waiting');
    };
  }

  navigator.serviceWorker.register('sw.js').then((reg) => {
    // A new version was already downloaded and is waiting.
    if (reg.waiting) offerUpdate(reg.waiting);

    // A new version starts downloading.
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') offerUpdate(worker);
      });
    });

    // Check for a new version whenever the app comes back to the screen,
    // not just when it is first opened.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {
    // Offline support failed to start. The app still works online.
  });
}
