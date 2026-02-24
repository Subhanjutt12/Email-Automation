const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      index: true,
    },
    sequenceDay: {
      type: Number,
      default: 0,
    },
    lastEmailSent: {
      type: Date,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    unsubscribed: {
      type: Boolean,
      default: false,
      index: true,
    },
    purchased: {
      type: Boolean,
      default: false,
      index: true,
    },
    unsubscribedAt: {
      type: Date,
      default: null,
    },
    purchasedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Lead', leadSchema);
