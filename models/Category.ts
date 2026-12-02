import mongoose, { model, Schema, Types } from "mongoose";

export interface ICategory {
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  parentId?: Types.ObjectId;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    description: { type: String, default: "", trim: true },
    imageUrl: { type: String, trim: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Category =
  mongoose.models.Category || model<ICategory>("Category", categorySchema);

export default Category;
