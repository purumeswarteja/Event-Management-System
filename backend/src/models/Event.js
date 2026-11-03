import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'General',
    },
    banner: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      default: '10:00 AM',
    },
    endTime: {
      type: String,
      required: true,
      default: '05:00 PM',
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      default: 100,
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled', 'completed'],
      default: 'published',
      index: true,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'changes_requested'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    requestedChanges: {
      type: String,
      default: '',
    },
    lastSubmittedAt: {
      type: Date,
      default: Date.now,
    },
    registrationDeadline: {
      type: Date,
      required: true,
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      default: 4.8,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual aliases for compatibility
eventSchema.virtual('organizer').get(function () {
  return this.organizerId;
}).set(function (val) {
  this.organizerId = val;
});

eventSchema.virtual('location').get(function () {
  return this.venue;
}).set(function (val) {
  this.venue = val;
});

eventSchema.virtual('posterUrl').get(function () {
  return this.banner;
}).set(function (val) {
  this.banner = val;
});

// Indexes for fast searching & filtering
eventSchema.index({ approvalStatus: 1, status: 1, visibility: 1, date: 1 });
eventSchema.index({ status: 1, visibility: 1, date: 1 });
eventSchema.index({ organizerId: 1 });
eventSchema.index({ title: 'text', description: 'text', category: 'text' });

export const Event = mongoose.model('Event', eventSchema);
export default Event;
