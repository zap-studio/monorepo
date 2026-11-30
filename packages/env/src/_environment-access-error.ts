/**
 * Error thrown when client-side code reads a server-only env var.
 *
 * The object that `createEnvironment` returns throws this error when `isServer` is
 * `false` and no `onInvalidAccess` callback is given.
 *
 * @example
 * ```ts
 * try {
 *   env.DATABASE_URL; // server-only key, accessed from the browser
 * } catch (error) {
 *   if (error instanceof EnvironmentAccessError) {
 *     console.error(error.message);
 *   }
 * }
 * ```
 *
 * @public
 */
export class EnvironmentAccessError extends Error {
  /**
   * The key that was accessed from client-side code.
   */
  key: string;

  /**
   * Creates a new `EnvironmentAccessError`.
   *
   * @param key - The server-only key that was accessed.
   */
  constructor(key: string) {
    super(
      `Attempted to access server-side environment variable "${key}" on the client. This is a server-only variable and is not exposed to the client bundle.`
    );
    this.name = "EnvironmentAccessError";
    this.key = key;
  }
}
