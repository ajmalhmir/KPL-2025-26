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

// Handle registration form submission
document.getElementById('registrationForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const teamName = document.getElementById('teamName').value;
    const player1Name = document.getElementById('player1Name').value;
    const player1Phone = document.getElementById('player1Phone').value;
    const player2Name = document.getElementById('player2Name').value;
    const player2Phone = document.getElementById('player2Phone').value;

    const submitBtn = document.querySelector('.sticky-footer-container button');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<ion-icon name="hourglass-outline"></ion-icon> Submitting...';

    try {
        // Generate registration ID
        const registrationId = "LUDO-" + Date.now();

        // Save to Firestore
        await db.collection("registrations").add({
            registrationId: registrationId,
            sport: "Ludo King",
            tournament: "Ludo King Tournament",
            teamName: teamName,
            player1Name: player1Name,
            player1Phone: player1Phone,
            player2Name: player2Name,
            player2Phone: player2Phone,
            status: "REGISTERED",
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        // Create WhatsApp message with enhanced format
        const message = '🎲 *LUDO KING TOURNAMENT*\n' +
            '━━━━━━━━━━━━━━━━━━━━\n\n' +
            '📋 *TEAM REGISTRATION*\n\n' +
            '🆔 *Registration ID:* ' + registrationId + '\n\n' +
            '👥 *Team Details:*\n' +
            '- Team Name: ' + teamName + '\n\n' +
            '👤 *Player 1:*\n' +
            '- Name: ' + player1Name + '\n' +
            '- Contact: ' + player1Phone + '\n\n' +
            '👤 *Player 2:*\n' +
            '- Name: ' + player2Name + '\n' +
            '- Contact: ' + player2Phone + '\n\n' +
            '💰 *Entry Fee:* ₹200\n' +
            '🏆 *Winner Prize:* ₹1,200\n' +
            '🥈 *Runner Up:* ₹600\n\n' +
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
