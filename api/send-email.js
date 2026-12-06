import { Resend } from 'resend';
import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.POSTGRES_URL, ssl: { rejectUnauthorized: false } });
const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, email, message } = req.body;

    // 1. Get the email from the database
    const { rows } = await pool.query('SELECT inquiry_email FROM site_settings WHERE id = 1');
    const ownerEmail = rows[0]?.inquiry_email;

    if (!ownerEmail) {
      return res.status(400).json({ error: 'No inquiry email set in Admin Settings.' });
    }

    // 2. Send the email
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [ownerEmail], 
      subject: `New Inquiry from ${name}`,
      html: `
        <h2>New Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Customer Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}
