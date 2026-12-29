/** An error that knows which HTTP status code to send (400, 404, ...). */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
