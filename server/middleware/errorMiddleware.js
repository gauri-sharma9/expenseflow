const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
};

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;
  let errors;

  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';

    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message
    }));
  } else if (err.code === 11000) {
    status = 409;

    const field = Object.keys(err.keyPattern || {})[0] || 'value';
    message = `An account with this ${field} already exists`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (
    err.name === 'JsonWebTokenError' ||
    err.name === 'TokenExpiredError'
  ) {
    status = 401;
    message = 'Not authenticated';
  }

  if (status >= 500) {
    console.error(err);

    if (process.env.NODE_ENV === 'production') {
      message = 'Internal server error';
    }
  }

  res.status(status).json({
    success: false,
    message,
    ...(errors && { errors })
  });
};

module.exports = {
  notFound,
  errorHandler
};