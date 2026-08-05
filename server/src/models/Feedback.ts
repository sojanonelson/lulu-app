import mongoose, { Schema, Document } from 'mongoose';

export interface IFeedback extends Document {
  taskId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  rating: number; // 1 to 5
  comment: string;
  createdAt: Date;
}

const FeedbackSchema: Schema = new Schema({
  taskId: { type: Schema.Types.ObjectId, ref: 'TaskAssignment', required: true },
  reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Ensure a user can rate a task only once
FeedbackSchema.index({ taskId: 1, reviewerId: 1 }, { unique: true });

export default mongoose.model<IFeedback>('Feedback', FeedbackSchema);
