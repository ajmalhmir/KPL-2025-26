# KPL 2025-26 Payment & Registration System Documentation

This document explains the technical implementation of the registration and payment system for the KPL 2025-26 tournament website.

## 1. System Overview

The system allows users to:
1.  Fill out a team registration form (Sport, Team Name, Captain Name, Phone).
2.  Pay a registration fee via UPI (using Paygic Gateway).
3.  Upon successful payment, automatically verify the status.
4.  Redirect the user to WhatsApp with a pre-filled message containing all registration and payment details.

## 2. Payment Flow (User Journey)

1.  **Form Submission**: User enters details and clicks "Pay & Register".
2.  **Payment Initiation**: A modal opens, displaying a QR code and UPI app links (PhonePe, Paytm, GPay).
3.  **Payment Verification (Auto-Polling)**:
    *   The website automatically checks the payment status in the background every 3 seconds.
    *   The user does *not* need to click anything while this happens.
4.  **Success State**:
    *   Once the system detects the payment is "SUCCESS" or "PAID", the "Verifying..." button turns **Green**.
    *   The button text changes to **"Payment Success! Scan to Send →"**.
5.  **Final Confirmation**:
    *   The user clicks the Green button.
    *   WhatsApp opens with the team details and the verified Order ID.

## 3. Technical Implementation

### A. API Configuration
We use **Paygic** as the payment aggregator.

*   **API Base URL**: `https://server.paygic.in/api/v2`
*   **Merchant ID (MID)**: `CHITCHATZ`
*   **Auth Token**: JWT Token provided in the script.

### B. Step 1: Create Payment Request
When the form is submitted, a `POST` request is sent to `/createPaymentRequest`.

**Request Body:**
```json
{
  "mid": "CHITCHATZ",
  "amount": 3,
  "merchantReferenceId": "KPL-[timestamp]",
  "customer_name": "...",
  "customer_mobile": "...",
  "redirect_URL": "[current_page_url]",
  "failed_URL": "[current_page_url]"
}
```

**Headers:**
To ensure reliability, we send the token in multiple headers:
*   `token`: [JWT]
*   `Authorization`: Bearer [JWT] 

### C. Step 2: Display QR Code
The API returns a `dynamicQR` string. We generate a QR code image using a public API:
`https://api.qrserver.com/v1/create-qr-code/?data=[dynamicQR]`

### D. Step 3: Verify Payment (Polling)
This is the critical part. We do **not** rely on the user coming back to a specific URL (webhook). Instead, the frontend actively asks the server "Is it paid yet?"

*   **Function**: `startPolling(orderId)`
*   **Interval**: Runs every 3 seconds.
*   **Timeout**: Stops after 40 attempts (~2 minutes) to save resources.
*   **Endpoint**: `/checkPaymentStatus` (POST)
*   **Success Condition**:
    The code considers the payment successful if the API returns:
    ```javascript
    result.status === true || 
    result.status === 'success' || 
    (result.data && (result.data.status === "SUCCESS" || result.data.status === "PAID"))
    ```

### E. Step 4: WhatsApp Redirect
Once confirmed, we rely on a **Manual User Click** to open WhatsApp.
*   **Why Manual?** Browsers block "automatic" popups (like `window.open`) if they happen without a direct user click. By making the button turn Green and waiting for the user to click it, we guarantee 100% delivery of the WhatsApp message.

**Message Format:**
```
*KPL 2025-26 Registration*
*Sport:* Cricket T10
*Team:* Royal Strikers
...
*Order Ref:* KPL-178...
*Paygic Ref:* ...
Payment Verified.
```

## 4. Troubleshooting

*   **"Payment check timed out"**: If the user takes longer than 2 minutes to pay, the polling stops. They can click "Check Payment Status" manually to restart the check.
*   **QR Code not loading**: Ensure the `api.qrserver.com` service is reachable.
*   **WhatsApp not opening**: Ensure the user has WhatsApp installed (mobile) or is logged into WhatsApp Web (desktop).

## 5. Files
*   `index.html`: Contains the Modal HTML structure.
*   `script.js`: Contains all the logic (API calls, Polling, WhatsApp construction).
*   `style.css`: Contains styles for the Modal and Loader.
