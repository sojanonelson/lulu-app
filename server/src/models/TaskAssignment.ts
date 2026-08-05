import mongoose, { Schema, Document } from 'mongoose';

export type TaskStatus = 'Pending' | 'Completed' | 'Missed';

export interface IAssignedMember {
  userId: mongoose.Types.ObjectId;
  role: string; // e.g. "Cleaner" or "Water Helper"
}

export interface ITaskAssignment extends Document {
  apartmentId: mongoose.Types.ObjectId;
  scheduleId: mongoose.Types.ObjectId;
  areaId: mongoose.Types.ObjectId;
  assignedMembers: IAssignedMember[];
  status: TaskStatus;
  dueDate: Date;
  completedAt?: Date;
  completedBy?: mongoose.Types.ObjectId;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  completionNotes?: string;
  averageRating: number;
  totalRatingsCount: number;
  createdAt: Date;
}

const TaskAssignmentSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  scheduleId: { type: Schema.Types.ObjectId, ref: 'Schedule', required: true },
  areaId: { type: Schema.Types.ObjectId, ref: 'CleaningArea', required: true },
  assignedMembers: [
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      role: { type: String, required: true }
    }
  ],
  status: { type: String, enum: ['Pending', 'Completed', 'Missed'], default: 'Pending' },
  dueDate: { type: Date, required: true },
  completedAt: { type: Date, default: null },
  completedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  beforePhotoUrl: { type: String, default: '' },
  afterPhotoUrl: { type: String, default: '' },
  completionNotes: { type: String, default: '' },
  averageRating: { type: Number, default: 0 },
  totalRatingsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ITaskAssignment>('TaskAssignment', TaskAssignmentSchema);
