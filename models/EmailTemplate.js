const mongoose = require('mongoose');

const emailTemplateSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema);
