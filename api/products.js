import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false }
});

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
      return res.status(200).json(rows);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  
  if (req.method === 'POST') {
    try {
      const { name, description, category, price, quantity, unit, status, image_url } = req.body;
      const { rows } = await pool.query(
        `INSERT INTO products (name, description, category, price, quantity, unit, status, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [name, description, category, price, quantity, unit, status, image_url]
      );
      return res.status(201).json(rows[0]);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { id, name, description, category, price, quantity, unit, status, image_url } = req.body;
      const { rows } = await pool.query(
        `UPDATE products SET name=$1, description=$2, category=$3, price=$4, quantity=$5, unit=$6, status=$7, image_url=$8 WHERE id=$9 RETURNING *`,
        [name, description, category, price, quantity, unit, status, image_url, id]
      );
      return res.status(200).json(rows[0]);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      await pool.query('DELETE FROM products WHERE id = $1', [id]);
      return res.status(200).json({ success: true });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}
