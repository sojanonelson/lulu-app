import mongoose, { Schema, Document } from 'mongoose';

export type AreaType = 'RoomSpecific' | 'CommonArea';

export interface ICleaningArea extends Document {
  apartmentId: mongoose.Types.ObjectId;
  name: string; // e.g., "Hall", "Kitchen", "Room 101 Bedroom & Bathroom"
  type: AreaType;
  targetRoomId?: mongoose.Types.ObjectId; // Specified if AreaType is RoomSpecific
  requiredMembersCount: number; // e.g. 1 or 2
  roles: string[]; // e.g. ["Cleaner", "Water Helper"] or ["Cleaner"]
  icon?: string;
  description?: string;
  createdAt: Date;
}

const CleaningAreaSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['RoomSpecific', 'CommonArea'], required: true },
  targetRoomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null },
  requiredMembersCount: { type: Number, default: 1 },
  roles: [{ type: String }],
  icon: { type: String, default: 'sparkles' },
  description: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ICleaningArea>('CleaningArea', CleaningAreaSchema);
