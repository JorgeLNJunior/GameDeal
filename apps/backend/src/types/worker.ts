export interface ApplicationWorker {
  /**
   * Starts the worker.
   * @example
   * ```
   * await worker.init()
   * ```
   */
  init(): Promise<void>

  /**
   * Gracefully stops the worker
   * @example
   * ```
   * await worker.stop()
   * ```
   */
  stop(): Promise<void>
}
