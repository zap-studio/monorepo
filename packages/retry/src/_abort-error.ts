/**
 * Context payload attached to `AbortError`.
 *
 * @example
 * const context: AbortErrorContext = { cause: new Error("shutting down") };
 */
export interface AbortErrorContext {
  /**
   * When the abort `reason` was an `Error`, the optional wrapped cause.
   */
  readonly cause?: unknown;
}

/**
 * Error thrown when retry orchestration is canceled through `AbortSignal`.
 *
 * @example
 * ```ts
 * import { AbortError, runRetryPolicy } from "@zap-studio/retry";
 *
 * const controller = new AbortController();
 * controller.abort("shutting down");
 *
 * try {
 *   await runRetryPolicy(policy, doWork, { signal: controller.signal });
 * } catch (error) {
 *   if (error instanceof AbortError) {
 *     console.error("Retry canceled:", error.message);
 *   }
 * }
 * ```
 */
export class AbortError extends Error {
  /**
   * Optional wrapped cause when the native abort `reason` was an `Error`.
   */
  public override readonly cause?: unknown;

  /**
   * Creates an AbortError with an optional diagnostic cause.
   *
   * @param message - Human-readable abort description.
   * @param context - Optional `cause` link for diagnostic chaining.
   */
  constructor(message: string, context: AbortErrorContext = {}) {
    super(message);
    this.name = "AbortError";
    this.cause = context.cause;
  }
}
