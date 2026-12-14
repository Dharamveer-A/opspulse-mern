import mongoose from 'mongoose';

export const SERVICE_STATUSES = ['operational', 'degraded', 'outage', 'maintenance'];
export const ENVIRONMENTS = ['production', 'staging', 'development'];

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name must not exceed 80 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    environment: {
      type: String,
      enum: ENVIRONMENTS,
      default: 'production',
    },
    owner: {
      type: String,
      required: [true, 'Owner team or engineer is required'],
      trim: true,
      maxlength: [60, 'Owner must not exceed 60 characters'],
    },
    status: {
      type: String,
      enum: SERVICE_STATUSES,
      default: 'operational',
    },
    uptimePct: {
      type: Number,
      min: 0,
      max: 100,
      default: 99.9,
    },
    latencyMs: {
      type: Number,
      min: 0,
      default: 45,
    },
    repoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [400, 'Description must not exceed 400 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

serviceSchema.index({ environment: 1, status: 1 });

export const Service = mongoose.model('Service', serviceSchema);
