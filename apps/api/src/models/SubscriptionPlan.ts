import mongoose, { Document, Schema } from 'mongoose';
import { SUBSCRIPTION_TIERS } from '../config/constants';

export interface ISubscriptionPlan extends Document {
  name: string;
  tier: string;
  price: number;
  currency: string;
  features: {
    briefsPerMonth: number;
    refinementsPerBrief: number;
    requestsPerMinute: number;
    apiAccess: boolean;
    prioritySupport: boolean;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    tier: {
      type: String,
      enum: Object.values(SUBSCRIPTION_TIERS),
      required: true,
      unique: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    features: {
      briefsPerMonth: {
        type: Number,
        required: true,
        default: -1,
      },
      refinementsPerBrief: {
        type: Number,
        required: true,
        default: -1,
      },
      requestsPerMinute: {
        type: Number,
        required: true,
        default: 5,
      },
      apiAccess: {
        type: Boolean,
        default: false,
      },
      prioritySupport: {
        type: Boolean,
        default: false,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionPlanSchema.index({ tier: 1, isActive: 1 });

export const SubscriptionPlan = mongoose.model<ISubscriptionPlan>(
  'SubscriptionPlan',
  subscriptionPlanSchema
);
