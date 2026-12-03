/**
 * Represents an operational HTTP error with an explicit status code.
 */
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
}

/**
 * Handles unmatched API or web routes with a consistent JSON 404 payload.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Centralized Express error handler translating operational and Mongoose errors into HTTP responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      ok: false,
      error: err.message
    });
  }

  if (err?.name === "ValidationError") {
    const messages = Object.values(err.errors).map((entry) => entry.message);
    return res.status(400).json({
      ok: false,
      error: messages.join("; ")
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      ok: false,
      error: `Invalid identifier format for field '${err.path}'`
    });
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      ok: false,
      error: `A record with that ${duplicateField} already exists`
    });
  }

  const statusCode = err?.statusCode || 500;
  res.status(statusCode).json({
    ok: false,
    error: err?.message || "Internal server error"
  });
}
