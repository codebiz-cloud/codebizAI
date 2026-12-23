import LegalPage from "../components/LegalPage";
import { BUSINESS } from "../business";

function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains what information {BUSINESS.brand} ({BUSINESS.website}) collects,
        why, and how it is protected. {BUSINESS.brand} is operated by {BUSINESS.owner}, India.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><strong>Account:</strong> your email address and an encrypted login (managed by Google Firebase Authentication). We never see your password.</li>
        <li><strong>Chat messages:</strong> messages you send to the AI Business Partner and its replies, saved so you can see your history.</li>
        <li><strong>Snap &amp; Sell:</strong> the product photo you upload and the details you type (price, shop name, notes). The photo is sent to the AI to create your sales kit and is <strong>not stored</strong> by us. The generated text is saved to your account.</li>
        <li><strong>Plan and usage:</strong> your current plan, its end date, how many tools you used today, and which courses you bought.</li>
        <li><strong>Payments:</strong> order and payment IDs and amounts from Razorpay. Card, UPI and bank details are handled only by Razorpay and are never received or stored by us.</li>
      </ul>

      <h2>2. How we use it</h2>
      <ul>
        <li>To provide the AI tools and show your history.</li>
        <li>To activate paid plans and apply daily limits.</li>
        <li>To prevent abuse and keep the service secure.</li>
        <li>To reply when you contact us.</li>
      </ul>
      <p>We do not sell your information and do not show third-party advertising.</p>

      <h2>3. Service providers</h2>
      <p>We use trusted providers that process data on our behalf:</p>
      <ul>
        <li><strong>Google Firebase</strong> – login and database (data stored in India, asia-south1).</li>
        <li><strong>Google Gemini API</strong> – processes your messages and photos to generate AI responses.</li>
        <li><strong>Razorpay</strong> – payment processing.</li>
        <li><strong>Vercel and Render</strong> – website and server hosting.</li>
      </ul>

      <h2>4. Security</h2>
      <p>
        Data is sent over encrypted connections (HTTPS). Each user can access only their own data,
        and plans and payments can be changed only by our server.
      </p>

      <h2>5. Keeping and deleting data</h2>
      <p>
        We keep your account data while your account is active. You can ask us to delete your
        account and data at any time by emailing{" "}
        <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> from your registered email.
        Payment records may be kept as required by Indian tax and accounting laws.
      </p>

      <h2>6. Children</h2>
      <p>The service is meant for business owners and is not directed at children under 13.</p>

      <h2>7. Changes</h2>
      <p>If we change this policy, we will update the date at the top of this page.</p>

      <h2>8. Contact</h2>
      <p>
        Privacy questions or requests: <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.
      </p>
    </LegalPage>
  );
}

export default Privacy;
