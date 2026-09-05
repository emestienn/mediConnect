const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  isBooked: { type: Boolean, default: false },
});

const workingHoursSchema = new mongoose.Schema({
  day: { type: Number, min: 0, max: 6, required: true },
  slots: [slotSchema],
});

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: { type: String, required: true },
    languages: [{ type: String }],
    education: [
      {
        degree: String,
        institution: String,
        year: Number,
      },
    ],
    experience: { type: Number, default: 0 },
    consultationFee: {
      inPerson: { type: Number, default: 0 },
      video: { type: Number, default: 0 },
    },
    consultationType: {
      type: [String],
      enum: ['in-person', 'video', 'both'],
      default: ['video'],
    },
    workingHours: [workingHoursSchema],
    vacationDates: [{ type: Date }],
    bio: { type: String, default: '' },
    licenseNumber: { type: String },
    licenseDocument: { type: String },
    isVerifiedDoctor: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    sosAcceptanceRate: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: false },
    isAvailableForSOS: { type: Boolean, default: false },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    earnings: {
      total: { type: Number, default: 0 },
      thisMonth: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

doctorSchema.index({ specialty: 1, city: 1, country: 1, isVerifiedDoctor: 1, rating: -1 });

module.exports = mongoose.model('Doctor', doctorSchema);
