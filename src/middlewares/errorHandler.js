/**
 * Unified Error Handling Middleware
 * Captures and formats all errors into standardized JSON responses
 */

// Custom error class for application errors
class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || this.constructor.name;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Specific error classes
class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Permission denied') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

/**
 * Format error response
 */
function formatErrorResponse(err, includeStack = false) {
  const response = {
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'An unexpected error occurred'
    }
  };

  if (err.details) {
    response.error.details = err.details;
  }

  if (includeStack && err.stack) {
    response.error.stack = err.stack;
  }

  return response;
}

/**
 * Handle Mongoose validation errors
 */
function handleMongooseValidationError(err) {
  const details = Object.keys(err.errors).map(field => ({
    field,
    message: err.errors[field].message
  }));
  return new ValidationError('Validation failed', details);
}

/**
 * Handle Mongoose duplicate key errors
 */
function handleMongooseDuplicateKeyError(err) {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return new ConflictError(`${field} already exists`);
}

/**
 * Handle Mongoose cast errors (invalid ObjectId, etc.)
 */
function handleMongooseCastError(err) {
  return new ValidationError(`Invalid ${err.path}: ${err.value}`);
}

/**
 * Handle JWT errors
 */
function handleJWTError(err) {
  if (err.name === 'TokenExpiredError') {
    return new AuthenticationError('Token has expired');
  }
  if (err.name === 'JsonWebTokenError') {
    return new AuthenticationError('Invalid token');
  }
  return new AuthenticationError('Authentication failed');
}

/**
 * 404 Not Found handler for undefined routes
 */
function notFoundHandler(req, res, next) {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
}

/**
 * Main error handling middleware
 */
function errorHandler(err, req, res, next) {
  // Default values
  let error = err;

  // Handle specific error types
  if (err.name === 'ValidationError' && err.errors) {
    // Mongoose validation error
    error = handleMongooseValidationError(err);
  } else if (err.code === 11000) {
    // Mongoose duplicate key error
    error = handleMongooseDuplicateKeyError(err);
  } else if (err.name === 'CastError') {
    // Mongoose cast error
    error = handleMongooseCastError(err);
  } else if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
    // JWT errors
    error = handleJWTError(err);
  } else if (err.type === 'entity.parse.failed') {
    // JSON parse error from body-parser
    error = new ValidationError('Invalid JSON in request body');
  }

  // Set status code
  const statusCode = error.statusCode || 500;

  // Determine if stack trace should be included
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Log error in development or for server errors
  if (isDevelopment || statusCode >= 500) {
    console.error('[Error]', {
      message: err.message,
      code: error.code,
      statusCode,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method
    });
  }

  // Don't leak internal error details in production
  if (statusCode >= 500 && !isDevelopment && !error.isOperational) {
    error = new AppError('Internal server error', 500, 'INTERNAL_ERROR');
  }

  // Send response
  res.status(statusCode).json(formatErrorResponse(error, isDevelopment));
}

module.exports = {
  errorHandler,
  notFoundHandler,
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError
};
