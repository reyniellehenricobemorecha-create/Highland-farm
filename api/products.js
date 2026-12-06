import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  const sql = neon(process.env.POSTGRES_URL);

  if (req.method === 'GET') {
    const rows = await sql`SELECT * FROM products ORDER BY created_at DESC`;
    return res.status(200).json(rows);
  }
  
  if (req.method === 'POST') {
    const { name, description, category, price, quantity, unit, status, image_url } = req.body;
    const rows = await sql`
      INSERT INTO products (name, description, category, price, quantity, unit, status, image_url)
      VALUES (${name}, ${description}, ${category}, ${price}, ${quantity}, ${unit}, ${status}, ${image_url})
      RETURNING *
    `;
    return res.status(201).json(rows[0]);
  }

  if (req.method === 'PUT') {
    const { id, name, description, category, price, quantity, unit, status, image_url } = req.body;
    const rows = await sql`
      UPDATE products 
      SET name = ${name}, description = ${description}, category = ${category}, 
          price = ${price}, quantity = ${quantity}, unit = ${unit}, 
          status = ${status}, image_url = ${image_url}
      WHERE id = ${id}
      RETURNING *
    `;
    return res.status(200).json(rows[0]);
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    await sql`DELETE FROM products WHERE id = ${id}`;
    return res.status(200).json({ success: true });
  }
}
