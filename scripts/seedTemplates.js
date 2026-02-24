require('dotenv').config();

const connectDB = require('../config/database');
const EmailTemplate = require('../models/EmailTemplate');

const defaultTemplates = [
  {
    day: 0,
    subject: 'Welcome {{name}}! Let\'s start your transformation journey',
    content:
      'Hi {{name}}, welcome to our coaching community. Today we\'ll help you get clarity on your biggest goals.',
  },
  {
    day: 1,
    subject: 'Day 1: Your first coaching action step',
    content: 'Hey {{name}}, here is your first action step: define your top 3 priorities for this week.',
  },
  {
    day: 3,
    subject: 'Day 3: Build consistency with this framework',
    content:
      '{{name}}, consistency beats intensity. Use our 15-minute daily routine to create momentum.',
  },
  {
    day: 5,
    subject: 'Day 5: Common growth blockers and how to overcome them',
    content:
      'Hi {{name}}, today we cover mindset and execution blockers that hold most coaches back.',
  },
  {
    day: 7,
    subject: 'Day 7: Ready for the next level?',
    content:
      '{{name}}, you\'ve completed your first sequence. Book a strategy call to accelerate your results.',
  },
];

const seedTemplates = async () => {
  try {
    await connectDB();

    for (const template of defaultTemplates) {
      await EmailTemplate.updateOne({ day: template.day }, template, { upsert: true });
    }

    console.log('Email templates seeded successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedTemplates();
