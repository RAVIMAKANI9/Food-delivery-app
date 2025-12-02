import mongoose, { Document, Schema } from 'mongoose';

export interface IBriefSection extends Document {
  projectBriefId: mongoose.Types.ObjectId;
  sectionName: string;
  content: string;
  order: number;
  tokens?: number;
  createdAt: Date;
  updatedAt: Date;
}

const briefSectionSchema = new Schema<IBriefSection>(
  {
    projectBriefId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectBrief',
      required: true,
      index: true,
    },
    sectionName: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    tokens: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

briefSectionSchema.index({ projectBriefId: 1, order: 1 });

export const BriefSection = mongoose.model<IBriefSection>('BriefSection', briefSectionSchema);
