import mongoose, { model, Schema, Types } from "mongoose";
import Product from "@/models/Product";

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

cartSchema.pre("save", async function () {
    let totalItems = 0;
    let totalPrice = 0;
    for (const item of this.products) {
        const product = await Product.findById(item.productId).select("variant").lean();
        const variant = product?.variant.find((entry: import("@/models/Product").IProductVariant) => entry.sku === item.sku);
        if (variant) {
            totalItems += item.count;
            totalPrice += variant.price * item.count;
        }
    }
    this.totalItems = totalItems;
    this.totalPrice = totalPrice;
});

const Cart = mongoose.models.Cart || model<ICart>("Cart", cartSchema);

export default Cart;
