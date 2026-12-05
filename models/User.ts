import mongoose, { model, Schema, Types } from 'mongoose';

export type UserRole = 'STORE_MANAGER' | 'SUPPORT' | 'ADMIN' | 'CUSTOMER';

export type UserStatus = 'PENDING_VERIFICATION' | 'SUSPENDED' | 'ACTIVE';

export interface IUser {
  firstName: string;
  lastName?: string;

  phone: string;
  phoneVerifiedAt?: Date;
  phoneVerifiedCodeHash?: string;
  phoneVerifiedCodeExpiresAt?: Date;
  smsMarketingConsent: boolean;

  email?: string;
  emailVerifiedAt?: Date;

  passwordHash?: string;

  role: UserRole;
  status: UserStatus;

  walletBalance: number;
  loyaltyPoints: number;

  shebaNumber?: string;

  addresses: Types.ObjectId[];

  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    phoneVerifiedAt: Date,
    smsMarketingConsent: {
      type: Boolean,
      default: false,
    },
    phoneVerifiedCodeHash: {
      type: String,
      default: null,
    },
    phoneVerifiedCodeExpiresAt: Date,

    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
    },
    emailVerifiedAt: Date,

    passwordHash: {
      type: String,
      select: false,
    },

    role: {
      type: String,
      enum: ['STORE_MANAGER', 'SUPPORT', 'ADMIN', 'CUSTOMER'],
      default: 'CUSTOMER',
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING_VERIFICATION', 'SUSPENDED', 'ACTIVE'],
      default: 'PENDING_VERIFICATION',
      required: true,
    },

    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    shebaNumber: {
      type: String,
      trim: true,
    },

    addresses: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Address',
      },
    ],

    lastLoginAt: Date,
  },
  {
    timestamps: true,
  },
);

const User = mongoose.models.User || model<IUser>('User', userSchema);

export default User;
