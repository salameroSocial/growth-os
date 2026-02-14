export type UserRole = 'ADMIN' | 'USER';

export interface Session {
    userId: string;
    role: UserRole;
    expiresAt: number;
}

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes (SPEC-IAM-03)

export function createSession(userId: string, role: UserRole): Session {
    return {
        userId,
        role,
        expiresAt: Date.now() + SESSION_TIMEOUT,
    };
}

export function isSessionValid(session: Session | null): boolean {
    if (!session) return false;
    return Date.now() < session.expiresAt;
}

// SPEC-IAM-02: RBAC Enforcement
export function checkPermission(session: Session | null, requiredRole: UserRole): boolean {
    if (!session) return false;
    if (session.role === 'ADMIN') return true;
    return session.role === requiredRole;
}
