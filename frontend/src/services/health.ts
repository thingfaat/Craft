import { transport } from './http'
export async function checkHealth(request = fetch): Promise<boolean> {
  const send = transport(request, { current: () => 0, invalidate: () => {} })
  return (
    await send(
      '/actuator/health',
      (body) => !!body && typeof body === 'object' && 'status' in body && body.status === 'UP',
    )
  ).data
}
