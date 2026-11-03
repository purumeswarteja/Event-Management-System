import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const userId = decoded.id || decoded._id;

    // Fetch user from DB to ensure they still exist and have updated info
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists.' });
    }

    if (user.accountStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended. Please contact admin.' });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      profileImage: user.profileImage,
      accountStatus: user.accountStatus || 'active',
      organizerVerificationStatus: user.organizerVerificationStatus || 'unverified',
      isEmailVerified: !!user.isEmailVerified,
      isPhoneVerified: !!user.isPhoneVerified,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ message: 'Invalid token. Authorization denied.' });
  }
}

export const authenticate = protect;
export default protect;
