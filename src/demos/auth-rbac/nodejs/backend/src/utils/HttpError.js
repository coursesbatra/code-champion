/** An error that carries an HTTP status code, e.g. new HttpError(401, "Not signed in."). */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
