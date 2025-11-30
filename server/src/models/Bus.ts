import mongoose, { Document, Schema } from 'mongoose';

export interface IBus extends Document {
  registrationNo: string;
  model: string;
  capacity: number;
  seatMapType: '2x2' | '2x1' | '3x2';
  status: 'active' | 'inactive' | 'maintenance';
  providerId: mongoose.Types.ObjectId;
  driverId?: mongoose.Types.ObjectId;
}

const BusSchema = new Schema<IBus>(
  {
    registrationNo: {
      type: String,
      required: true,
      unique: true,
    },
    model: {
      type: String,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    seatMapType: {
      type: String,
      enum: ['2x2', '2x1', '3x2'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance'],
      default: 'active',
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    driverId: {
      type: Schema.Types.ObjectId,
      ref: 'Driver',
    },
  },
  {
    timestamps: true,
  }
);

export const Bus = mongoose.model<IBus>('Bus', BusSchema);

