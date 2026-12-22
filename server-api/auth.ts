import type { RequestHandler, Response } from 'express'
import { verifyFirebaseUid } from '#api-admin'

export interface AuthLocals {
  uid: string
}

const rejectedCodes = new Set([
  'auth/argument-error',
  'auth/invalid-id-token',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/user-disabled',
  'auth/user-not-found',
])

function unauthorized(res: Response): void {
  res.set('WWW-Authenticate', 'Bearer')
  res.status(401).json({
    error: { code: 'UNAUTHORIZED', message: 'Geçerli bir oturum gerekiyor.' },
  })
}

export function createAuthMiddleware(
  verify: (token: string) => Promise<string>,
): RequestHandler {
  return async (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    const headers = req.headersDistinct.authorization
    const token = headers?.length === 1
      ? /^Bearer +([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i.exec(headers[0] ?? '')?.[1]
      : undefined
    if (!token) return unauthorized(res)

    try {
      const uid = await verify(token)
      if (!uid) return unauthorized(res)
      res.locals.uid = uid
    } catch (cause) {
      // Firebase errors may contain credential details. Expose only fixed responses.
      const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : null
      if (typeof code === 'string' && rejectedCodes.has(code)) return unauthorized(res)
      res.status(503).json({
        error: { code: 'AUTH_UNAVAILABLE', message: 'Oturum şu anda doğrulanamıyor.' },
      })
      return
    }
    next()
  }
}

export const requireAuth = createAuthMiddleware(verifyFirebaseUid)
