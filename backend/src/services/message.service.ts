import Message from '../models/message';
import { Types } from 'mongoose';

export interface IMessage {
  from: Types.ObjectId;
  to: Types.ObjectId;
  content: string;
}

export const createMessage = async (messageData: IMessage) => {
  const message = await Message.create(messageData);
  return await Message.findById(message._id)
    .populate('from', 'name username')
    .populate('to', 'name username');
};

export const getMessages = async (userId: string, otherUserId: string) => {
  return await Message.find({
    $or: [
      { from: userId, to: otherUserId },
      { from: otherUserId, to: userId },
    ],
  })
    .populate('from', 'name username')
    .populate('to', 'name username')
    .sort({ createdAt: 1 });
};

