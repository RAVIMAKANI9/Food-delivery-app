import mongoose, { Document, Schema } from 'mongoose';
import { REFINEMENT_STATUS } from '../config/constants';

export interface IRefinement extends Document {
  projectBriefId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  prompt: string;
  sectionName?: string;
  status: string;
  result?: string;
  error?: string;
  tokens?: number;
  createdAt: Date;
  updatedAt: Date;
}

const refinementSchema = new Schema<IRefinement>(
  {
    projectBriefId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectBrief',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    sectionName: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(REFINEMENT_STATUS),
      default: REFINEMENT_STATUS.PENDING,
      index: true,
    },
    result: {
      type: String,
    },
    error: {
      type: String,
    },
    tokens: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

refinementSchema.index({ projectBriefId: 1, createdAt: -1 });
refinementSchema.index({ userId: 1, createdAt: -1 });

export const Refinement = mongoose.model<IRefinement>('Refinement', refinementSchema);
