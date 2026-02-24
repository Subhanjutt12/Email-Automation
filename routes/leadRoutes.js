const express = require('express');
const Lead = require('../models/Lead');
const { sendDayZeroEmail } = require('../services/sequenceService');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const existing = await Lead.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Lead already exists.' });
    }

    const lead = await Lead.create({
      name,
      email,
      sequenceDay: 0,
      lastEmailSent: null,
      completed: false,
    });

    await sendDayZeroEmail(lead);

    return res.status(201).json({
      message: 'Lead captured and Day 0 email sent.',
      lead,
    });
  } catch (error) {
    console.error('Create lead failed:', error.message);
    return res.status(500).json({ message: 'Failed to create lead.' });
  }
});

router.post('/:id/unsubscribe', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    lead.unsubscribed = true;
    lead.unsubscribedAt = new Date();
    lead.completed = true;
    await lead.save();

    return res.json({ message: 'You have been unsubscribed.' });
  } catch (error) {
    console.error('Unsubscribe failed:', error.message);
    return res.status(500).json({ message: 'Failed to unsubscribe lead.' });
  }
});

router.post('/:id/purchase', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    lead.purchased = true;
    lead.purchasedAt = new Date();
    lead.completed = true;
    await lead.save();

    return res.json({ message: 'Purchase recorded. Sequence stopped.' });
  } catch (error) {
    console.error('Record purchase failed:', error.message);
    return res.status(500).json({ message: 'Failed to record purchase.' });
  }
});

module.exports = router;
