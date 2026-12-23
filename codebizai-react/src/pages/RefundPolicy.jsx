import LegalPage from "../components/LegalPage";
import { BUSINESS } from "../business";

function RefundPolicy() {
  return (
    <LegalPage title="Refund & Cancellation Policy">
      <p>
        {BUSINESS.brand} sells digital courses that open after payment is confirmed. No physical
        goods are shipped. The Basic, Pro and Business plans are no longer sold. If you bought one
        and it has not ended, email us and we will refund the unused part.
      </p>

      <h2>1. Cancellation</h2>
      <p>
        Plans are one-time payments and do <strong>not</strong> renew automatically, so there is
        nothing to cancel. Your plan simply ends on its end date, and your account returns to the
        Free plan.
      </p>

      <h2>2. When you can get a refund</h2>
      <ul>
        <li>
          <strong>Double or failed payment:</strong> if money was taken but your plan did not
          start, or you were charged twice, you get a full refund of the extra or failed amount.
        </li>
        <li>
          <strong>Unused plan:</strong> if you request a refund within <strong>48 hours</strong> of
          payment and have not used any paid-plan features (no Snap &amp; Sell kits beyond the
          Free limit), you get a full refund.
        </li>
        <li>
          <strong>Service not working:</strong> if a technical problem on our side stops you from
          using the service for most of your plan period, we will refund the unused part or extend
          your plan, as you prefer.
        </li>
      </ul>

      <p>
        <strong>Courses:</strong> you can ask for a full refund within <strong>7 days</strong> of
        payment. We close access to the course when we refund it.
      </p>

      <h2>3. When refunds are not given</h2>
      <ul>
        <li>After a plan has been used, except in the cases above.</li>
        <li>For a course, more than 7 days after payment, unless you could not open it.</li>
        <li>Because you are unhappy with AI-generated wording, which you can regenerate or edit.</li>
        <li>After the plan has ended.</li>
      </ul>

      <h2>4. How to request a refund</h2>
      <p>
        Email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> from your registered
        email with your payment ID (shown in the Razorpay receipt) and the reason. We reply within
        2 working days.
      </p>

      <h2>5. Refund timeline</h2>
      <p>
        Approved refunds are sent through Razorpay to your original payment method (UPI, card or
        bank) within <strong>5–7 working days</strong>. Your bank may take a few extra days to
        show it.
      </p>
    </LegalPage>
  );
}

export default RefundPolicy;
