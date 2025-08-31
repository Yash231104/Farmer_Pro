import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import Equipment from '../models/Equipment.js';
import { ensureAuth } from '../middleware/auth.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { embedYouTube } from '../utils/embedVideo.js';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\W+/g, '-').toLowerCase();
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});
const upload = multer({ storage });

// list + search
router.get('/', async (req, res) => {
  const { q, category } = req.query;
  const filter = {};
  if (q) filter.title = { $regex: q, $options: 'i' };
  if (category) filter.category = category;
  const items = await Equipment.find(filter).sort({ createdAt: -1 }).lean();
  res.render('equipment/list', { title: 'Equipment', items, formatCurrency, q: q || '', category: category || '' });
});

// new (seller only)
router.get('/new', ensureAuth(['seller', 'admin']), (req, res) => {
  res.render('equipment/new', { title: 'Add Equipment' });
});

// create
router.post('/', ensureAuth(['seller', 'admin']), upload.array('images', 5), async (req, res) => {
  try {
    const imagePaths = (req.files || []).map(f => `/public/uploads/${f.filename}`);
    const features = (req.body.features || '').split('\n').map(s => s.trim()).filter(Boolean);
    await Equipment.create({
      title: req.body.title,
      description: req.body.description,
      features,
      price: req.body.price,
      subsidy: req.body.subsidy || 0,
      images: imagePaths,
      videoUrl: req.body.videoUrl,
      category: req.body.category || 'Other',
      seller: req.session.user.id
    });
    req.session.success = 'Equipment listed successfully';
    res.redirect('/equipment');
  } catch (e) {
    console.error(e);
    req.session.error = 'Could not create equipment';
    res.redirect('/equipment/new');
  }
});

// show
router.get('/:slug', async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug }).populate('seller', 'name').lean();
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  const videoEmbed = embedYouTube(item.videoUrl);
  res.render('equipment/show', { title: item.title, item, formatCurrency, videoEmbed });
});

// edit (owner only)
router.get('/:slug/edit', ensureAuth(['seller', 'admin']), async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug });
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  if (req.session.user.role !== 'admin' && item.seller.toString() !== req.session.user.id) {
    req.session.error = 'Not authorized';
    return res.redirect('/equipment/' + item.slug);
  }
  res.render('equipment/edit', { title: 'Edit ' + item.title, item });
});

router.put('/:slug', ensureAuth(['seller', 'admin']), upload.array('images', 5), async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug });
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  if (req.session.user.role !== 'admin' && item.seller.toString() !== req.session.user.id) {
    req.session.error = 'Not authorized';
    return res.redirect('/equipment/' + item.slug);
  }
  const imagePaths = (req.files || []).map(f => `/public/uploads/${f.filename}`);
  const features = (req.body.features || '').split('\n').map(s => s.trim()).filter(Boolean);
  item.title = req.body.title;
  item.description = req.body.description;
  item.features = features;
  item.price = req.body.price;
  item.subsidy = req.body.subsidy || 0;
  if (imagePaths.length) item.images = [...item.images, ...imagePaths];
  item.videoUrl = req.body.videoUrl;
  item.category = req.body.category || 'Other';
  await item.save();
  req.session.success = 'Updated';
  res.redirect('/equipment/' + item.slug);
});

router.post('/:slug/delete', ensureAuth(['seller', 'admin']), async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug });
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  if (req.session.user.role !== 'admin' && item.seller.toString() !== req.session.user.id) {
    req.session.error = 'Not authorized';
    return res.redirect('/equipment/' + item.slug);
  }
  await item.deleteOne();
  req.session.success = 'Deleted';
  res.redirect('/equipment');
});

// compare add/view (session-based)
router.post('/:slug/compare', async (req, res) => {
  const item = await Equipment.findOne({ slug: req.params.slug }).lean();
  if (!item) return res.status(404).render('errors/404', { title: 'Not Found' });
  req.session.compare = req.session.compare || [];
  if (!req.session.compare.find(i => i._id.toString() == item._id.toString())) {
    req.session.compare.push({ _id: item._id, title: item.title, price: item.price, subsidy: item.subsidy, features: item.features, slug: item.slug });
  }
  res.redirect('/equipment/compare');
});

router.get('/compare', async (req, res) => {
  const list = req.session.compare || [];
  res.render('equipment/compare', { title: 'Compare', list });
});

router.post('/compare/clear', (req, res) => {
  req.session.compare = [];
  res.redirect('/equipment/compare');
});

export default router;
