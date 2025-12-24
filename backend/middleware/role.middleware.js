export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Role '${req.user.role}' is not authorized to access this route` 
      });
    }
    
    next();
  };
};

export const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
};

export const isOperatorOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'operator')) {
    next();
  } else {
    res.status(403).json({ message: 'Operator or Admin access required' });
  }
};

export const isOperator = (req, res, next) => {
  if (req.user && req.user.role === 'operator') {
    if (!req.user.isApproved) {
      return res.status(403).json({ message: 'Operator not approved by admin' });
    }
    next();
  } else {
    res.status(403).json({ message: 'Operator access required' });
  }
};

// Middleware to check if operator is approved before allowing tour operations
export const isApprovedOperator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  // Admins can always proceed
  if (req.user.role === 'admin') {
    return next();
  }

  // Operators must be approved
  if (req.user.role === 'operator') {
    if (!req.user.isApproved) {
      return res.status(403).json({ 
        message: 'Operator not approved by admin' 
      });
    }
    return next();
  }

  // Other roles cannot create tours
  return res.status(403).json({ 
    message: 'Only approved operators or admins can perform this action' 
  });
};
