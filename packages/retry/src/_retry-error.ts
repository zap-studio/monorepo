/**
 * Context payload attached to `RetryError`.
 *
 * @example
 * const context: RetryErrorContext = { attempts: 3, lastError: new Error("network") };
 */
export interface RetryErrorContext {
  /**
   * Count of completed attempts at exhaustion.
   */
  readonly attempts: number;
  /**
   * The last error object raised by a failed `execute` attempt.
   */
  readonly lastError?: unknown;
  /**
   * Optional data captured from the last attempt when provided by a policy.
   */
  readonly lastData?: unknown;
}

/**
 * Error thrown when retries are exhausted.
 *
 * @example
 * throw new RetryError("Retry exhausted", {
 *   attempts: 3,
 *   lastError: new Error("network"),
 * });
 */
export class RetryError extends Error {
  /**
   * Total attempts performed before exhaustion.
   */
  public readonly attempts: number;
  /**
   * Last captured error from execution.
   */
  public readonly lastError?: unknown;
  /**
   * Last captured data value, when available.
   */
  public readonly lastData?: unknown;

  /**
   * Creates a RetryError with structured terminal context.
   */
  constructor(message: string, context: RetryErrorContext) {
    super(message);
    this.name = "RetryError";
    this.attempts = context.attempts;
    this.lastError = context.lastError;
    this.lastData = context.lastData;
  }
}
