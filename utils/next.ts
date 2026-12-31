/** Hanya izinkan tujuan di dalam situs ini. */
export const safeNext = (x: unknown) => typeof x === 'string' && /^\/(?![/\\])/.test(x) ? x : '/'
