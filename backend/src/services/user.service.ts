import User from '../models/user';
import { Types } from 'mongoose';

export const getAllUsers = async (excludeUserId?: string) => {
  const query = excludeUserId ? { _id: { $ne: excludeUserId } } : {};
  return await User.find(query).select('name username _id').lean();
};

export const getUserById = async (userId: string) => {
  return await User.findById(userId).select('name username _id').lean();
};

