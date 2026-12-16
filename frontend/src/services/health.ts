export async function checkHealth(request = fetch): Promise<boolean> {
  const response = await request('/actuator/health', { signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error('服务未就绪')
  return (await response.json())?.status === 'UP'
}
