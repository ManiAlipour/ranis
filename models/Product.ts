import mongoose, { model, Schema, Types } from "mongoose";

export interface IProductVariant {
    sku: string;
    title: string;
    size: string;
    color: string;
    colorHex?: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    isActive: boolean;
}

export interface IProduct {
    name: string;
    slug: string;
    gallery: string[];
    category: Types.ObjectId;
    brand?: string;
    material?: string;
    careInstructions?: string;
    tags: string[];
    attributes: Record<string, string>;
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
        size: { type: String, required: true, trim: true },
        color: { type: String, required: true, trim: true },
        colorHex: { type: String, trim: true, match: /^#[0-9A-Fa-f]{6}$/ },
        price: { type: Number, required: true, min: 0 },
        compareAtPrice: { type: Number, min: 0 },
        stock: { type: Number, required: true, default: 0, min: 0 },
        isActive: { type: Boolean, default: true },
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
        brand: { type: String, trim: true },
        material: { type: String, trim: true },
        careInstructions: { type: String, trim: true },
        tags: { type: [String], default: [] },
        attributes: { type: Map, of: String, default: {} },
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
