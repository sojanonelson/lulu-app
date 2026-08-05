import mongoose, { Schema, Document } from 'mongoose';

export type ScheduleStatus = 'Draft' | 'Published' | 'Completed';

export interface ISchedule extends Document {
  apartmentId: mongoose.Types.ObjectId;
  title: string; // e.g. "Week of July 21 - July 27, 2026"
  startDate: Date;
  endDate: Date;
  status: ScheduleStatus;
  createdAt: Date;
}

const ScheduleSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  title: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Draft', 'Published', 'Completed'], default: 'Published' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ISchedule>('Schedule', ScheduleSchema);
