import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';

const router = Router();

router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register' });
});

router.post('/register',
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.error = 'Invalid input';
      return res.redirect('/auth/register');
    }
    const { name, email, password, role } = req.body;
    try {
      const exists = await User.findOne({ email });
      if (exists) {
        req.session.error = 'Email already in use';
        return res.redirect('/auth/register');
      }
      const user = await User.create({ name, email, password, role: role || 'farmer' });
      req.session.user = { id: user._id, name: user.name, role: user.role, email: user.email };
      req.session.success = 'Welcome!';
      res.redirect('/');
    } catch (e) {
      console.error(e);
      req.session.error = 'Could not register';
      res.redirect('/auth/register');
    }
  }
);

router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

router.post('/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.error = 'Invalid input';
      return res.redirect('/auth/login');
    }
    const { email, password } = req.body;
    try {
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        req.session.error = 'Invalid email or password';
        return res.redirect('/auth/login');
      }
      req.session.user = { id: user._id, name: user.name, role: user.role, email: user.email };
      req.session.success = 'Logged in';
      res.redirect('/');
    } catch (e) {
      console.error(e);
      req.session.error = 'Could not log in';
      res.redirect('/auth/login');
    }
  }
);

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

export default router;
