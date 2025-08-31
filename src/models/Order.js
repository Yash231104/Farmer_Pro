import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
    qty: { type: Number, default: 1 },
    priceAtPurchase: { type: Number, required: true },
    subsidyAtPurchase: { type: Number, default: 0 }
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['placed', 'processing', 'shipped', 'delivered'], default: 'placed' }
}, { timestamps: true });

export default mongoose.model('Order', OrderSchema);
