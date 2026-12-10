export const BANK_PATH = '/data/bank.json';
export const BANK_PARTS = ['/data/bank-fallback.0.bin', '/data/bank-fallback.1.bin'];

const headers = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
  'x-content-type-options': 'nosniff',
};

function combine(responses) {
  const readers = responses.map(response => response.body.getReader());
  let i = 0;
  const cancel = reason => Promise.allSettled(readers.slice(i).map(reader => reader.cancel(reason)));
  return new ReadableStream({
    async pull(controller) {
      try {
        while (i < readers.length) {
          const {value, done} = await readers[i].read();
          if (done) i++;
          else { controller.enqueue(value); return; }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
        await cancel(error);
      }
    },
    cancel,
  });
}

export default {
  async fetch(request, { ASSETS }) {
    const url = new URL(request.url);
    if (url.pathname !== BANK_PATH) return ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {status: 405, headers: {allow: 'GET, HEAD'}});
    }

    // Parts are generated from the original bytes and have separate URLs from
    // the regular subject shards. The fallback still works if a shard fails.
    const parts = await Promise.allSettled(BANK_PARTS.map(part =>
      ASSETS.fetch(new Request(new URL(part, url.origin), {method: request.method}))));
    const responses = parts.filter(part => part.status === 'fulfilled').map(part => part.value);
    if (responses.length !== BANK_PARTS.length ||
        responses.some(response => response.status !== 200 || (request.method === 'GET' && !response.body))) {
      await Promise.allSettled(responses.map(response => response.body?.cancel()));
      return new Response('Question bank temporarily unavailable', {
        status: 503, headers: {'cache-control': 'no-store'},
      });
    }
    return new Response(request.method === 'HEAD' ? null : combine(responses), {headers});
  },
};
