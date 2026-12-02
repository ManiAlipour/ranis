import mongoose, { model, Schema, Types } from "mongoose";

export interface IWishlist {
  userId: Types.ObjectId;
  productIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const wishlistSchema = new Schema<IWishlist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  { timestamps: true },
);

const Wishlist = mongoose.models.Wishlist || model<IWishlist>("Wishlist", wishlistSchema);

export default Wishlist;
