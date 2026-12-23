import LegalPage from "../components/LegalPage";
import { BUSINESS } from "../business";

function RefundPolicy() {
  return (
    <LegalPage title="Refund & Cancellation Policy">
      <p>
        {BUSINESS.brand} sells digital courses. A course opens in your account after your payment
        is confirmed. No physical goods are shipped.
      </p>

      <h2>1. Cancellation</h2>
      <p>
        A course is a one-time payment. It does <strong>not</strong> renew, so there is nothing to
        cancel.
      </p>

      <h2>2. When you can get a refund</h2>
      <ul>
        <li>
          <strong>Within 7 days:</strong> you can ask for a full refund within 7 days of payment,
          even if you have read the lessons.
        </li>
        <li>
          <strong>Course did not open:</strong> if money was taken but your course did not open, we
          will open it or give you a full refund.
        </li>
        <li>
          <strong>Charged twice:</strong> you get a full refund of the extra payment.
        </li>
      </ul>
      <p>When we refund a course, we close access to it.</p>

      <h2>3. When refunds are not given</h2>
      <p>
        More than 7 days after payment, unless the course did not open or you were charged twice.
      </p>

      <h2>4. How to request a refund</h2>
      <p>
        Email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> from your registered
        email with your payment ID (shown in the Razorpay receipt). We reply within 2 working days.
      </p>

      <h2>5. Refund timeline</h2>
      <p>
        Approved refunds are sent through Razorpay to your original payment method (UPI, card or
        bank) within <strong>5–7 working days</strong>. Your bank may take a few extra days to
        show it.
      </p>

      <h2>6. Earlier plans</h2>
      <p>
        We no longer sell the Basic, Pro and Business plans. If you bought one and it has not
        ended, email us and we will refund the unused part.
      </p>
    </LegalPage>
  );
}

export default RefundPolicy;
