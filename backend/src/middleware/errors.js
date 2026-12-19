import { AppError, notFound } from '../errors.js';

// Any route nothing else matched (instead of Express's "Cannot GET ..." HTML page).
export function routeNotFound(_req, _res, next) {
  next(notFound('Kjo faqe e API-së nuk ekziston.'));
}

// The last middleware: every error leaves the API in one JSON shape.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const error = toAppError(err);

  if (error.status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }
  if (res.headersSent) return res.end();

  res.status(error.status).json({
    success: false,
    message: error.message,
    ...(error.code && { code: error.code }),
    ...(error.errors && Object.keys(error.errors).length > 0 && { errors: error.errors }),
  });
}

function toAppError(err) {
  if (err instanceof AppError) return err;

  // Errors from express.json() (body-parser).
  switch (err?.type) {
    case 'entity.parse.failed':
      return new AppError(400, 'Të dhënat e dërguara nuk janë JSON i vlefshëm.', { code: 'INVALID_JSON' });
    case 'entity.too.large':
      // 400, not 413: the README limits the API to 400/401/403/404/500.
      return new AppError(400, 'Të dhënat e dërguara janë shumë të mëdha.', { code: 'PAYLOAD_TOO_LARGE' });
    case 'charset.unsupported':
    case 'encoding.unsupported':
    case 'request.aborted':
    case 'request.size.invalid':
      return new AppError(400, 'Kërkesa nuk mund të lexohej.', { code: 'BAD_REQUEST' });
  }

  // A URL Express cannot decode, e.g. /api/notes/%E0%A4%A (the router throws
  // a URIError with status 400). Without this it would become a 500.
  if (err instanceof URIError || err?.status === 400) {
    return new AppError(400, 'Adresa e kërkesës nuk është e vlefshme.', { code: 'BAD_REQUEST' });
  }

  return new AppError(500, 'Ndodhi një gabim i papritur. Provoni përsëri më vonë.', { code: 'INTERNAL_ERROR' });
}
