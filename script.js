document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');

    // Firebase Configuration
    const firebaseConfig = {
        apiKey: "AIzaSyB6LpuDnWEm_PLq7zluykAK3Pw_QqRUsQQ",
        authDomain: "sportshubkehnu.firebaseapp.com",
        projectId: "sportshubkehnu",
        storageBucket: "sportshubkehnu.firebasestorage.app",
        messagingSenderId: "380268592626",
        appId: "1:380268592626:web:9b9c91dedfa57fc56cbf6b",
        measurementId: "G-YQ9ZZ68K03"
    };

    // Initialize Firebase
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.firestore();

    // URL Parameter Handling (Pre-fill sport from link)
    const urlParams = new URLSearchParams(window.location.search);
    const sportParam = urlParams.get('sport');
    if (sportParam) {
        const select = document.getElementById('sport');
        if (select) {
            select.value = decodeURIComponent(sportParam);
            // If we have a hash, scroll to it (often handled by browser, but good to ensure)
            if (window.location.hash === '#register') {
                const registerSection = document.getElementById('register');
                if (registerSection) registerSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Get values
            const captainName = document.getElementById('captainName').value;
            const teamName = document.getElementById('teamName').value;
            const phone = document.getElementById('phone').value;
            const sport = document.getElementById('sport').value;

            // Validation
            if (!captainName || !teamName || !phone || !sport) {
                alert('Please fill in all fields');
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Submitting...';

            try {
                const registrationId = "KPL-" + Date.now();

                // Save to Firestore
                await db.collection("registrations").add({
                    registrationId: registrationId,
                    sport: sport,
                    teamName: teamName,
                    captainName: captainName,
                    phone: phone,
                    status: "REGISTERED",
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

                // Construct Message
                const targetNumber = '918899841923'; // Updated number
                const message = `*KPL 2025-26 Registration*%0A%0A` +
                    `*ID:* ${registrationId}%0A` +
                    `*Sport:* ${sport}%0A` +
                    `*Team:* ${teamName}%0A` +
                    `*Captain:* ${captainName}%0A` +
                    `*Phone:* ${phone}%0A` +
                    `*Status:* Registered`;

                // Redirect to WhatsApp
                const waURL = `https://wa.me/${targetNumber}?text=${message}`;
                window.open(waURL, '_blank');

                // Reset form
                form.reset();
                alert("Registration successful! Redirecting to WhatsApp...");

            } catch (error) {
                console.error("Error writing document: ", error);
                alert("Error submitting registration. Please try again.");
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }
        });
    }

    // Deep linking helper
    const joinButtons = document.querySelectorAll('.join-btn');
    joinButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = btn.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
            const sportName = btn.getAttribute('data-sport');
            if (sportName) {
                const select = document.getElementById('sport');
                select.value = sportName;
            }
        });
    });
    // Horizontal Slideshow Logic
    // We wrap this in a function to ensure variables don't leak and reuse names safely
    function initSlideshow() {
        const sliderWrapper = document.querySelector('.slider-wrapper');
        const slides = document.querySelectorAll('.slide');
        const prevBtn = document.querySelector('.prev');
        const nextBtn = document.querySelector('.next');

        let slideIndex = 0;
        let slideInterval;

        // If no slider exists on this page, exit
        if (!sliderWrapper || slides.length === 0) return;

        // Start Auto Slide
        startSlideShow();

        // Button Event Listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                manualSlide(-1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                manualSlide(1);
            });
        }

        function startSlideShow() {
            if (slideInterval) clearInterval(slideInterval);
            slideInterval = setInterval(nextSlide, 2000); // 1 slide per second
        }

        function nextSlide() {
            slideIndex++;
            if (slideIndex >= slides.length) {
                slideIndex = 0;
            }
            updateSlider();
        }

        function manualSlide(n) {
            if (slideInterval) clearInterval(slideInterval);
            slideIndex += n;

            // Loop boundaries
            if (slideIndex >= slides.length) { slideIndex = 0; }
            if (slideIndex < 0) { slideIndex = slides.length - 1; }

            updateSlider();
            startSlideShow(); // Restart auto-slide
        }

        function updateSlider() {
            const offset = -slideIndex * 100;
            sliderWrapper.style.transform = `translateX(${offset}%)`;
        }
    }

    // Call the init function
    initSlideshow();
});
