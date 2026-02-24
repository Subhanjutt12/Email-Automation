const express = require('express');
const Lead = require('../models/Lead');

const router = express.Router();

router.get('/leads', async (_req, res) => {
  try {
    const leads = await Lead.find({}).sort({ createdAt: -1 });
    return res.json({ count: leads.length, leads });
  } catch (error) {
    console.error('Fetch leads failed:', error.message);
    return res.status(500).json({ message: 'Failed to fetch leads.' });
  }
});

module.exports = router;
