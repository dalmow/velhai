type LogContext = Record<string, unknown>

function write(level: 'debug' | 'error' | 'info' | 'warn', event: string, context: LogContext = {}) {
  const entry = {
    event,
    timestamp: new Date().toISOString(),
    ...context,
  }

  console[level](`[velhai] ${event}`, entry)
}

export function logInfo(event: string, context?: LogContext) {
  write('info', event, context)
}

export function logError(event: string, error: unknown, context?: LogContext) {
  write('error', event, { ...context, error: errorMessage(error) })
}

export function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message

  if (typeof error === 'object' && error) {
    const value = error as { code?: unknown, details?: unknown, hint?: unknown, message?: unknown }
    const message = typeof value.message === 'string' ? value.message : 'Erro desconhecido'
    const details = typeof value.details === 'string' && value.details ? ` Detalhes: ${value.details}` : ''
    const hint = typeof value.hint === 'string' && value.hint ? ` Sugestão: ${value.hint}` : ''
    const code = typeof value.code === 'string' && value.code ? ` (código: ${value.code})` : ''
    return `${message}${code}${details}${hint}`
  }

  return typeof error === 'string' ? error : 'Erro desconhecido'
}
