import Redis from 'ioredis'

type RedisValue = string | number

interface RedisLike {
  get(key: string): Promise<string | null>
  setex(key: string, seconds: number, value: RedisValue): Promise<'OK'>
  del(...keys: string[]): Promise<number>
  keys(pattern: string): Promise<string[]>
  flushdb(): Promise<'OK'>
  zremrangebyscore(key: string, min: number, max: number): Promise<number>
  zcard(key: string): Promise<number>
  zrange(key: string, start: number, stop: number, withScores?: 'WITHSCORES'): Promise<string[]>
  zadd(key: string, score: number, member: string): Promise<number>
  expire(key: string, seconds: number): Promise<number>
}

const disabledRedis: RedisLike = {
  async get() {
    return null
  },
  async setex() {
    return 'OK'
  },
  async del() {
    return 0
  },
  async keys() {
    return []
  },
  async flushdb() {
    return 'OK'
  },
  async zremrangebyscore() {
    return 0
  },
  async zcard() {
    return 0
  },
  async zrange() {
    return []
  },
  async zadd() {
    return 0
  },
  async expire() {
    return 0
  },
}

const globalForRedis = globalThis as unknown as {
  redis: RedisLike | undefined
}

function shouldDisableRedis() {
  const redisUrl = process.env.REDIS_URL?.trim()

  if (!redisUrl) {
    return true
  }

  return process.env.NODE_ENV !== 'production' && redisUrl === 'redis://localhost:6379'
}

function createRedisClient(): RedisLike {
  if (shouldDisableRedis()) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('Redis not configured for this environment, using in-memory no-op cache.')
    }
    return disabledRedis
  }

  const client = new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 3) {
        return null
      }
      return Math.min(times * 200, 2000)
    },
    lazyConnect: true,
    enableOfflineQueue: false,
  })

  let errorLogged = false

  client.on('error', (err) => {
    if (!errorLogged && process.env.NODE_ENV !== 'production') {
      console.warn('Redis unavailable, caching disabled.', (err as any).code || err.message)
      errorLogged = true
    }
  })

  client.on('connect', () => {
    if (process.env.NODE_ENV !== 'production') {
      console.log('Redis connected')
    }
    errorLogged = false
  })

  client.connect().catch(() => {})

  return client as unknown as RedisLike
}

export const redis = globalForRedis.redis ?? createRedisClient()

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis
