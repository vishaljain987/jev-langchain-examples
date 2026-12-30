/**
 * Runs an async task, prints how long it took, and returns
 * both the task's result and the elapsed time in milliseconds.
 */
export async function timed<T>(
  label: string,
  task: () => Promise<T>,
): Promise<{ result: T; ms: number }> {
  const start = performance.now();
  const result = await task();
  const ms = performance.now() - start;

  console.log(`${label}: ${ms.toFixed(1)} ms`);

  return { result, ms };
}
