const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const db = require('../db');

// ==========================================
// 📡 TELEMETRY, KNOWLEDGE & CONFIG ROUTES
// ==========================================

const { fetchRealTimeStatus } = require('../liveDataService');

// 0. AI Health / Provider Status Check
router.get('/ai-health', (req, res) => {
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;
   const OPENAI_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;
   const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

   res.json({
      groq: { present: !!GROQ_KEY },
      samba: { present: !!SAMBA_KEY },
      openai: { present: !!OPENAI_KEY },
      gemini: { present: !!GEMINI_KEY }
   });
});

// 1. Live Status Aggregator
router.get('/live/:sector', async (req, res) => {
   try {
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      res.set('Surrogate-Control', 'no-store');
      const { sector } = req.params;
      const force = req.query && (req.query.force === '1' || req.query.force === 'true');
      const data = await fetchRealTimeStatus(sector, force);
      res.json(data);
   } catch (err) {
      res.status(500).json({ error: 'Telemetry retrieval failed' });
   }
});

// 2. Temple Knowledge Base
router.get('/temple/knowledge', async (req, res) => {
   try {
      const sector = req.query.sector;
      const templeKnowledge = require('../data/templeKnowledge.json');
      const entries = Array.isArray(templeKnowledge) ? templeKnowledge : (templeKnowledge.templeKnowledge || []);
      
      if (sector) {
         const lower = String(sector).toLowerCase();
         const info = entries.find(e => {
            const id = String(e.id || '').toLowerCase();
            const name = String(e.name || '').toLowerCase();
            return id === lower || id.includes(lower) || name.includes(lower);
         });
         if (!info) return res.status(404).json({ error: 'Sector knowledge not found' });
         return res.json(info);
      }
      return res.json(entries);
   } catch (err) {
      res.status(500).json({ error: 'Knowledge retrieval failed' });
   }
});

// 3. User Profile / Session
router.get('/user/profile', (req, res) => {
   const userProfile = require('../data/userProfile.json');
   res.json(userProfile);
});

// 4. System Configs
router.get('/voice/config', (req, res) => {
   const voiceConfig = require('../data/voiceCommandConfig.json');
   res.json(voiceConfig);
});

router.get('/notifications/config', (req, res) => {
   const notificationTemplates = require('../data/notificationTemplates.json');
   res.json(notificationTemplates);
});

// 5. AI Context Synthesis
router.get('/ai-context', async (req, res) => {
   try {
      const vision = await db.query('SELECT sector, pilgrim_count, log_time FROM vision_logs ORDER BY log_time DESC LIMIT 10');
      const history = await db.query('SELECT temple, date, status FROM history ORDER BY date DESC LIMIT 5');
      const tickets = await db.query('SELECT temple, type, date, time FROM tickets ORDER BY date ASC');

      res.json({
         recent_vision_trends: vision.rows,
         user_pilgrimage_history: history.rows,
         active_permits: tickets.rows,
         system_timestamp: new Date().toISOString()
      });
   } catch (err) {
      res.status(500).json({ error: 'Neural context synthesis failed' });
   }
});

module.exports = router;
