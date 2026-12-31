import { PassThrough } from 'node:stream';
import { createReadableStreamFromReadable } from '@react-router/node';
import { renderToPipeableStream } from 'react-dom/server';
import { ServerRouter, type EntryContext } from 'react-router';

/** Writes a page as HTML. There is no server: the build calls this once for each page. */
export default function writePage(request: Request, status: number, headers: Headers, context: EntryContext) {
  return new Promise<Response>((resolve, reject) => {
    const { pipe } = renderToPipeableStream(<ServerRouter context={context} url={request.url} />, {
      // Otherwise React puts long sections at the end of the file, and a script moves them to their place.
      progressiveChunkSize: Infinity,
      onAllReady() {
        const page = new PassThrough();
        headers.set('Content-Type', 'text/html');
        resolve(new Response(createReadableStreamFromReadable(page), { status, headers }));
        pipe(page);
      },
      onError: reject,
    });
  });
}
