// A dropped connection fails at once, but a stalled one can leave a request open for minutes,
// with its button stuck. Every request a person waits on gives up after a while instead.

const PATIENCE_MS = 20_000;

export const patience = (ms = PATIENCE_MS): AbortSignal => AbortSignal.timeout(ms);
