/**
 * Error thrown when `createEnvironment` is set up wrong. For example: a key is
 * declared by more than one `extends` source with two different schemas,
 * or a `client` key does not start with the configured `clientPrefix`.
 *
 * @example
 * ```ts
 * import { EnvironmentError } from "@zap-studio/env/errors";
 *
 * try {
 *   createEnvironment({ extends: [base, override], runtimeEnv: process.env });
 * } catch (error) {
 *   if (error instanceof EnvironmentError) {
 *     console.error(error.message);
 *   }
 * }
 * ```
 *
 * @public
 */
export class EnvironmentError extends Error {
  /**
   * Creates an env configuration error with a clear message.
   *
   * @param message - A message that explains the configuration problem.
   */
  constructor(message: string) {
    super(message);
    this.name = "EnvironmentError";
  }
}
