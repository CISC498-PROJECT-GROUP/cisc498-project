// The one way the content script asks the background worker for something. chrome.runtime.sendMessage
// resolves to undefined when no listener answers — a worker left running older code after a rebuild,
// before the extension is reloaded — and rejects once the extension has been reloaded under an open
// page ("Extension context invalidated"). Either way the caller gets a reply it can read, carrying an
// error the student can act on, never an undefined to dereference.

import type { WorkerRequest } from '@/services/api/messages';

const RELOAD = 'reload Canvas Assistant in chrome://extensions, then refresh this page';

export async function askWorker<R>(request: WorkerRequest, failed: (error: string) => R): Promise<R> {
    try {
        const reply = (await chrome.runtime.sendMessage(request)) as R | undefined;
        return reply ?? failed(`the extension's background worker didn't answer — ${RELOAD}`);
    } catch (error) {
        return failed(`the extension couldn't reach its background worker (${error instanceof Error ? error.message : String(error)}) — ${RELOAD}`);
    }
}
