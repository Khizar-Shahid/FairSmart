import mongoose, { Document, Schema } from 'mongoose';

export interface IStop extends Document {
  routeId: mongoose.Types.ObjectId;
  name: string;
  latitude: number;
  longitude: number;
  sequenceOrder: number;
}

const StopSchema = new Schema<IStop>(
  {
    routeId: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    sequenceOrder: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Stop = mongoose.model<IStop>('Stop', StopSchema);

