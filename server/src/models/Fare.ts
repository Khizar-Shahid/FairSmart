import mongoose, { Document, Schema } from 'mongoose';

export interface IFare extends Document {
  routeId: mongoose.Types.ObjectId;
  fromStopId: mongoose.Types.ObjectId;
  toStopId: mongoose.Types.ObjectId;
  seatClass?: string;
  amount: number;
}

const FareSchema = new Schema<IFare>(
  {
    routeId: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    fromStopId: {
      type: Schema.Types.ObjectId,
      ref: 'Stop',
      required: true,
    },
    toStopId: {
      type: Schema.Types.ObjectId,
      ref: 'Stop',
      required: true,
    },
    seatClass: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Fare = mongoose.model<IFare>('Fare', FareSchema);

