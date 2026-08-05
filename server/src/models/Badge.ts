import mongoose, { Schema, Document } from 'mongoose';

export interface IBadge extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  icon: string;
  unlockedAt: Date;
}

const BadgeSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: 'award' },
  unlockedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IBadge>('Badge', BadgeSchema);
