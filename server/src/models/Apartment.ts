import mongoose, { Schema, Document } from 'mongoose';

export interface IApartment extends Document {
  name: string;
  code: string;
  address: string;
  createdAt: Date;
}

const ApartmentSchema: Schema = new Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  address: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IApartment>('Apartment', ApartmentSchema);
