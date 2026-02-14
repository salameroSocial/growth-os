export type AuditEvent = {
    timestamp: string;
    userId: string;
    action: string;
    target: string;
    status: 'SUCCESS' | 'FAILURE';
    ip?: string;
    userAgent?: string;
};

export async function logAuditEvent(event: Omit<AuditEvent, 'timestamp'>) {
    const fullEvent: AuditEvent = {
        ...event,
        timestamp: new Date().toISOString(),
    };

    // In a real scenario, this would go to a database or external immutable storage.
    // SPEC-LOG-01: Audit Trail Inmutable
    console.log('[AUDIT_TRAIL]', JSON.stringify(fullEvent));

    // TODO: Implement persistent storage for logs (e.g., dedicated table or external service)
}
