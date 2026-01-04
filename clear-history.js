// Clear all browser stored data on page load
window.addEventListener('load', function () {
    // Replace current history state to prevent back navigation
    if (window.history && window.history.pushState) {
        // Clear the history by replacing it with current page
        window.history.pushState(null, null, window.location.href);

        // Prevent back button
        window.addEventListener('popstate', function () {
            window.history.pushState(null, null, window.location.href);
        });
    }

    // Clear all session storage
    sessionStorage.clear();

    // Clear all local storage
    localStorage.clear();

    // Clear all cookies
    document.cookie.split(";").forEach(function (c) {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    // Clear cache if supported
    if ('caches' in window) {
        caches.keys().then(function (names) {
            for (let name of names) {
                caches.delete(name);
            }
        });
    }

    console.log('✅ Browser data cleared on page load');
});

// Prevent caching - force reload from server
window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

// Add cache control meta tags dynamically
(function () {
    const meta1 = document.createElement('meta');
    meta1.httpEquiv = 'Cache-Control';
    meta1.content = 'no-cache, no-store, must-revalidate';

    const meta2 = document.createElement('meta');
    meta2.httpEquiv = 'Pragma';
    meta2.content = 'no-cache';

    const meta3 = document.createElement('meta');
    meta3.httpEquiv = 'Expires';
    meta3.content = '0';

    if (document.head) {
        document.head.appendChild(meta1);
        document.head.appendChild(meta2);
        document.head.appendChild(meta3);
    }
})();
