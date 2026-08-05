import mongoose, { Schema, Document } from 'mongoose';

export interface IRoom extends Document {
  apartmentId: mongoose.Types.ObjectId;
  name: string; // e.g. "Room 101"
  bedroomsCount: number;
  bathroomsCount: number;
  createdAt: Date;
}

const RoomSchema: Schema = new Schema({
  apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
  name: { type: String, required: true },
  bedroomsCount: { type: Number, default: 1 },
  bathroomsCount: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IRoom>('Room', RoomSchema);
