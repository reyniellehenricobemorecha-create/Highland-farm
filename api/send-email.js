import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, message } = req.body;

    const data = await resend.emails.send({
      // IMPORTANT: For testing, you MUST use onboarding@resend.dev as the "from" address.
      from: 'Farm Inquiries <onboarding@resend.dev>',
      
      // CHANGE THIS TO THE OWNER'S REAL GMAIL ADDRESS
      to: ['owner-email@gmail.com'], 
      
      subject: `New Inquiry from ${name} - Szutowicz Farm`,
      html: `
        <h2>New Inquiry from Website</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}
