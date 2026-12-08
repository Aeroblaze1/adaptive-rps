const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Session = require('./models/Session');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

let dbConnected = false;

app.use(express.json());

async function connectDB() {
  if (!MONGODB_URI) {
    console.log('[server] MONGODB_URI not set — running without persistence.');
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    dbConnected = true;
    console.log('[server] Connected to MongoDB.');
  } catch (err) {
    dbConnected = false;
    console.warn('[server] MongoDB connection failed — skipping saves:', err.message);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, dbConnected });
});

app.post('/api/sessions', async (req, res) => {
  const { mode, rounds, accuracy, counts, selfReport, awarenessScore } = req.body || {};

  if (!['active', 'passive'].includes(mode) || typeof rounds !== 'number' || typeof accuracy !== 'number' || !Array.isArray(counts)) {
    return res.status(400).json({ error: 'Invalid session payload' });
  }

  if (!dbConnected || mongoose.connection.readyState !== 1) {
    return res.status(200).json({ saved: false, reason: 'Database not configured' });
  }

  try {
    const doc = await Session.create({
      mode,
      rounds,
      accuracy,
      counts,
      ...(Array.isArray(selfReport) ? { selfReport } : {}),
      ...(typeof awarenessScore === 'number' ? { awarenessScore } : {}),
    });
    return res.status(201).json({ saved: true, id: doc._id });
  } catch (err) {
    console.error('[server] Failed to save session:', err.message);
    return res.status(500).json({ error: 'Failed to save session' });
  }
});

app.get('/api/stats', async (_req, res) => {
  const empty = {
    active: { sessions: 0, avgAccuracy: 0 },
    passive: { sessions: 0, avgAccuracy: 0 },
    dbConnected: false,
  };

  if (!dbConnected || mongoose.connection.readyState !== 1) {
    return res.json(empty);
  }

  try {
    const grouped = await Session.aggregate([
      {
        $group: {
          _id: '$mode',
          sessions: { $sum: 1 },
          avgAccuracy: { $avg: '$accuracy' },
        },
      },
    ]);

    const result = {
      active: { sessions: 0, avgAccuracy: 0 },
      passive: { sessions: 0, avgAccuracy: 0 },
      dbConnected: true,
    };

    for (const row of grouped) {
      if (row._id === 'active' || row._id === 'passive') {
        result[row._id] = {
          sessions: row.sessions,
          avgAccuracy: Number((row.avgAccuracy || 0).toFixed(1)),
        };
      }
    }

    return res.json(result);
  } catch (err) {
    console.error('[server] Failed to fetch stats:', err.message);
    return res.json(empty);
  }
});

// Serve built React app in production (or whenever client/dist exists)
const distDir = path.resolve(__dirname, '../client/dist');
const indexFile = path.join(distDir, 'index.html');

if (process.env.NODE_ENV === 'production' || fs.existsSync(indexFile)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    return res.sendFile(indexFile);
  });
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] Adaptive RPS listening on http://localhost:${PORT}`);
  });
});
