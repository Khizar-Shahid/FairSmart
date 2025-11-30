import mongoose, { Document, Schema } from 'mongoose';

export interface ISchedule extends Document {
  routeId: mongoose.Types.ObjectId;
  busId: mongoose.Types.ObjectId;
  weekdays: string[];
  departureTime: string; // HH:mm format
}

const ScheduleSchema = new Schema<ISchedule>(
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
    weekdays: {
      type: [String],
      required: true,
    },
    departureTime: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Schedule = mongoose.model<ISchedule>('Schedule', ScheduleSchema);

