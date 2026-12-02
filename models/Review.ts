import mongoose, { model, Schema, Types } from "mongoose";

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface IReview {
  productId: Types.ObjectId;
  userId: Types.ObjectId;
  rating: number;
  title?: string;
  body: string;
  images: string[];
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    images: { type: [String], default: [] },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
  },
  { timestamps: true },
);

reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });
reviewSchema.index({ productId: 1, status: 1, createdAt: -1 });

const Review = mongoose.models.Review || model<IReview>("Review", reviewSchema);

export default Review;
