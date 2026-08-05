import mongoose, { Schema, Document } from 'mongoose';

export interface IStarMember extends Document {
  apartmentId: mongoose.Types.ObjectId;
  month: number; // 1-12
  year: number;  // e.g. 2026
  memberId: mongoose.Types.ObjectId;
  averageRating: number;
  completedTasksCount: number;
  onTimeCompletionRate: number; // 0-100%
  score: number;
  createdAt: Date;
}

const StarMemberSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  memberId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  averageRating: { type: Number, default: 0 },
  completedTasksCount: { type: Number, default: 0 },
  onTimeCompletionRate: { type: Number, default: 100 },
  score: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

StarMemberSchema.index({ apartmentId: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model<IStarMember>('StarMember', StarMemberSchema);
