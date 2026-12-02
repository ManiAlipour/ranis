import mongoose, { model, Schema, Types } from "mongoose";

export interface IProductVariant {
    sku: string;
    title: string;
    stock: number;
}

export interface IProduct {
    name: string;
    slug: string;
    gallery: string[];
    category: Types.ObjectId;
    isActive: boolean;
    description: string;
    isFeatured: boolean;
    viewCount: number;
    variant: IProductVariant[];
    sellCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>(
    {
        sku: { type: String, required: true, trim: true },
        title: { type: String, required: true, trim: true },
        stock: { type: Number, required: true, default: 0, min: 0 },
    },
    { _id: false },
);

const productSchema = new Schema<IProduct>(
    {
        name: { type: String, required: true, trim: true },
        slug: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },
        gallery: { type: [String], default: [] },
        category: {
            type: Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },
        isActive: { type: Boolean, default: true },
        description: { type: String, default: "" },
        isFeatured: { type: Boolean, default: false },
        viewCount: { type: Number, default: 0, min: 0 },
        variant: { type: [variantSchema], default: [] },
        sellCount: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true },
);

const Product =
    mongoose.models.Product || model<IProduct>("Product", productSchema);

export default Product;
