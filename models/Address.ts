import mongoose, { model, Schema, Types } from "mongoose";

export interface IAddress {
    title: string;
    userId: Types.ObjectId;
    isDefault: boolean;

    firstName: string;
    lastName: string;
    phoneNumber: string;
    province: string;
    city: string;
    postalCode: string;
    address: string;
    createdAt: Date;
    updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
    {
        title: { type: String, required: true, trim: true },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        isDefault: { type: Boolean, default: false },
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        phoneNumber: { type: String, required: true, trim: true },
        province: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        postalCode: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
    },
    { timestamps: true },
);

const Address =
    mongoose.models.Address || model<IAddress>("Address", addressSchema);

export default Address;
