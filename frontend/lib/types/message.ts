import { User } from "./user";

export interface Message {
    _id: string;
    from: User; 
    to: User;
    content: string;
    createdAt: string;
  }