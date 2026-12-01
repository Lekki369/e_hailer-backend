import { createServer } from 'node:http';

import track, { config } from '../netlify/functions/tracking.mjs';

const origin = 'http://localhost:8888';
const trackingPrefix = config.path.replace(':waybill', '');

createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url, origin);
  const segment = url.pathname.startsWith(trackingPrefix)
    ? url.pathname.slice(trackingPrefix.length)
    : '';

  if (!segment || segment.includes('/')) {
    outgoing.writeHead(404).end();
    return;
  }

  let waybill;
  try {
    waybill = decodeURIComponent(segment);
  } catch {
    waybill = '';
  }

  const response = await track(
    new Request(url, { method: incoming.method }),
    { params: { waybill } },
  );
  outgoing
    .writeHead(response.status, Object.fromEntries(response.headers))
    .end(Buffer.from(await response.arrayBuffer()));
}).listen(8888, '127.0.0.1', () => {
  console.log(`Mock tracking API at ${origin}`);
});
