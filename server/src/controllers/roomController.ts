import { Response } from 'express';
import Room from '../models/Room';
import { AuthRequest } from '../middleware/auth';

export const getRooms = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const rooms = await Room.find({ apartmentId });
    return res.json(rooms);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching rooms' });
  }
};

export const createRoom = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const { name, bedroomsCount, bathroomsCount } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    const room = await Room.create({
      apartmentId,
      name,
      bedroomsCount: bedroomsCount || 1,
      bathroomsCount: bathroomsCount || 1
    });

    return res.status(201).json(room);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error creating room' });
  }
};
