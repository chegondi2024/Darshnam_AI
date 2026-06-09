const express = require('express');
const router = express.Router();
const db = require('../db');

// ==========================================
// 🗄️ POSTGRESQL PERSISTENCE ROUTES
// ==========================================

// 1. Fetch Sacred History
router.get('/history', async (req, res) => {
   try {
      const { rows } = await db.query('SELECT * FROM history ORDER BY date DESC');
      res.json(rows);
   } catch (err) {
      console.error(err);
      console.warn('[DB][FALLBACK] /api/history returning empty array due to DB error');
      return res.json([]);
   }
});

// 2. Log New Visit
router.post('/history', async (req, res) => {
   const { temple, date, status, aura } = req.body;
   try {
      const { rows } = await db.query(
         'INSERT INTO history (temple, date, status, aura) VALUES ($1, $2, $3, $4) RETURNING *',
         [temple, date, status, aura]
      );
      res.status(201).json(rows[0]);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Data Persist Failure' });
   }
});

// 3. Retrieve Mission Permits (Tickets)
router.get('/tickets', async (req, res) => {
   try {
      const { rows } = await db.query('SELECT * FROM tickets ORDER BY date ASC');
      res.json(rows);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Database Retrieval Error' });
   }
});

// 4. Secure New Permit
router.post('/tickets', async (req, res) => {
   const { id, temple, type, date, time } = req.body;
   try {
      const { rows } = await db.query(
         'INSERT INTO tickets (id, temple, type, date, time) VALUES ($1, $2, $3, $4, $5) RETURNING *',
         [id, temple, type, date, time]
      );
      res.status(201).json(rows[0]);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Data Persist Failure' });
   }
});

// 5. Community Posts Service
router.get('/community', async (req, res) => {
   try {
      const { sector } = req.query;
      let query = 'SELECT * FROM community_posts';
      let params = [];
      if (sector) {
         query += ' WHERE sector = $1';
         params.push(sector);
      }
      query += ' ORDER BY created_at DESC LIMIT 50';
      const { rows } = await db.query(query, params);
      res.json(rows);
   } catch (err) {
      console.error(err);
      res.json([
         { id: 1, user: 'Pilgrim_44', sector: 'tirupati', content: 'Crowd at PAC-3 is very light right now!', aura: 'PEACEFUL', created_at: new Date() },
         { id: 2, user: 'Sadhak_01', sector: 'varanasi', content: 'Ganga Aarti was beautiful.', aura: 'SPIRITUAL', created_at: new Date() }
      ]);
   }
});

router.post('/community', async (req, res) => {
   const { user, sector, content, aura } = req.body;
   try {
      const { rows } = await db.query(
         'INSERT INTO community_posts (user_name, sector, content, aura) VALUES ($1, $2, $3, $4) RETURNING *',
         [user, sector, content, aura]
      );
      res.status(201).json(rows[0]);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Post Failure' });
   }
});

// 6. AI Vision Log
router.post('/vision-log', async (req, res) => {
   const { sector, pilgrim_count } = req.body;
   try {
      const { rows } = await db.query(
         'INSERT INTO vision_logs (sector, pilgrim_count) VALUES ($1, $2) RETURNING *',
         [sector, pilgrim_count]
      );
      res.status(201).json(rows[0]);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Vision Data Persist Failure' });
   }
});

// 7. Chat History Persistence
router.get('/ai/history', async (req, res) => {
   const { user_id = 'anonymous' } = req.query;
   try {
      const { rows } = await db.query(
         'SELECT role, content, meta, created_at FROM chat_history WHERE user_id = $1 ORDER BY created_at ASC LIMIT 100',
         [user_id]
      );
      res.json(rows);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'History Retrieval Failure' });
   }
});

router.post('/ai/history', async (req, res) => {
   const { user_id = 'anonymous', role, content, meta } = req.body;
   try {
      const { rows } = await db.query(
         'INSERT INTO chat_history (user_id, role, content, meta) VALUES ($1, $2, $3, $4) RETURNING *',
         [user_id, role, content, JSON.stringify(meta)]
      );
      res.status(201).json(rows[0]);
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Chat Persistence Failure' });
   }
});

router.delete('/ai/history', async (req, res) => {
   const { user_id = 'anonymous' } = req.query;
   try {
      await db.query('DELETE FROM chat_history WHERE user_id = $1', [user_id]);
      res.json({ ok: true });
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'History Purge Failure' });
   }
});

module.exports = router;
