// Sends contact-form enquiries to the site owner's email via SMTP (e.g. Gmail).
// Skips gracefully if SMTP_USER / SMTP_PASS are not configured.
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.SMTP.user || !env.SMTP.pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP.host,
      port: env.SMTP.port,
      secure: env.SMTP.port === 465,
      auth: { user: env.SMTP.user, pass: env.SMTP.pass },
    });
  }
  return transporter;
}

export async function sendContactEmail({ name, email, phone, message }) {
  const tx = getTransporter();
  if (!tx) {
    console.warn('[mail] SMTP_USER/SMTP_PASS not set; saved message to DB only');
    return false;
  }

  await tx.sendMail({
    from: `"Portfolio Contact" <${env.SMTP.user}>`,
    to: env.SMTP.to,
    replyTo: email,
    subject: `Portfolio enquiry from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || '-'}`,
      '',
      'About:',
      message,
    ].join('\n'),
  });
  return true;
}
