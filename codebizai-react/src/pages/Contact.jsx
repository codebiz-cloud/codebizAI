import { Link } from "react-router-dom";
import LegalPage from "../components/LegalPage";
import { BUSINESS } from "../business";

function Contact() {
  return (
    <LegalPage title="Contact Us">
      <p>
        Need help with your account, a payment, or a refund? We are happy to help.
      </p>

      <div className="rounded-xl bg-gray-50 border p-5 space-y-2">
        <p><strong>Business:</strong> {BUSINESS.brand}</p>
        <p><strong>Owner:</strong> {BUSINESS.owner}</p>
        <p>
          <strong>Email:</strong> <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
        </p>
        <p><strong>Country:</strong> India</p>
        <p><strong>Reply time:</strong> within 2 working days (Monday–Saturday)</p>
      </div>

      <h2>Payment problems</h2>
      <p>
        If money was taken but your plan did not start, please wait 10 minutes and refresh the
        Pricing page; plans usually start automatically. If it still has not started, email us
        your Razorpay payment ID and we will fix it. See our{" "}
        <Link to="/refund-policy">Refund Policy</Link>.
      </p>
    </LegalPage>
  );
}

export default Contact;
