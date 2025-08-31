import { Router } from 'express';
import Order from '../models/Order.js';
import Equipment from '../models/Equipment.js';
import { ensureAuth } from '../middleware/auth.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const router = Router();

router.post('/checkout', ensureAuth(['farmer', 'admin', 'seller']), async (req, res) => {
  const user = req.session.user;
  const cart = req.session.cart || [];
  if (!cart.length) {
    req.session.error = 'Cart is empty';
    return res.redirect('/cart');
  }
  // Convert to order items
  const items = [];
  for (const c of cart) {
    const eq = await Equipment.findOne({ slug: c.slug });
    if (!eq) continue;
    items.push({
      equipment: eq._id,
      qty: c.qty,
      priceAtPurchase: eq.price,
      subsidyAtPurchase: eq.subsidy || 0
    });
  }
  const total = items.reduce((sum, i) => sum + (i.qty * i.priceAtPurchase * (1 - (i.subsidyAtPurchase || 0)/100)), 0);
  const order = await Order.create({ buyer: user.id, items, total });
  req.session.cart = [];
  res.render('orders/success', { title: 'Order Successful', order, formatCurrency });
});

export default router;
