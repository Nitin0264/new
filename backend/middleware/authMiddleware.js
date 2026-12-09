
import jwt from 'jsonwebtoken'
import user from '../models/user.js'

// Protect routes using JWT authentication
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login.',
      })
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      })
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Find authenticated user
    const authenticatedUser = await user.findById(decoded.id)

    if (!authenticatedUser) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please login again.',
      })
    }

    // Attach authenticated user to request
    req.user = authenticatedUser

    next()
  } catch (error) {
    console.error('Authentication middleware error:', error.message)

    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.',
    })
  }
}

// Restrict routes based on user roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to perform this action.',
      })
    }

    next()
  }
}

// Named exports
export { protect, authorizeRoles }

// Default export
export default protect