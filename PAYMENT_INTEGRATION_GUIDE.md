# Paygic Payment System Integration Guide

This guide details how to integrate the Paygic payment gateway into a web application using a client-side polling mechanism. This approach is suitable for static websites or single-page applications where immediate backend Webhooks are not feasible or required.

## ⚠️ Important Prerequisites
Before integrating, ensure you have the following credentials from your Paygic dashboard:

1.  **MID (Merchant ID)**: Your unique merchant identifier (e.g., `CHITCHATZ`).
2.  **Auth Token**: Your JWT authentication token.
    *   *Note: This token effectively acts as an API Key.*

## Integration Architecture
The integration follows a **Poll-Based Workflow**:
1.  **Client** sends a `POST` request to create an order.
2.  **Server** responds with a UPI Intent string and QR Data.
3.  **Client** displays the QR Code and UPI App buttons (PhonePe, GPay, etc.).
4.  **Client** enters a "Polling Loop", checking the status of the order every 3 seconds.
5.  **User** completes payment on their app.
6.  **Client** detects `SUCCESS` status via the poll network request.
7.  **Client** executes the success logic (e.g., Redirect to WhatsApp).

---

## Technical Implementation

### 1. Configuration Variables
Define your credentials and endpoints clearly at the top of your script.

```javascript
const CONFIG = {
    API_CREATE: "https://server.paygic.in/api/v2/createPaymentRequest",
    API_STATUS: "https://server.paygic.in/api/v2/checkPaymentStatus",
    MID: "YOUR_MERCHANT_ID",      // e.g., "CHITCHATZ"
    TOKEN: "YOUR_JWT_TOKEN"       // Long string starting with eyJ...
};
```

### 2. Initiating Payment
Send a request to generate the payment order.

```javascript
async function initiatePayment(customerDetails) {
    const orderId = "ORDER-" + Date.now(); // Unique ID
    
    const requestBody = {
        mid: CONFIG.MID,
        amount: customerDetails.amount,
        merchantReferenceId: orderId,
        customer_name: customerDetails.name,
        customer_email: customerDetails.email || "guest@example.com",
        customer_mobile: customerDetails.phone,
        redirect_URL: window.location.href, // Required by API but unused in polling flow
        failed_URL: window.location.href
    };

    const response = await fetch(CONFIG.API_CREATE, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "token": CONFIG.TOKEN,              // Check if your version requires 'token'
            "Authorization": `Bearer ${CONFIG.TOKEN}` // Standard 'Bearer' auth
        },
        body: JSON.stringify(requestBody)
    });

    return await response.json(); // Returns QR data and Deep-links
}
```

### 3. Displaying Payment Options
Use the `dynamicQR` field from the response to render a QR code.

```javascript
function displayQR(qrString) {
    // Using a public API to generate QR image from string
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrString)}`;
    document.getElementById('qrContainer').innerHTML = `<img src="${qrImageUrl}" />`;
}
```

### 4. Implementing the Polling Mechanism
This is the most critical part. Triggers a check every 3 seconds until success or timeout.

```javascript
function startPolling(orderId) {
    let attempts = 0;
    const maxAttempts = 40; // Timeout after 2 minutes (40 * 3s)
    
    // Clear any existing poll to avoid duplicates
    if (window.pollInterval) clearInterval(window.pollInterval);

    window.pollInterval = setInterval(async () => {
        attempts++;
        if (attempts >= maxAttempts) {
            clearInterval(window.pollInterval);
            alert("Payment check timed out. Please check manually.");
            return;
        }

        try {
            const response = await fetch(CONFIG.API_STATUS, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "token": CONFIG.TOKEN,
                    "Authorization": `Bearer ${CONFIG.TOKEN}`
                },
                body: JSON.stringify({
                    mid: CONFIG.MID,
                    merchantReferenceId: orderId
                })
            });

            const result = await response.json();
            
            // Check strictly for success flags
            // The API might return status in different nesting depending on version
            const isSuccess = result.status === true || 
                            result.status === 'success' || 
                            (result.data && (result.data.status === "SUCCESS" || result.data.status === "PAID"));

            if (isSuccess) {
                clearInterval(window.pollInterval);
                onPaymentSuccess(result);
            }
        } catch (e) {
            console.error("Poll Error:", e);
        }
    }, 3000); // 3 Seconds
}
```

### 5. Handling Success (Interactive Redirect)
Browser security (Pop-up Blockers) prevents automatic window opening (like WhatsApp) inside an async function like `setInterval`. You **must** require a user click.

**Incorrect Way (Blocked by Browser):**
```javascript
// Inside polling function
if (success) {
    window.open("https://wa.me/..."); // FLAGGED AS POPUP
}
```

**Correct Way (User Action):**
1.  On success detection, update the UI button to Green.
2.  Change button text to "Payment Successful! Click to Continue".
3.  Bind the valid URL to the button click.

```javascript
function onPaymentSuccess(data) {
    const btn = document.getElementById('actionBtn');
    btn.textContent = "Verified! Click to Confirm";
    btn.classList.add('success-mode');
    
    // Remove old listeners and add the final redirect
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', () => {
        window.open(`https://wa.me/91XXXXXXXXXX?text=Payment Verified ID: ${data.data.paygicReferenceId}`, '_blank');
    });
}
```

---

## 🔒 Security Best Practices

### Client-Side Exposure
If you implement this directly in `index.html` or `script.js` (Client Side), your **Auth Token and MID are visible to anyone who views the source code**.

*   **Risk**: Malicious users could potentially create fake orders with your account.
*   **Mitigation**: For production applications handling sensitive volume, use a **Proxy Server**.
    *   **Frontend**: Call `your-website.com/api/pay`
    *   **Backend**: `your-website.com` talks to `server.paygic.in`.
    *   Keep the `AUTH_TOKEN` hidden in your backend environment variables (`.env`).
