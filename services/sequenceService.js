const cron = require('node-cron');
const Lead = require('../models/Lead');
const EmailTemplate = require('../models/EmailTemplate');
const { sendEmail } = require('../utils/emailSender');
const { personalizeTemplate } = require('../utils/templateParser');

const getDaysSinceDate = (date) => {
  const msPerDay = 24 * 60 * 60 * 1000;
  const now = new Date();
  const normalizedNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const input = new Date(date);
  const normalizedInput = new Date(input.getFullYear(), input.getMonth(), input.getDate());
  return Math.floor((normalizedNow - normalizedInput) / msPerDay);
};

const getSortedSequenceDays = async () => {
  const templates = await EmailTemplate.find({}).sort({ day: 1 }).lean();
  return templates.map((template) => template.day);
};

const sendTemplatedEmailForLead = async (lead, template) => {
  const unsubUrl = `${process.env.APP_BASE_URL}/api/leads/${lead._id}/unsubscribe`;
  const personalizedSubject = personalizeTemplate(template.subject, { name: lead.name });
  const personalizedBody = personalizeTemplate(template.content, { name: lead.name });

  const html = `
    <div>
      <p>${personalizedBody}</p>
      <hr />
      <small>
        If you no longer want these emails, <a href="${unsubUrl}">unsubscribe here</a>.
      </small>
    </div>
  `;

  await sendEmail({
    to: lead.email,
    subject: personalizedSubject,
    html,
    text: `${personalizedBody}\n\nUnsubscribe: ${unsubUrl}`,
  });
};

const markAsCompletedIfFinished = async (lead, sequenceDays) => {
  const lastDay = sequenceDays[sequenceDays.length - 1];
  if (lead.sequenceDay >= lastDay) {
    lead.completed = true;
    await lead.save();
  }
};

const sendDayZeroEmail = async (lead) => {
  const dayZeroTemplate = await EmailTemplate.findOne({ day: 0 });
  if (!dayZeroTemplate) {
    throw new Error('Missing Day 0 email template. Seed templates first.');
  }

  await sendTemplatedEmailForLead(lead, dayZeroTemplate);

  lead.sequenceDay = 0;
  lead.lastEmailSent = new Date();
  await lead.save();
};

const processLeadSequence = async (lead, sequenceDays) => {
  if (lead.completed || lead.unsubscribed || lead.purchased || !lead.lastEmailSent) {
    return;
  }

  const currentIndex = sequenceDays.indexOf(lead.sequenceDay);
  if (currentIndex === -1 || currentIndex === sequenceDays.length - 1) {
    await markAsCompletedIfFinished(lead, sequenceDays);
    return;
  }

  const nextDay = sequenceDays[currentIndex + 1];
  const requiredGap = nextDay - lead.sequenceDay;
  const elapsedDays = getDaysSinceDate(lead.lastEmailSent);

  if (elapsedDays < requiredGap) {
    return;
  }

  const template = await EmailTemplate.findOne({ day: nextDay });
  if (!template) {
    console.warn(`Template missing for day ${nextDay}`);
    return;
  }

  await sendTemplatedEmailForLead(lead, template);

  lead.sequenceDay = nextDay;
  lead.lastEmailSent = new Date();

  if (currentIndex + 1 === sequenceDays.length - 1) {
    lead.completed = true;
  }

  await lead.save();
};

const runDailySequenceJob = async () => {
  try {
    const sequenceDays = await getSortedSequenceDays();
    if (!sequenceDays.length) {
      console.warn('No email templates found. Skipping sequence run.');
      return;
    }

    const leads = await Lead.find({
      completed: false,
      unsubscribed: false,
      purchased: false,
    });

    for (const lead of leads) {
      try {
        await processLeadSequence(lead, sequenceDays);
      } catch (error) {
        console.error(`Failed processing lead ${lead.email}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Daily sequence cron job failed:', error.message);
  }
};

const startSequenceCron = () => {
  const expression = process.env.SEQUENCE_CRON || '0 9 * * *';
  cron.schedule(expression, runDailySequenceJob, { timezone: process.env.CRON_TZ || 'UTC' });
  console.log(`Sequence cron started with expression: ${expression}`);
};

module.exports = {
  sendDayZeroEmail,
  runDailySequenceJob,
  startSequenceCron,
};
