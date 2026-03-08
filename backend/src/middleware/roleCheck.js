export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied. Insufficient permissions.' });
    }

    // For recruiters, check if they're approved
    if (req.user.role === 'recruiter' && !req.user.is_approved) {
      return res.status(403).json({ success: false, message: 'Your account is pending approval' });
    }

    next();
  };
};
