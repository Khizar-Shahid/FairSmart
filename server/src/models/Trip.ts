import mongoose, { Document, Schema } from 'mongoose';

export interface ITrip extends Document {
  routeId: mongoose.Types.ObjectId;
  busId: mongoose.Types.ObjectId;
  scheduleId: mongoose.Types.ObjectId;
  date: Date;
  status: 'scheduled' | 'inProgress' | 'completed' | 'cancelled';
  departureTime?: string;
}

const TripSchema = new Schema<ITrip>(
  {
    routeId: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    busId: {
      type: Schema.Types.ObjectId,
      ref: 'Bus',
      required: true,
    },
    scheduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Schedule',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'inProgress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    departureTime: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Trip = mongoose.model<ITrip>('Trip', TripSchema);

