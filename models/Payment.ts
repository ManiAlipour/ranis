import mongoose, { model, Schema, Types } from "mongoose";

export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
export type PaymentProvider = "ZARINPAL" | "IDPAY" | "MELLAT" | "CASH_ON_DELIVERY" | "OTHER";

export interface IPayment {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  authority?: string;
  referenceCode?: string;
  failureReason?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "IRR", uppercase: true, trim: true },
    provider: { type: String, enum: ["ZARINPAL", "IDPAY", "MELLAT", "CASH_ON_DELIVERY", "OTHER"], required: true },
    status: { type: String, enum: ["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"], default: "PENDING", required: true },
    authority: { type: String, trim: true },
    referenceCode: { type: String, trim: true },
    failureReason: { type: String, trim: true },
    paidAt: Date,
  },
  { timestamps: true },
);

const Payment = mongoose.models.Payment || model<IPayment>("Payment", paymentSchema);

export default Payment;
