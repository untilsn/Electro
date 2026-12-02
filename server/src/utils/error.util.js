class AppError extends Error {
  constructor(statusCode, message, extra = null) {
    super(message);

    this.statusCode = statusCode;
    this.extra = extra;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
