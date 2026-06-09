require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3001;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

app.use(express.json());

// Search by name (fuzzy)
app.get('/temple/search', async (req, res) => {
  const q = `%${req.query.q || ''}%`;
  try {
    const result = await pool.query(
      `SELECT id, name, state, city, latitude, longitude, history_summary FROM temples WHERE name ILIKE $1 LIMIT 10`,
      [q]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Search error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get by ID
app.get('/temple/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const result = await pool.query(
      `SELECT id, name, state, city, latitude, longitude, history_summary FROM temples WHERE id = $1`,
      [id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Temple not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get by ID error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Temple API listening at http://localhost:${port}`);
});
