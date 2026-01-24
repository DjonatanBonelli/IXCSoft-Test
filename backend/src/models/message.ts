import { Schema, model, Types } from 'mongoose';

const MessageSchema = new Schema(
  {
    from: { type: Types.ObjectId, ref: 'User', required: true },
    to: { type: Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default model('Message', MessageSchema);
