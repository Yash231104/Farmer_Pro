import mongoose from 'mongoose';
import slugify from 'slugify';

const EquipmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  features: [{ type: String }],
  price: { type: Number, required: true },
  subsidy: { type: Number, default: 0 }, // percentage subsidy (0-100)
  images: [{ type: String }], // relative paths in /public/uploads
  videoUrl: { type: String }, // YouTube or external link
  category: { type: String, enum: ['Tractor', 'Harvester', 'Seeder', 'Irrigation', 'Soil', 'Other'], default: 'Other' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

EquipmentSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = slugify(this.title + '-' + Date.now(), { lower: true, strict: true });
  }
  next();
});

export default mongoose.model('Equipment', EquipmentSchema);
