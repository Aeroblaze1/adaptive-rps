const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  mode: {
    type: String,
    enum: ['active', 'passive'],
    required: true,
  },
  rounds: {
    type: Number,
    required: true,
    min: 1,
  },
  accuracy: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  counts: {
    type: [[Number]],
    required: true,
  },
  selfReport: {
    type: [Number],
    default: undefined,
  },
  awarenessScore: {
    type: Number,
    min: 0,
    max: 3,
    default: undefined,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Session', sessionSchema);
