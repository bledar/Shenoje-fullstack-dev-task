// One error type for everything the API reports on purpose.
// `message` is shown directly to the user, so it is written in Albanian.
export class AppError extends Error {
  constructor(status, message, { code, errors } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export const badRequest = (message, extra) =>
  new AppError(400, message, { code: 'BAD_REQUEST', ...extra });

export const unauthorized = (message = 'Duhet të identifikoheni për të vazhduar.') =>
  new AppError(401, message, { code: 'UNAUTHORIZED' });

export const forbidden = (message = 'Nuk keni leje për këtë veprim.') =>
  new AppError(403, message, { code: 'FORBIDDEN' });

export const notFound = (message = 'Shënimi nuk u gjet.') =>
  new AppError(404, message, { code: 'NOT_FOUND' });
