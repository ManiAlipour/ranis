import mongoose, { model, Schema, Types } from "mongoose";

export type CouponDiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

export interface ICoupon {
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  maxDiscountAmount?: number;
  minimumOrderAmount: number;
  usageLimit?: number;
  usageCount: number;
  perUserLimit?: number;
  productIds: Types.ObjectId[];
  categoryIds: Types.ObjectId[];
  startsAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true, index: true },
    description: { type: String, trim: true },
    discountType: { type: String, enum: ["PERCENTAGE", "FIXED_AMOUNT"], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    maxDiscountAmount: { type: Number, min: 0 },
    minimumOrderAmount: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, min: 1 },
    usageCount: { type: Number, default: 0, min: 0 },
    perUserLimit: { type: Number, min: 1 },
    productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    categoryIds: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    startsAt: Date,
    expiresAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

couponSchema.pre("validate", function () {
  if (this.discountType === "PERCENTAGE" && this.discountValue > 100) {
    this.invalidate("discountValue", "Percentage discount cannot exceed 100");
  }
  if (this.startsAt && this.expiresAt && this.expiresAt <= this.startsAt) {
    this.invalidate("expiresAt", "Coupon expiry must be after its start date");
  }
});

const Coupon = mongoose.models.Coupon || model<ICoupon>("Coupon", couponSchema);

export default Coupon;
