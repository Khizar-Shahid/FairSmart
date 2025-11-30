import mongoose, { Document, Schema } from 'mongoose';

export interface IBooking extends Document {
  tripId: mongoose.Types.ObjectId;
  seatId: mongoose.Types.ObjectId;
  passengerName: string;
  passengerPhone: string;
  passengerEmail?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

const BookingSchema = new Schema<IBooking>(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    seatId: {
      type: Schema.Types.ObjectId,
      ref: 'Seat',
      required: true,
    },
    passengerName: {
      type: String,
      required: true,
    },
    passengerPhone: {
      type: String,
      required: true,
    },
    passengerEmail: {
      type: String,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);

