// Client-side interactions
document.addEventListener('DOMContentLoaded', () => {
    // 1. Auto-hide alerts after 5 seconds
    const alerts = document.querySelectorAll('.alert');
    if (alerts.length > 0) {
        setTimeout(() => {
            alerts.forEach(alert => {
                alert.style.transition = 'opacity 0.5s ease';
                alert.style.opacity = '0';
                setTimeout(() => alert.style.display = 'none', 500);
            });
        }, 5000);
    }

    // 2. Form submission loading state
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
                if (!form.getAttribute('action').includes('delete')) {
                    // Quick check if there's actual logic, otherwise it will submit
                }
            }
        });
    });

    // 3. Dark mode handler (if needed on client)
    const darkModeCheck = document.getElementById('darkMode');
    if (darkModeCheck) {
        darkModeCheck.addEventListener('change', (e) => {
            // This is handled by the backend on save, but we can toggle classes here for immediate effect
            // if we have a dark-mode class on body.
        });
    }

    // 4. Defensive: Suppress 'Failed to fetch' browser notifications if triggered by background tasks
    window.addEventListener('unhandledrejection', (event) => {
        if (event.reason && event.reason.message && event.reason.message.includes('Failed to fetch')) {
            console.warn('Network request failed silently:', event.reason.message);
            event.preventDefault(); // Stop the generic alert/popup
        }
    });

    console.log('Finance Manager Core JS Initialized');
});
