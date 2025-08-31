import dotenv from 'dotenv';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import Equipment from '../src/models/Equipment.js';

dotenv.config();
await connectDB();

await User.deleteMany({});
await Equipment.deleteMany({});

const seller = await User.create({ name: 'Demo Seller', email: 'seller@example.com', password: 'password', role: 'seller' });

const items = [
  {
    title: 'Mini Tractor 20HP',
    description: 'Compact tractor suitable for small farms. Fuel efficient.',
    features: ['20 HP engine','4WD','Power steering','Low maintenance'],
    price: 350000,
    subsidy: 15,
    images: ['/public/img/placeholder.png'],
    category: 'Tractor',
    seller: seller._id
  },
  {
    title: 'Drip Irrigation Kit (1 acre)',
    description: 'Complete drip irrigation kit for 1 acre with filter and pipes.',
    features: ['UV resistant pipes','Easy install','Water saving 60%'],
    price: 45000,
    subsidy: 40,
    images: ['/public/img/placeholder.png'],
    category: 'Irrigation',
    seller: seller._id
  }
];

for (const item of items) {
  const doc = new Equipment(item);
  await doc.save();
}

console.log('Seeded demo data');
process.exit(0);
