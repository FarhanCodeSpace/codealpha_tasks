import mongoose, { Schema, Document } from 'mongoose';

export interface IRoom extends Document {
  name: string;
  code: string; // 6-char join code
  createdBy: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  status: 'waiting' | 'active' | 'ended';
  whiteboardData: any[];
  createdAt: Date;
  updatedAt: Date;
}

const roomSchema = new Schema<IRoom>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      length: 6,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: ['waiting', 'active', 'ended'],
      default: 'waiting',
    },
    whiteboardData: [Schema.Types.Mixed] as any,
  },
  {
    timestamps: true,
  }
);

roomSchema.set('toJSON', {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Room = mongoose.model<IRoom>('Room', roomSchema);
