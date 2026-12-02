import mongoose, { model, Schema, Types } from "mongoose";

export const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  slug: string;
  image?: string;
  sku: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface IOrderAddress {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
}

export interface IOrder {
  orderNumber: string;
  userId: Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: IOrderAddress;
  status: OrderStatus;
  currency: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  couponCode?: string;
  customerNote?: string;
  trackingNumber?: string;
  shippedAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true },
  image: { type: String, trim: true },
  sku: { type: String, required: true, trim: true },
  size: { type: String, required: true, trim: true },
  color: { type: String, required: true, trim: true },
  unitPrice: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  lineTotal: { type: Number, required: true, min: 0 },
});

const orderAddressSchema = new Schema<IOrderAddress>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true, validate: [(items: IOrderItem[]) => items.length > 0, "Order must contain at least one item"] },
    shippingAddress: { type: orderAddressSchema, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: "PENDING_PAYMENT", required: true },
    currency: { type: String, default: "IRR", uppercase: true, trim: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    couponCode: { type: String, trim: true, uppercase: true },
    customerNote: { type: String, trim: true, maxlength: 1000 },
    trackingNumber: { type: String, trim: true },
    shippedAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true },
);

const Order = mongoose.models.Order || model<IOrder>("Order", orderSchema);

export default Order;
