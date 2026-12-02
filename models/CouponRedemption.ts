import mongoose, { model, Schema, Types } from "mongoose";

export interface ICouponRedemption {
  couponId: Types.ObjectId;
  userId: Types.ObjectId;
  orderId: Types.ObjectId;
  discountAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

const couponRedemptionSchema = new Schema<ICouponRedemption>(
  {
    couponId: { type: Schema.Types.ObjectId, ref: "Coupon", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    discountAmount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

couponRedemptionSchema.index({ couponId: 1, userId: 1 });

const CouponRedemption =
  mongoose.models.CouponRedemption ||
  model<ICouponRedemption>("CouponRedemption", couponRedemptionSchema);

export default CouponRedemption;
