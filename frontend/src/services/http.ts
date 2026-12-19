export type Scope = {
  subject: string
  generation: string
  space: string
  purpose: string
  snapshot: string
}
export function queryKey(scope: Scope, ...key: unknown[]) {
  return [
    'craft',
    scope.subject,
    scope.generation,
    scope.space,
    scope.purpose,
    scope.snapshot,
    ...key,
  ] as const
}

export type Outcome =
  | 'invalid'
  | 'authenticate'
  | 'denied'
  | 'missing'
  | 'conflict'
  | 'blocked'
  | 'limited'
  | 'unknown'
  | 'stale'
const outcomes: Record<number, Outcome> = {
  400: 'invalid',
  401: 'authenticate',
  403: 'denied',
  404: 'missing',
  409: 'conflict',
  422: 'blocked',
  429: 'limited',
}
export class HttpFailure extends Error {
  constructor(
    public readonly outcome: Outcome,
    public readonly traceId?: string,
  ) {
    super(outcome)
  }
}
type Command = { body: string; idempotencyKey: string; csrf: string }
type Boundary = { current: () => number; invalidate: (status: 401 | 403) => void }
export function transport(request: typeof fetch, session: Boundary) {
  return async function send<T>(
    path: string,
    decode: (body: unknown) => T,
    command?: Readonly<Command>,
  ) {
    if (
      !/^\/(?:api\/v1\/[a-zA-Z0-9_/-]+|actuator\/health)$/.test(path) ||
      (command &&
        (!path.startsWith('/api/v1/') || !command.csrf.trim() || !command.idempotencyKey.trim()))
    )
      throw new HttpFailure('invalid')
    const revision = session.current()
    const current = () => {
      if (revision !== session.current()) throw new HttpFailure('stale')
    }
    let response: Response
    try {
      response = await request(path, {
        mode: 'same-origin',
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
        ...(command
          ? {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': command.csrf,
                'Idempotency-Key': command.idempotencyKey,
              },
              body: command.body,
            }
          : {}),
      })
    } catch {
      current()
      throw new HttpFailure('unknown')
    }
    current()
    const raw = response.headers.get('X-Trace-Id')
    const trace = raw && /^[a-f0-9-]{36}$/i.test(raw) ? raw : undefined
    if (!response.ok) {
      const status = response.status
      if (status === 401 || status === 403) session.invalidate(status)
      throw new HttpFailure(outcomes[status] ?? 'unknown', trace)
    }
    try {
      const value = response.status === 204 ? undefined : await response.json()
      current()
      return {
        state: response.status === 202 ? ('accepted' as const) : ('completed' as const),
        data: decode(value),
        trace,
      }
    } catch {
      current()
      throw new HttpFailure('unknown', trace)
    }
  }
}
export function exactNumber(value: unknown) {
  if (typeof value !== 'string' || !/^[-]?\d+(\.\d+)?$/.test(value))
    throw new HttpFailure('invalid')
  return value
}
