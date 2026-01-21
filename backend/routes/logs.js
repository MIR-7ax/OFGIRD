const express = require('express');
const router = express.Router();
const logs = require('../models/logs');

// List recent logs
router.get('/', (req, res) => {
  const limit = parseInt(req.query.limit || '100', 10);
  const lim = isNaN(limit) ? 100 : limit;
  console.log('[logs] GET /api/logs limit=', lim);
  logs.getAll(lim)
    .then((items) => {
      console.log('[logs] getAll returned', Array.isArray(items) ? items.length : typeof items);
      res.json(items);
    })
    .catch((err) => {
      console.error('[logs] Error fetching logs (falling back to JSON):', err);
      try {
        const items = logs.getAllJson(lim);
        console.log('[logs] fallback getAllJson returned', Array.isArray(items) ? items.length : typeof items);
        res.json(items);
      } catch (e) {
        console.error('[logs] Fallback fetch logs failed:', e);
        res.status(500).json({ error: 'Failed to fetch logs' });
      }
    });
});

// Create a new log entry
router.post('/', (req, res) => {
  const { timestamp, solar, grid, battery } = req.body || {};
  console.log('[logs] POST /api/logs body=', { timestamp, solar, grid, battery });
  if (solar === undefined && grid === undefined && battery === undefined) {
    return res.status(400).json({ error: 'Provide solar, grid or battery values' });
  }
  logs.create({ timestamp, solar, grid, battery })
    .then((created) => {
      console.log('[logs] create returned id=', created && created.id);
      res.status(201).json(created);
    })
    .catch((err) => {
      console.error('[logs] Error creating log (falling back to JSON):', err);
      try {
        const created = logs.createJson({ timestamp, solar, grid, battery });
        console.log('[logs] fallback createJson returned id=', created && created.id);
        res.status(201).json(created);
      } catch (e) {
        console.error('[logs] Fallback create log failed:', e);
        res.status(500).json({ error: 'Failed to save log entry' });
      }
    });
});

// Delete all log entries
router.delete('/', (req, res) => {
  console.log('[logs] DELETE /api/logs (clear all)');
  logs.clear()
    .then((result) => {
      console.log('[logs] clear result', result);
      res.json({ message: 'All logs cleared', result });
    })
    .catch((err) => {
      console.error('[logs] Error clearing logs (falling back to JSON):', err);
      try {
        const result = logs.clearJson();
        console.log('[logs] fallback clearJson result', result);
        res.json({ message: 'All logs cleared (fallback)', result });
      } catch (e) {
        console.error('[logs] Fallback clear logs failed:', e);
        res.status(500).json({ error: 'Failed to clear logs' });
      }
    });
});

module.exports = router;