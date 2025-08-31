import { Router } from 'express';
import Equipment from '../models/Equipment.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const router = Router();

const ensureCart = (req) => {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
};

router.get('/', (req, res) => {
  const cart = ensureCart(req);
  const total = cart.reduce((sum, i) => sum + (i.qty * i.price * (1 - (i.subsidy || 0)/100)), 0);
  res.render('cart/view', { title: 'Your Cart', cart, total, formatCurrency });
});

router.post('/add/:slug', async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug }).lean();
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  const cart = ensureCart(req);
  const existing = cart.find(i => i.slug === item.slug);
  const qty = Math.max(1, parseInt(req.body.qty || '1', 10));
  if (existing) existing.qty += qty;
  else cart.push({ slug: item.slug, title: item.title, price: item.price, subsidy: item.subsidy, qty, image: (item.images && item.images[0]) || null });
  req.session.success = 'Added to cart';
  res.redirect('/cart');
});

router.post('/update/:slug', (req, res) => {
  const cart = ensureCart(req);
  const existing = cart.find(i => i.slug === req.params.slug);
  if (existing) existing.qty = Math.max(1, parseInt(req.body.qty || '1', 10));
  res.redirect('/cart');
});

router.post('/remove/:slug', (req, res) => {
  const cart = ensureCart(req);
  req.session.cart = cart.filter(i => i.slug !== req.params.slug);
  res.redirect('/cart');
});

export default router;
