// PWA Install Prompt
let deferredPrompt;
let installPromptShown = false;

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('ServiceWorker registration successful:', registration.scope);
            })
            .catch((error) => {
                console.log('ServiceWorker registration failed:', error);
            });
    });
}

// Capture the beforeinstallprompt event
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e;

    // Show install prompt immediately if not shown before
    if (!installPromptShown && !localStorage.getItem('pwaInstallDismissed')) {
        showInstallPrompt();
    }
});

// Function to show custom install prompt
function showInstallPrompt() {
    if (installPromptShown) return;

    installPromptShown = true;

    // Create install banner
    const installBanner = document.createElement('div');
    installBanner.id = 'pwa-install-banner';
    installBanner.innerHTML = `
    <div style="
      position: fixed;
      bottom: 80px;
      left: 10px;
      right: 10px;
      background: linear-gradient(135deg, #FF3B3F 0%, #FFD93D 25%, #6BCB77 50%, #4D96FF 75%, #FF3B3F 100%);
      background-size: 200% 200%;
      animation: gradientShift 5s ease infinite;
      padding: 20px;
      border-radius: 16px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 15px;
    ">
      <div style="
        width: 50px;
        height: 50px;
        background: white;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      ">
        <img src="images/logo.webp" alt="Logo" style="width: 40px; height: 40px; border-radius: 8px;">
      </div>
      <div style="flex: 1;">
        <div style="color: white; font-weight: 800; font-size: 1rem; margin-bottom: 4px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">
          Install Sports Hub Kehnu
        </div>
        <div style="color: rgba(255,255,255,0.95); font-size: 0.85rem; text-shadow: 0 1px 2px rgba(0,0,0,0.3);">
          Get quick access to all tournaments
        </div>
      </div>
      <button id="pwa-install-btn" style="
        background: white;
        color: #FF3B3F;
        border: none;
        padding: 10px 20px;
        border-radius: 10px;
        font-weight: 800;
        font-size: 0.9rem;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(0,0,0,0.2);
        flex-shrink: 0;
      ">
        Install
      </button>
      <button id="pwa-dismiss-btn" style="
        background: rgba(255,255,255,0.2);
        color: white;
        border: none;
        padding: 8px;
        border-radius: 8px;
        font-size: 1.2rem;
        cursor: pointer;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      ">
        ✕
      </button>
    </div>
  `;

    document.body.appendChild(installBanner);

    // Install button click
    document.getElementById('pwa-install-btn').addEventListener('click', async () => {
        if (!deferredPrompt) {
            return;
        }

        // Show the install prompt
        deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;

        console.log(`User response to the install prompt: ${outcome}`);

        // Remove the banner
        installBanner.remove();

        // Clear the deferredPrompt
        deferredPrompt = null;
    });

    // Dismiss button click
    document.getElementById('pwa-dismiss-btn').addEventListener('click', () => {
        installBanner.remove();
        localStorage.setItem('pwaInstallDismissed', 'true');
    });
}

// Listen for app installed event
window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    // Clear the deferredPrompt
    deferredPrompt = null;
    // Remove banner if still visible
    const banner = document.getElementById('pwa-install-banner');
    if (banner) {
        banner.remove();
    }
});

// Add gradient animation keyframes if not already present
if (!document.querySelector('#pwa-gradient-animation')) {
    const style = document.createElement('style');
    style.id = 'pwa-gradient-animation';
    style.textContent = `
    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
  `;
    document.head.appendChild(style);
}
