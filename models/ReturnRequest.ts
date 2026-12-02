import mongoose, { model, Schema, Types } from "mongoose";

export type ReturnReason =
  | "SIZE_OR_FIT"
  | "DAMAGED"
  | "WRONG_ITEM"
  | "NOT_AS_DESCRIBED"
  | "CHANGED_MIND"
  | "OTHER";
export type ReturnStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "RECEIVED" | "REFUNDED";

export interface IReturnItem {
  orderItemId: Types.ObjectId;
  quantity: number;
}

export interface IReturnRequest {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
  items: IReturnItem[];
  reason: ReturnReason;
  details?: string;
  status: ReturnStatus;
  refundAmount?: number;
  adminNote?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const returnRequestSchema = new Schema<IReturnRequest>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: {
      type: [
        new Schema<IReturnItem>(
          {
            orderItemId: { type: Schema.Types.ObjectId, required: true },
            quantity: { type: Number, required: true, min: 1 },
          },
          { _id: false },
        ),
      ],
      required: true,
      validate: [(items: IReturnItem[]) => items.length > 0, "Return request must contain at least one item"],
    },
    reason: { type: String, enum: ["SIZE_OR_FIT", "DAMAGED", "WRONG_ITEM", "NOT_AS_DESCRIBED", "CHANGED_MIND", "OTHER"], required: true },
    details: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: ["REQUESTED", "APPROVED", "REJECTED", "RECEIVED", "REFUNDED"], default: "REQUESTED" },
    refundAmount: { type: Number, min: 0 },
    adminNote: { type: String, trim: true, maxlength: 2000 },
    resolvedAt: Date,
  },
  { timestamps: true },
);

const ReturnRequest =
  mongoose.models.ReturnRequest || model<IReturnRequest>("ReturnRequest", returnRequestSchema);

export default ReturnRequest;
