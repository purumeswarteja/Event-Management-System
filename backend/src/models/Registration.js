import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    ticketTokenHash: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['registered', 'checked_in', 'cancelled'],
      default: 'registered',
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    qrCodeDataUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Unique compound index on userId and eventId to prevent duplicate registrations
registrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });

// Backward compatibility virtuals
registrationSchema.virtual('user').get(function () {
  return this.userId;
}).set(function (val) {
  this.userId = val;
});

registrationSchema.virtual('event').get(function () {
  return this.eventId;
}).set(function (val) {
  this.eventId = val;
});

export const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
