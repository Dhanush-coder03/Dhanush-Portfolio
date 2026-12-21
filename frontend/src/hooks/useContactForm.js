import { useCallback, useState } from 'react';
import { hasApi, sendContact } from '../services/api';
import { mailtoLink } from '../utils/links';

const INITIAL_VALUES = { name: '', email: '', phone: '', message: '', website: '' }; // website = honeypot

// Contact form state. Sends to the backend (POST /api/contact, lands in the
// admin inbox). If the API can't be reached, it falls back to opening the
// visitor's mail app with a pre-filled mailto: link, so no message is lost.
export function useContactForm({ email }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | mailto | invalid | limited | error
  const [errorText, setErrorText] = useState('');

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const openMailApp = useCallback(() => {
    if (!email) return setStatus('error');
    const subject = `Portfolio enquiry from ${values.name}`;
    const body = `${values.message}\n\nName: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone}`;
    window.location.href = mailtoLink(email, subject, body);
    setStatus('mailto');
  }, [email, values]);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      if (!hasApi) return openMailApp();

      setStatus('sending');
      setErrorText('');
      try {
        await sendContact(values);
        setStatus('sent');
        setValues(INITIAL_VALUES);
      } catch (err) {
        if (err.status === 400) {
          setStatus('invalid');
          setErrorText(err.details?.map((d) => d.message).join(' · ') || err.message);
        } else if (err.status === 429) {
          setStatus('limited');
          setErrorText(err.message);
        } else {
          openMailApp(); // server unreachable: hand over to the mail app instead
        }
      }
    },
    [values, openMailApp],
  );

  return { values, status, errorText, handleChange, handleSubmit };
}
