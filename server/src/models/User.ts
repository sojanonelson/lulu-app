import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'Admin' | 'Member';

export interface IUser extends Document {
  apartmentId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  roomId?: mongoose.Types.ObjectId;
  avatar?: string;
  isActive: boolean;
  phone?: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Member'], default: 'Member' },
  roomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  phone: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);
