const mongoose = require('mongoose');

const sosRequestSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    symptoms: { type: String, required: true },
    urgencyLevel: {
      type: String,
      enum: ['moderate', 'severe', 'critical'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'completed', 'expired'],
      default: 'pending',
    },
    acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
    notifiedDoctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' }],
    location: {
      country: { type: String },
      city: { type: String },
    },
    acceptedAt: { type: Date },
    completedAt: { type: Date },
    videoRoomId: { type: String, default: '' },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

sosRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('SOSRequest', sosRequestSchema);
