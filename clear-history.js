// Clear browser history on page load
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

    // Clear session storage
    sessionStorage.clear();

    // Optional: Clear local storage (uncomment if needed)
    // localStorage.clear();
});

// Prevent caching
window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});
