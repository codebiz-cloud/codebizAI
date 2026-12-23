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
        {BUSINESS.brand} sells short sales and marketing courses for people who run or work in a small business. The courses are
        text lessons with examples, tasks and worksheets. They were prepared with the help of AI
        tools and are general education, not financial or legal advice. We do not promise a
        particular increase in sales. You are responsible for the decisions you make in your own
        business.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>You must give a valid email address and keep your password safe.</li>
        <li>You are responsible for all activity under your account.</li>
        <li>You must be at least 18 years old, or use the service with a parent's or guardian's permission.</li>
      </ul>

      <h2>3. Payments</h2>
      <ul>
        <li>
          Each course has a one-time price in Indian Rupees (INR), shown on the{" "}
          <Link to="/courses">Courses</Link> page. Nothing renews automatically.
        </li>
        <li>The course opens in your account after your payment is confirmed.</li>
        <li>Payments are processed securely by Razorpay. We do not see or store your card or bank details.</li>
        <li>Prices may change in future. A change never affects a course you have already paid for.</li>
        <li>Refunds follow our <Link to="/refund-policy">Refund Policy</Link>.</li>
      </ul>

      <h2>4. Using the courses</h2>
      <p>You may read, save and print the lessons for yourself and the staff of your own business. You agree not to:</p>
      <ul>
        <li>resell, publish or share the lessons outside your business;</li>
        <li>share your login with others;</li>
        <li>try to break, overload or misuse the service.</li>
      </ul>
      <p>We may suspend or close accounts that break these rules.</p>

      <h2>5. Ownership and your information</h2>
      <p>
        The lessons belong to {BUSINESS.brand}. Buying a course gives you the right to use it, not
        to own or resell it. Our <Link to="/privacy">Privacy Policy</Link> explains how we handle
        your information.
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
        courses. Our total liability for any claim is limited to the amount you paid for the
        course concerned.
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
