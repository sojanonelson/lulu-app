import { Response } from 'express';
import CleaningArea from '../models/CleaningArea';
import { AuthRequest } from '../middleware/auth';

export const getAreas = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const areas = await CleaningArea.find({ apartmentId }).populate('targetRoomId', 'name');
    return res.json(areas);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching cleaning areas' });
  }
};

export const createArea = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const { name, type, targetRoomId, requiredMembersCount, roles, icon, description } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Area name and type are required' });
    }

    const area = await CleaningArea.create({
      apartmentId,
      name,
      type,
      targetRoomId: type === 'RoomSpecific' ? targetRoomId : null,
      requiredMembersCount: requiredMembersCount || 1,
      roles: roles || ['Cleaner'],
      icon: icon || 'sparkles',
      description: description || ''
    });

    const populated = await CleaningArea.findById(area._id).populate('targetRoomId', 'name');
    return res.status(201).json(populated);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error creating cleaning area' });
  }
};
