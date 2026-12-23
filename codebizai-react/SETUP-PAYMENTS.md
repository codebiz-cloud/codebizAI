# CodeBizAI – Payments setup (one time)

Do these steps once. Start with Razorpay **Test Mode** keys, check everything,
then switch to **Live** keys.

## 1. Firebase service account (lets the backend save plans)

1. Open Firebase console → project **codebizai-23522**.
2. ⚙️ Project settings → **Service accounts** → **Generate new private key**.
3. A `.json` file downloads. Open it and copy **all** the text.
4. Keep this file secret. Never upload it to GitHub.

## 2. Firestore rules

1. Firebase console → **Firestore Database** → **Rules**.
2. Replace everything with the text in `firestore.rules` (in this folder).
3. Click **Publish**.

## 3. Razorpay keys

1. Razorpay dashboard → switch to **Test Mode** (top bar).
2. **Account & Settings → API Keys → Generate key**. Copy *Key Id* and *Key Secret*.

## 4. Razorpay webhook (activates plans even if the customer closes the page)

1. Razorpay dashboard → **Account & Settings → Webhooks → Add new webhook**.
2. Webhook URL: `https://codebizai.onrender.com/api/payment/webhook`
3. Secret: type any long password and note it down.
4. Events: tick **payment.captured** and **order.paid**. Save.

## 5. Render environment variables (backend)

Render → your backend service → **Environment** → add:

| Key | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_JSON` | full text of the JSON file from step 1 |
| `RAZORPAY_KEY_ID` | Key Id from step 3 |
| `RAZORPAY_KEY_SECRET` | Key Secret from step 3 |
| `RAZORPAY_WEBHOOK_SECRET` | the secret you typed in step 4 |
| `COURSE_CONTENT_KEY` | the key that unlocks the course lessons (keep it private) |
| `GEMINI_API_KEY` | (already set) |

Save → Render restarts the backend. In the logs you should **not** see
"FIREBASE_SERVICE_ACCOUNT_JSON is missing".

## 6. Test a payment

1. Open the website → **Pricing** → **Buy Basic**.
2. In the Razorpay window choose UPI and use the test UPI id `success@razorpay`.
3. You should see "Payment successful". Snap & Sell now shows **Basic plan · 20 left**.

## 7. Go live

1. Complete Razorpay KYC so the account is activated.
2. Switch Razorpay to **Live Mode**, generate live keys, create the webhook again
   in Live Mode, and replace the three Razorpay values in Render.

## Courses

Names and prices live in `server/courses.js`. The lessons are in
`server/content/courses.enc`, encrypted because this repository is public.
Never commit the readable lessons or the key. Until `COURSE_CONTENT_KEY` is set
in Render, the Courses page shows but nobody can pay.

After refunding a course in Razorpay, close access by hand: Firestore →
`courseAccess` → the user's id → remove the course from `bought`.

## Plans

Prices and limits live in `server/plans.js` (one place). The website reads them
from the backend automatically.

| Plan | Price | Days | Snap & Sell per day |
|---|---|---|---|
| Free | ₹0 | – | 3 |
| Basic | ₹29 | 7 | 20 |
| Pro | ₹199 | 30 | 50 |
| Business | ₹499 | 30 | 200 |
