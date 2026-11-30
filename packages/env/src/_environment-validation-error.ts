import type { StandardSchemaV1 } from "@zap-studio/validation";

/**
 * Error thrown when one or more env vars fail Standard Schema validation.
 *
 * The error holds the list of invalid keys, but never their values, so it
 * is safe to log. It also holds the full Standard Schema issues for each
 * key, so code can inspect them.
 *
 * `createEnvironment` throws this error when validation fails and no
 * `onValidationError` callback is given.
 *
 * @example
 * ```ts
 * try {
 *   const env = createEnvironment({ server: { PORT: z.coerce.number() }, runtimeEnv: process.env });
 * } catch (error) {
 *   if (error instanceof EnvironmentValidationError) {
 *     console.error("Invalid env vars:", error.invalidKeys);
 *   }
 * }
 * ```
 *
 * @public
 */
export class EnvironmentValidationError extends Error {
  /**
   * The keys that failed validation. Never includes their values.
   */
  invalidKeys: readonly string[];

  /**
   * The Standard Schema issues for each invalid key.
   */
  issues: Readonly<Record<string, readonly StandardSchemaV1.Issue[]>>;

  /**
   * Creates a new `EnvironmentValidationError`.
   *
   * @param issues - The validation issues for each key, as returned by the Standard Schema.
   */
  constructor(
    issues: Readonly<Record<string, readonly StandardSchemaV1.Issue[]>>
  ) {
    const invalidKeys = Object.keys(issues);
    invalidKeys.sort();
    super(`Invalid environment variables: ${invalidKeys.join(", ")}`);
    this.name = "EnvironmentValidationError";
    this.invalidKeys = invalidKeys;
    this.issues = issues;
  }
}
