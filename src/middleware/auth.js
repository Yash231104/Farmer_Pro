export const ensureAuth = (roles = []) => {
  return (req, res, next) => {
    const user = req.session.user;
    if (!user) {
      req.session.error = 'Please log in first';
      return res.redirect('/auth/login');
    }
    if (roles.length && !roles.includes(user.role)) {
      req.session.error = 'You are not authorized to do that';
      return res.redirect('/');
    }
    next();
  };
};
