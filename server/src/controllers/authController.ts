import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Apartment from '../models/Apartment';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('roomId', 'name');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account is deactivated. Please contact your apartment admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const secret = process.env.JWT_SECRET || 'lulu_super_secret_jwt_key_2026';
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
        apartmentId: user.apartmentId
      },
      secret,
      { expiresIn: '30d' }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        apartmentId: user.apartmentId,
        room: user.roomId ? (user.roomId as any).name : null,
        roomId: user.roomId ? (user.roomId as any)._id : null,
        avatar: user.avatar,
        phone: user.phone
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

export const getMe = async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user.id).populate('roomId', 'name');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      apartmentId: user.apartmentId,
      room: user.roomId ? (user.roomId as any).name : null,
      roomId: user.roomId ? (user.roomId as any)._id : null,
      avatar: user.avatar,
      phone: user.phone
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};
