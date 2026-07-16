// packages/server-admin/src/utils/AppError.ts
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    statusCode: number = 400,
    code: string = 'APP_ERROR',
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message: string, errors?: Array<{ field: string; message: string }>) {
    return new AppError(message, 400, 'BAD_REQUEST', errors);
  }

  static notFound(message: string = 'Ressource non trouvée') {
    return new AppError(message, 404, 'NOT_FOUND');
  }

  static conflict(message: string) {
    return new AppError(message, 409, 'CONFLICT');
  }

  static unauthorized(message: string = 'Non autorisé') {
    return new AppError(message, 401, 'UNAUTHORIZED');
  }

  static forbidden(message: string = 'Accès interdit') {
    return new AppError(message, 403, 'FORBIDDEN');
  }

  static validation(message: string, errors?: Array<{ field: string; message: string }>) {
    return new AppError(message, 422, 'VALIDATION_ERROR', errors);
  }

  static internal(message: string = 'Erreur interne') {
    return new AppError(message, 500, 'INTERNAL_ERROR');
  }
}