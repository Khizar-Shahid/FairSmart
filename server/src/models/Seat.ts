import mongoose, { Document, Schema } from 'mongoose';

export interface ISeat extends Document {
  tripId: mongoose.Types.ObjectId;
  seatNo: string;
  status: 'available' | 'held' | 'booked';
  passengerName?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  holdExpiresAt?: Date;
}

const SeatSchema = new Schema<ISeat>(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    seatNo: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'held', 'booked'],
      default: 'available',
    },
    passengerName: {
      type: String,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
    },
    holdExpiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
SeatSchema.index({ tripId: 1, seatNo: 1 }, { unique: true });

export const Seat = mongoose.model<ISeat>('Seat', SeatSchema);

