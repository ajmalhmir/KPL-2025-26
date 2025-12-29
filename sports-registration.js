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

// Toggle registration form visibility
function toggleRegistrationForm() {
    const formContainer = document.getElementById('registrationFormContainer');
    const chevronIcon = document.getElementById('chevronIcon');

    if (formContainer.style.display === 'none' || formContainer.style.display === '') {
        formContainer.style.display = 'block';
        chevronIcon.setAttribute('name', 'chevron-up-outline');
    } else {
        formContainer.style.display = 'none';
        chevronIcon.setAttribute('name', 'chevron-down-outline');
    }
}

// Handle registration form submission
document.getElementById('registrationForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const teamName = document.getElementById('teamName').value;
    const captainName = document.getElementById('captainName').value;
    const captainPhone = document.getElementById('captainPhone').value;

    // Get sport name from page title
    const pageTitle = document.title;
    const sportName = pageTitle.split(' ')[0]; // Gets first word (Kabaddi, Volleyball, etc.)

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<ion-icon name="hourglass-outline"></ion-icon> Submitting...';

    try {
        // Generate registration ID
        const registrationId = sportName.toUpperCase() + "-S1-" + Date.now();

        // Save to Firestore
        await db.collection("registrations").add({
            registrationId: registrationId,
            sport: sportName,
            season: "Season 1",
            teamName: teamName,
            captainName: captainName,
            phone: captainPhone,
            status: "REGISTERED",
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        // Create WhatsApp message with enhanced format
        const message = '🏏 *KEHNU PREMIER LEAGUE*\n' +
            '━━━━━━━━━━━━━━━━━━━━\n\n' +
            '📋 *' + sportName.toUpperCase() + ' SEASON 1 REGISTRATION*\n\n' +
            '🆔 *Registration ID:* ' + registrationId + '\n\n' +
            '👥 *Team Details:*\n' +
            '- Team Name: ' + teamName + '\n' +
            '- Captain: ' + captainName + '\n' +
            '- Contact: ' + captainPhone + '\n\n' +
            '🌐 Visit: https://sportshubkehnu.online\n' +
            '📱 Join WhatsApp Group: https://chat.whatsapp.com/C0rq0V4Pp5dAMWJ3OnYCwB\n\n' +
            '━━━━━━━━━━━━━━━━━━━━\n' +
            'Sports Hub Kehnu';

        // Encode message for URL
        const encodedMessage = encodeURIComponent(message);

        // WhatsApp URL
        const whatsappURL = 'https://wa.me/918899841923?text=' + encodedMessage;

        // Open WhatsApp
        window.open(whatsappURL, '_blank');

        // Reset form
        this.reset();

        // Show success message
        alert('✅ Registration successful! Data saved to database.\nRedirecting to WhatsApp...');

    } catch (error) {
        console.error("Error saving registration: ", error);
        alert('❌ Error submitting registration. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
});
