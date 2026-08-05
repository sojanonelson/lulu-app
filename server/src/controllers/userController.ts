import { Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, roomId, phone, role } = req.body;
    const apartmentId = req.user?.apartmentId;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      apartmentId,
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role || 'Member',
      roomId: roomId || null,
      phone: phone || '',
      isActive: true
    });

    const populated = await User.findById(newUser._id).populate('roomId', 'name');

    return res.status(201).json({
      message: 'User created successfully',
      user: populated
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error creating user' });
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const users = await User.find({ apartmentId }).populate('roomId', 'name').select('-passwordHash');
    return res.json(users);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching users' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const { name, roomId, isActive, phone } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name !== undefined) user.name = name;
    if (roomId !== undefined) user.roomId = roomId || null;
    if (isActive !== undefined) user.isActive = isActive;
    if (phone !== undefined) user.phone = phone;

    await user.save();
    const updated = await User.findById(userId).populate('roomId', 'name').select('-passwordHash');

    return res.json({ message: 'User updated successfully', user: updated });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error updating user' });
  }
};

export const toggleUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.json({ message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`, isActive: user.isActive });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error toggling user status' });
  }
};
