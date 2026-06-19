export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor() {
    super('Not found');
    this.name = 'NotFoundError';
  }
}
