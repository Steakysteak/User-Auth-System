import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  preferredNickname?: string;
  age?: number;
  dateOfBirth?: string; // ISO 8601 format (YYYY-MM-DD)
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    preferredNickname: {
      type: String,
      default: null,
    },
    age: {
      type: Number,
      default: null,
    },
    dateOfBirth: {
      type: String, // ISO 8601 format (YYYY-MM-DD)
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);