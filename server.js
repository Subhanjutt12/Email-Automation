require('dotenv').config();

const express = require('express');
const connectDB = require('./config/database');
const leadRoutes = require('./routes/leadRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { startSequenceCron } = require('./services/sequenceService');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'email-sequence-automation' });
});

app.use('/api/leads', leadRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  return res.status(500).json({ message: 'Internal Server Error' });
});

const startServer = async () => {
  await connectDB();
  startSequenceCron();

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();
