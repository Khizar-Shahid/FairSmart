import mongoose, { Document, Schema } from 'mongoose';

export interface IDriver extends Document {
  name: string;
  cnic: string;
  phone: string;
  licenseNo: string;
  status: 'active' | 'inactive';
  providerId: mongoose.Types.ObjectId;
  busId?: mongoose.Types.ObjectId;
}

const DriverSchema = new Schema<IDriver>(
  {
    name: {
      type: String,
      required: true,
    },
    cnic: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      required: true,
    },
    licenseNo: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    busId: {
      type: Schema.Types.ObjectId,
      ref: 'Bus',
    },
  },
  {
    timestamps: true,
  }
);

export const Driver = mongoose.model<IDriver>('Driver', DriverSchema);

