import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.POSTGRES_URL, ssl: { rejectUnauthorized: false } });

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM site_settings WHERE id = 1');
      // If the table is empty, return an empty object so the frontend doesn't crash
      return res.status(200).json(rows[0] || {});
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  
  if (req.method === 'PUT') {
    const providedPassword = req.headers['x-admin-password'];
    if (!providedPassword || providedPassword !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const { about_text, contact_phone, contact_email, contact_location, contact_facebook, inquiry_email } = req.body;
      
      await pool.query(
        `UPDATE site_settings SET 
          about_text=$1, contact_phone=$2, contact_email=$3, 
          contact_location=$4, contact_facebook=$5, inquiry_email=$6 
         WHERE id=1`,
        [about_text, contact_phone, contact_email, contact_location, contact_facebook, inquiry_email]
      );
      return res.status(200).json({ success: true });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
