import mongoose, { Document, Schema } from 'mongoose';
import { BRIEF_STATUS } from '../config/constants';
import { env } from '../config/env';

export interface IProjectBrief extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: string;
  prompt?: string;
  metadata?: Record<string, unknown>;
  isDraft: boolean;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const projectBriefSchema = new Schema<IProjectBrief>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(BRIEF_STATUS),
      default: BRIEF_STATUS.DRAFT,
      index: true,
    },
    prompt: {
      type: String,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    isDraft: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

projectBriefSchema.index({ userId: 1, createdAt: -1 });
projectBriefSchema.index({ status: 1, createdAt: -1 });

projectBriefSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { isDraft: true },
  }
);

projectBriefSchema.pre('save', function (next) {
  if (this.isNew && this.isDraft && !this.expiresAt) {
    const ttlHours = env.BRIEF_DRAFT_TTL_HOURS;
    this.expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
  }
  next();
});

export const ProjectBrief = mongoose.model<IProjectBrief>('ProjectBrief', projectBriefSchema);
