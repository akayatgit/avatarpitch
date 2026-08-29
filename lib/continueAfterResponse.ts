/**
 * Keep a serverless invocation alive after the HTTP response is sent.
 * Needed so Job Reel renders survive iOS/Safari killing the 1–3 min POST.
 * Returns false off-Vercel (local `next dev`) so the caller can await instead.
 */
export async function continueAfterResponse(work: Promise<unknown>): Promise<boolean> {
  try {
    const { waitUntil } = await import('@vercel/functions');
    if (typeof waitUntil !== 'function') return false;
    waitUntil(work);
    return true;
  } catch {
    return false;
  }
}
