import { Link } from "react-router-dom";
import LegalPage from "../components/LegalPage";
import { BUSINESS } from "../business";

function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms apply to your use of {BUSINESS.brand} ({BUSINESS.website}), an online
        service operated by {BUSINESS.owner} from India. By creating an account or using the
        service, you agree to these terms.
      </p>

      <h2>1. The service</h2>
      <p>
        {BUSINESS.brand} sells short sales and marketing courses for small shops. The AI
        chat assistant and "Snap &amp; Sell" tools are switched off at present. You are responsible
        for the decisions you make in your own business.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>You must give a valid email address and keep your password safe.</li>
        <li>You are responsible for all activity under your account.</li>
        <li>You must be at least 18 years old, or use the service with a parent's or guardian's permission.</li>
      </ul>

      <h2>3. Plans and payments</h2>
      <ul>
        <li>
          The Basic, Pro and Business plans are no longer sold. If you bought one and it has not
          ended, email us for a refund of the unused part.
        </li>
        <li>Payments are one-time, in Indian Rupees (INR). Nothing renews automatically.</li>
        <li>
          <Link to="/courses">Courses</Link> are text lessons for a one-time price. They were
          prepared with the help of AI tools and are general education. We do not promise a
          particular increase in sales. You may read, save and print them for yourself and the
          staff of your own shop, but not resell or publish them.
        </li>
        <li>Payments are processed securely by Razorpay. We do not see or store your card or bank details.</li>
        <li>Prices may change in future. A change never affects a course you have already paid for.</li>
        <li>Refunds follow our <Link to="/refund-policy">Refund Policy</Link>.</li>
      </ul>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>upload photos or text that you do not have the right to use;</li>
        <li>create content that is illegal, misleading, hateful, or that infringes others' rights;</li>
        <li>sell fake, banned or unsafe products using content from the service;</li>
        <li>try to break, overload, copy or misuse the service or get around its limits.</li>
      </ul>
      <p>We may suspend or close accounts that break these rules.</p>

      <h2>5. Your content</h2>
      <p>
        You keep ownership of the photos and text you provide and of the content generated for
        you. You give us permission to process them only to provide the service to you. See our{" "}
        <Link to="/privacy">Privacy Policy</Link> for details.
      </p>

      <h2>6. Availability</h2>
      <p>
        We work to keep the service available but do not promise it will always be available or
        error-free. Features may change or be improved over time.
      </p>

      <h2>7. Limitation of liability</h2>
      <p>
        The service is provided "as is". To the extent allowed by law, {BUSINESS.brand} is not
        liable for indirect losses, lost profits or business losses arising from use of the
        service or of AI-generated content. Our total liability for any claim is limited to the
        amount you paid us in the 30 days before the claim.
      </p>

      <h2>8. Governing law</h2>
      <p>These terms are governed by the laws of India.</p>

      <h2>9. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.
      </p>
    </LegalPage>
  );
}

export default Terms;
