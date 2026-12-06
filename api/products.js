import { sql } from '@vercel/postgres';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { rows } = await sql`SELECT * FROM products ORDER BY created_at DESC`;
    return res.status(200).json(rows);
  }
  
  if (req.method === 'POST') {
    const { name, description, category, price, quantity, unit, status, image_url } = req.body;
    const { rows } = await sql`
      INSERT INTO products (name, description, category, price, quantity, unit, status, image_url)
      VALUES (${name}, ${description}, ${category}, ${price}, ${quantity}, ${unit}, ${status}, ${image_url})
      RETURNING *
    `;
    return res.status(201).json(rows[0]);
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    await sql`DELETE FROM products WHERE id = ${id}`;
    return res.status(200).json({ success: true });
  }
}
