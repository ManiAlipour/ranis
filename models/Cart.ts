import mongoose, { model, Schema, Types } from "mongoose";

export interface ICartItem {
    productId: Types.ObjectId;
    sku: string;
    count: number;
}

export interface ICart {
    userId: Types.ObjectId;
    products: ICartItem[];
    totalItems: number;
    totalPrice: number;
    createdAt: Date;
    updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        sku: { type: String, required: true, trim: true },
        count: { type: Number, required: true, default: 1, min: 1 },
    },
    { _id: false },
);

const cartSchema = new Schema<ICart>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
            index: true,
        },
        products: { type: [cartItemSchema], default: [] },
        totalItems: { type: Number, default: 0, min: 0 },
        totalPrice: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true },
);

const Cart = mongoose.models.Cart || model<ICart>("Cart", cartSchema);

export default Cart;
