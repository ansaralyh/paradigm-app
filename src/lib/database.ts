import connectDB from '@/models/mongodb';
import User, { IUser } from '@/models/User';
import Group, { IGroup } from '@/models/Group';

class RealDatabase {
  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    try {
      await connectDB();
      console.log('✅ MongoDB connected successfully');
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
    }
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    try {
      return await User.findOne({ email: email.toLowerCase() });
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  }

  async validateUser(email: string, password: string): Promise<IUser | null> {
    try {
      const user = await this.findUserByEmail(email);
      if (!user) return null;

      const isValidPassword = await user.comparePassword(password);
      return isValidPassword ? user : null;
    } catch (error) {
      console.error('Error validating user:', error);
      return null;
    }
  }

  async getUserGroups(userId: string): Promise<IGroup[]> {
    try {
      const user = await User.findOne({ userId });
      if (!user) return [];
      
      return await Group.find({ groupId: { $in: user.groups } });
    } catch (error) {
      console.error('Error getting user groups:', error);
      return [];
    }
  }

  async getAllGroups(): Promise<IGroup[]> {
    try {
      return await Group.find({});
    } catch (error) {
      console.error('Error getting all groups:', error);
      return [];
    }
  }
}

export const db = new RealDatabase();