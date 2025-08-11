import mongoose, { Document, Schema } from 'mongoose';

export interface IGroup extends Document {
  groupId: string; // DGP-#-######/MK format
  groupName: string; // Paradigm/Dev/Group-1, etc.
  description: string;
  members: string[]; // Array of user IDs
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

const GroupSchema = new Schema<IGroup>({
  groupId: {
    type: String,
    required: true,
    unique: true
  },
  groupName: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  members: [{
    type: String, // User IDs
    required: true
  }],
  permissions: [{
    type: String,
    required: true
  }]
}, {
  timestamps: true
});

export default mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);