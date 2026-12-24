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
        <li><strong>Courses:</strong> which courses you bought.</li>
        <li><strong>Payments:</strong> order and payment IDs and amounts from Razorpay. Card, UPI and bank details are handled only by Razorpay and are never received or stored by us.</li>
        <li><strong>Visits:</strong> which pages are opened, the site you came from, your approximate location (country, state, city), and your device type and browser. This is counted with Vercel Web Analytics, which does not use cookies. We use only the totals.</li>
      </ul>
      <p>
        If you used our earlier AI tools (chat and Snap &amp; Sell), your saved messages, generated
        text, plan and usage details stay in your account until you ask us to delete them. Those
        tools are switched off now.
      </p>

      <h2>2. How we use it</h2>
      <ul>
        <li>To open the courses you bought.</li>
        <li>To confirm payments and handle refunds.</li>
        <li>To see how many people visit and which pages are useful.</li>
        <li>To prevent abuse and keep the service secure.</li>
        <li>To reply when you contact us.</li>
      </ul>
      <p>We do not sell your information and do not show third-party advertising.</p>

      <h2>3. Service providers</h2>
      <p>We use trusted providers that process data on our behalf:</p>
      <ul>
        <li><strong>Google Firebase</strong> – login and database (data stored in India, asia-south1).</li>
        <li><strong>Razorpay</strong> – payment processing.</li>
        <li><strong>Vercel and Render</strong> – website and server hosting, and visit counts (Vercel).</li>
      </ul>

      <h2>4. Security</h2>
      <p>
        Data is sent over encrypted connections (HTTPS). Each user can access only their own data,
        and course access and payments can be changed only by our server.
      </p>

      <h2>5. Keeping and deleting data</h2>
      <p>
        We keep your account data while your account is active. You can ask us to delete your
        account and data at any time by emailing{" "}
        <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> from your registered email.
        Payment records may be kept as required by Indian tax and accounting laws.
      </p>

      <h2>6. Children</h2>
      <p>The service is meant for people who sell or run a small business and is not directed at children under 13.</p>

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
