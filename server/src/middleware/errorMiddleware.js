const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || 500;
        const message = error.message || 'Server Error';
        error = new ApiError(statusCode, message, error?.errors || [], err.stack);
    }

    const response = {
        success: false,
        message: error.message,
    };

    if (process.env.NODE_ENV === 'development') {
        response.stack = error.stack;
    } else if (!process.env.NODE_ENV && error.stack) {
        // Fallback: if NODE_ENV is not set, include stack trace for safety during testing
        response.stack = error.stack;
    }

    res.status(error.statusCode).json(response);
};

module.exports = errorHandler;