const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./database');
const plannerModel = require('./models/planner');
const plannerRouter = require('./routes/planner');
const logsRouter = require('./routes/logs');

// 🔧 Server config
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

const app = express();
app.use(cors());
app.use(express.json());

// 🧠 Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// 🔹 Users API
app.get('/api/users', (req, res) => {
  res.json(db.users.getAll());
});
app.post('/api/users', (req, res) => {
  const userData = req.body || {};
  if (!userData.name || !userData.email) {
    return res.status(400).json({ error: 'Missing name or email' });
  }
  const newUser = db.users.create(userData);
  if (!newUser) return res.status(500).json({ error: 'Could not create user' });
  res.status(201).json(newUser);
});

// 🔹 Contact messages
app.post('/api/contact', (req, res) => {
  const messageData = req.body || {};
  if (!messageData.name || !messageData.email || !messageData.message) {
    return res.status(400).json({ error: 'Missing name, email or message' });
  }
  const newMessage = db.messages.create(messageData);
  if (!newMessage) return res.status(500).json({ error: 'Could not save message' });
  res.status(201).json({ message: 'Message saved!', data: newMessage });
});

// 🔹 Planner router (projects/components)
app.use('/api/planner', plannerRouter);

// 🔹 Logs router (solar/battery/grid usage)
app.use('/api/logs', logsRouter);
const exportRouter = require('./routes/export');
app.use('/api/export', exportRouter);

// 🔹 Simple planner submit endpoint (supports fetch to /api/planner)
app.post('/api/planner', (req, res) => {
  const payload = req.body || {};
  const record = plannerModel.projects.create({
    name: payload.name || `Plan ${new Date().toLocaleString()}`,
    currency: 'INR',
    form: payload,
    createdAt: new Date().toISOString()
  });
  if (!record) return res.status(500).json({ error: 'Could not save planner data' });
  res.status(201).json({ message: 'Saved successfully!', data: record });
});

// 🖥️ Static frontend
app.use(express.static(FRONTEND_DIR));
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api/`);
  console.log(`🖥️ Frontend served from ${FRONTEND_DIR}`);
});