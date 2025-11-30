import mongoose, { Document, Schema } from 'mongoose';

export interface IRating extends Document {
  tripId: mongoose.Types.ObjectId;
  passengerId?: mongoose.Types.ObjectId;
  driverId?: mongoose.Types.ObjectId;
  score: number; // 1-5
  comment?: string;
}

const RatingSchema = new Schema<IRating>(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    passengerId: {
      type: Schema.Types.ObjectId,
    },
    driverId: {
      type: Schema.Types.ObjectId,
      ref: 'Driver',
    },
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Rating = mongoose.model<IRating>('Rating', RatingSchema);

