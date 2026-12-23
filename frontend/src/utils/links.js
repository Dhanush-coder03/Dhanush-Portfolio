// Small helpers for building contact links.
export const mailtoLink = (email, subject = '', body = '') =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const whatsappLink = (number, text = '') =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// Dispatched on window to open the contact form in the finale
export const OPEN_CONTACT_EVENT = 'contact:open';
