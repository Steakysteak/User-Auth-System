import dbConnect from '@/lib/mongodb';
import User, { IUser } from './user.model';

export class UserRepository {
  async create(userData: { 
    email: string; 
    password: string; 
    preferredNickname?: string;
    age?: number;
    dateOfBirth?: string;
  }): Promise<IUser> {
    await dbConnect();
    const user = new User(userData);
    return user.save();
  }

  async findByEmail(email: string): Promise<IUser | null> {
    await dbConnect();
    return User.findOne({ email: email.toLowerCase() });
  }

  async findById(id: string): Promise<IUser | null> {
    await dbConnect();
    return User.findById(id);
  }

  async updateById(id: string, updateData: Partial<IUser>): Promise<IUser | null> {
    await dbConnect();
    return User.findByIdAndUpdate(id, updateData, { new: true });
  }

  async deleteById(id: string): Promise<IUser | null> {
    await dbConnect();
    return User.findByIdAndDelete(id);
  }
}

export const userRepository = new UserRepository();