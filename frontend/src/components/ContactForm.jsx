import { usePortfolioData } from '../hooks/usePortfolioData';
import { useContactForm } from '../hooks/useContactForm';

const STATUS_TEXT = {
  idle: '',
  sending: 'Sending…',
  sent: 'Thanks! Your message is on its way.',
  mailto: 'Your mail app should open with the message ready to send.',
  error: 'Something went wrong. Please email me directly.',
};

// Small contact form revealed in the finale. Messages go to the admin inbox.
export default function ContactForm() {
  const { person } = usePortfolioData();
  const { values, status, errorText, handleChange, handleSubmit } = useContactForm({ email: person.email });

  return (
    <form id="contact-form" className="cform" onSubmit={handleSubmit}>
      <label>
        <span>Name</span>
        <input name="name" autoComplete="name" required maxLength={120} value={values.name} onChange={handleChange} />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={200} value={values.email} onChange={handleChange} />
      </label>
      <label className="cform__full">
        <span>Phone</span>
        <input name="phone" type="tel" autoComplete="tel" required maxLength={30} value={values.phone} onChange={handleChange} />
      </label>
      <label className="cform__full">
        <span>About</span>
        <textarea name="message" rows="4" required minLength={10} maxLength={5000} value={values.message} onChange={handleChange} />
      </label>
      {/* Honeypot: invisible to people, irresistible to bots. Filled = silently dropped. */}
      <label className="cform__trap" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={handleChange} />
      </label>
      <div className="cform__foot">
        <button type="submit" className="pill pill--glow" disabled={status === 'sending'}>
          Send
        </button>
        <p role="status" aria-live="polite">
          {errorText || STATUS_TEXT[status]}
        </p>
      </div>
    </form>
  );
}
