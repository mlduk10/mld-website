import { EventEmitter } from 'node:events'
import pg from 'pg'

/**
 * A drop-in for pg's Pool for Cloudflare Workers, where nothing that does I/O may outlive the
 * request that created it. Payload keeps one pool for the life of the Worker, so a connection
 * opened while serving one visitor would be reused for the next, which the Workers runtime
 * refuses (the request then fails with error 1101). See payloadcms/payload#17335.
 *
 * Instead, every query and every transaction gets its own connection, closed straight after.
 * That is cheap because the connection goes to Cloudflare Hyperdrive, which keeps the real,
 * long-lived connections to the database.
 *
 * The class name must contain "Pool": drizzle checks for it to run transactions on a
 * connection of their own.
 */
class PerOperationPool extends EventEmitter {
  private readonly options: pg.PoolConfig

  constructor(options: pg.PoolConfig = {}) {
    super()
    this.options = options
  }

  async connect() {
    const { connectionString, ssl, connectionTimeoutMillis, statement_timeout } = this.options
    const client = new pg.Client({ connectionString, ssl, connectionTimeoutMillis, statement_timeout })
    // An error on an idle connection must not crash the Worker.
    client.on('error', () => {})
    await client.connect()
    let released = false
    return Object.assign(client, {
      release: () => {
        if (released) return
        released = true
        client.end().catch(() => {})
      },
    })
  }

  async query(...args: Parameters<pg.Client['query']>) {
    const client = await this.connect()
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return await (client.query as (...a: any[]) => Promise<any>)(...args)
    } finally {
      client.release()
    }
  }

  // Nothing is kept open between operations, so there is nothing to close.
  async end() {}

  get totalCount() {
    return 0
  }

  get idleCount() {
    return 0
  }

  get waitingCount() {
    return 0
  }
}

export const workerPg = { ...pg, Pool: PerOperationPool } as unknown as typeof pg
