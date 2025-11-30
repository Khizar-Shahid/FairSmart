import mongoose, { Document, Schema } from 'mongoose';

export interface IRoute extends Document {
  name: string;
  providerId: mongoose.Types.ObjectId;
  isActive: boolean;
}

const RouteSchema = new Schema<IRoute>(
  {
    name: {
      type: String,
      required: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Route = mongoose.model<IRoute>('Route', RouteSchema);

