import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

import Apartment from '../models/Apartment';
import User from '../models/User';
import Room from '../models/Room';
import CleaningArea from '../models/CleaningArea';
import Schedule from '../models/Schedule';
import TaskAssignment from '../models/TaskAssignment';
import Feedback from '../models/Feedback';
import Badge from '../models/Badge';
import StarMember from '../models/StarMember';

export const seedDatabase = async (isStandalone = false) => {
  try {
    if (isStandalone) {
      const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lulu_apartment';
      await mongoose.connect(connStr);
      console.log('[Seeder] Connected to MongoDB');
    }

    // Clean existing data
    await Apartment.deleteMany({});
    await User.deleteMany({});
    await Room.deleteMany({});
    await CleaningArea.deleteMany({});
    await Schedule.deleteMany({});
    await TaskAssignment.deleteMany({});
    await Feedback.deleteMany({});
    await Badge.deleteMany({});
    await StarMember.deleteMany({});

    // 1. Create Apartment
    const apartment = await Apartment.create({
      name: 'Lulu Luxury Apartment',
      code: 'LULU101',
      address: 'Suite 404, Palm Boulevard'
    });

    console.log('[Seeder] Apartment created:', apartment.name);

    // 2. Create Rooms
    const r101 = await Room.create({ apartmentId: apartment._id, name: 'Room 101', bedroomsCount: 1, bathroomsCount: 1 });
    const r102 = await Room.create({ apartmentId: apartment._id, name: 'Room 102', bedroomsCount: 1, bathroomsCount: 1 });
    const r103 = await Room.create({ apartmentId: apartment._id, name: 'Room 103', bedroomsCount: 1, bathroomsCount: 1 });

    console.log('[Seeder] Rooms created');

    // Password Hashes
    const adminPassHash = await bcrypt.hash('c123', 10);
    const memberPassHash = await bcrypt.hash('m123', 10);

    // 3. Create Default Admin (Email: c1@luluapartment.com, Password: c123)
    const adminUser = await User.create({
      apartmentId: apartment._id,
      name: 'Chief Admin (C1)',
      email: 'c1@luluapartment.com',
      passwordHash: adminPassHash,
      role: 'Admin',
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    });

    // 4. Create Members
    const member1 = await User.create({
      apartmentId: apartment._id,
      name: 'Rahul Sharma',
      email: 'rahul@luluapartment.com',
      passwordHash: memberPassHash,
      role: 'Member',
      roomId: r101._id,
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    });

    const member2 = await User.create({
      apartmentId: apartment._id,
      name: 'Ananya Roy',
      email: 'ananya@luluapartment.com',
      passwordHash: memberPassHash,
      role: 'Member',
      roomId: r101._id,
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
    });

    const member3 = await User.create({
      apartmentId: apartment._id,
      name: 'Vikram Patel',
      email: 'vikram@luluapartment.com',
      passwordHash: memberPassHash,
      role: 'Member',
      roomId: r102._id,
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    });

    const member4 = await User.create({
      apartmentId: apartment._id,
      name: 'Sneha Reddy',
      email: 'sneha@luluapartment.com',
      passwordHash: memberPassHash,
      role: 'Member',
      roomId: r102._id,
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    });

    const member5 = await User.create({
      apartmentId: apartment._id,
      name: 'Arjun Nair',
      email: 'arjun@luluapartment.com',
      passwordHash: memberPassHash,
      role: 'Member',
      roomId: r103._id,
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
    });

    console.log('[Seeder] Users created (Admin: c1@luluapartment.com / c123)');

    // 5. Create Cleaning Areas
    const areaHall = await CleaningArea.create({
      apartmentId: apartment._id,
      name: 'Main Living Room & Hall',
      type: 'CommonArea',
      requiredMembersCount: 2,
      roles: ['Cleaner', 'Water Helper'],
      icon: 'sofa',
      description: 'Dust furniture, vacuum rug, mop marble floor, and restock drinking water.'
    });

    const areaKitchen = await CleaningArea.create({
      apartmentId: apartment._id,
      name: 'Kitchen & Dining Space',
      type: 'CommonArea',
      requiredMembersCount: 2,
      roles: ['Cleaner', 'Utensil Helper'],
      icon: 'utensils',
      description: 'Wipe countertops, clean sink, organize dining table, and empty trash bin.'
    });

    const areaTerrace = await CleaningArea.create({
      apartmentId: apartment._id,
      name: 'Balcony & Terrace',
      type: 'CommonArea',
      requiredMembersCount: 1,
      roles: ['Cleaner'],
      icon: 'sun',
      description: 'Sweep patio tiles, water plants, wipe glass railing.'
    });

    const areaR101 = await CleaningArea.create({
      apartmentId: apartment._id,
      name: 'Room 101 Bedroom & Bathroom',
      type: 'RoomSpecific',
      targetRoomId: r101._id,
      requiredMembersCount: 1,
      roles: ['Cleaner'],
      icon: 'bed',
      description: 'Deep clean Room 101 attached bathroom, sweep and mop bedroom.'
    });

    const areaR102 = await CleaningArea.create({
      apartmentId: apartment._id,
      name: 'Room 102 Bedroom & Bathroom',
      type: 'RoomSpecific',
      targetRoomId: r102._id,
      requiredMembersCount: 1,
      roles: ['Cleaner'],
      icon: 'bed',
      description: 'Deep clean Room 102 attached bathroom, sweep and mop bedroom.'
    });

    console.log('[Seeder] Cleaning areas created');

    // 6. Create Initial Schedule
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + 1);
    const endDate = new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000);

    const schedule = await Schedule.create({
      apartmentId: apartment._id,
      title: 'Current Week Cleaning Duty',
      startDate,
      endDate,
      status: 'Published'
    });

    // 7. Create Sample Tasks
    const t1 = await TaskAssignment.create({
      apartmentId: apartment._id,
      scheduleId: schedule._id,
      areaId: areaHall._id,
      assignedMembers: [
        { userId: member1._id, role: 'Cleaner' },
        { userId: member3._id, role: 'Water Helper' }
      ],
      dueDate: endDate,
      status: 'Completed',
      completedAt: new Date(),
      completedBy: member1._id,
      beforePhotoUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop&q=80',
      afterPhotoUrl: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&auto=format&fit=crop&q=80',
      completionNotes: 'Living room hall mopped thoroughly, carpet vacuumed and water jar replaced.',
      averageRating: 4.8,
      totalRatingsCount: 2
    });

    const t2 = await TaskAssignment.create({
      apartmentId: apartment._id,
      scheduleId: schedule._id,
      areaId: areaKitchen._id,
      assignedMembers: [
        { userId: member2._id, role: 'Cleaner' },
        { userId: member4._id, role: 'Utensil Helper' }
      ],
      dueDate: endDate,
      status: 'Pending'
    });

    const t3 = await TaskAssignment.create({
      apartmentId: apartment._id,
      scheduleId: schedule._id,
      areaId: areaR101._id,
      assignedMembers: [
        { userId: member1._id, role: 'Cleaner' }
      ],
      dueDate: endDate,
      status: 'Completed',
      completedAt: new Date(),
      completedBy: member1._id,
      beforePhotoUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
      afterPhotoUrl: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=600&auto=format&fit=crop&q=80',
      completionNotes: 'Bathroom mirror polished, tiles scrubbed clean.',
      averageRating: 5.0,
      totalRatingsCount: 3
    });

    // 8. Create Feedbacks
    await Feedback.create({
      taskId: t1._id,
      reviewerId: member2._id,
      rating: 5,
      comment: 'Super clean hall! Sparkling floors.'
    });

    await Feedback.create({
      taskId: t1._id,
      reviewerId: member4._id,
      rating: 4,
      comment: 'Very good job on dusting the TV console.'
    });

    await Feedback.create({
      taskId: t3._id,
      reviewerId: member2._id,
      rating: 5,
      comment: 'Bathroom is fresh and clean!'
    });

    // 9. Badges
    await Badge.create({
      userId: member1._id,
      title: 'Cleanliness Champion',
      description: 'Completed 5 consecutive cleaning tasks with 5-star rating',
      icon: 'trophy'
    });

    await Badge.create({
      userId: member1._id,
      title: 'Prompt Cleaner',
      description: 'Marked tasks completed 24 hours ahead of deadline',
      icon: 'zap'
    });

    // 10. Star Member of the Month
    await StarMember.create({
      apartmentId: apartment._id,
      month: today.getMonth() + 1,
      year: today.getFullYear(),
      memberId: member1._id,
      averageRating: 4.9,
      completedTasksCount: 2,
      onTimeCompletionRate: 100,
      score: 95
    });

    console.log('[Seeder] Seed completed successfully!');
  } catch (error) {
    console.error('[Seeder] Error seeding data:', error);
  } finally {
    if (isStandalone) {
      await mongoose.disconnect();
    }
  }
};

// Allow direct execution from CLI: `npx ts-node src/seed/seedData.ts`
if (require.main === module) {
  seedDatabase(true);
}
