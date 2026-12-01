const deliveries = new Map([
  ['DEMO-1001', { status: 'inTransit', updatedAt: '2026-10-26T10:30:00Z' }],
  ['DEMO-1002', { status: 'delivered', updatedAt: '2026-10-26T12:00:00Z' }],
]);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'no-store',
};

export const config = {
  path: '/api/v1/tracking/:waybill',
};

export default function track(request, context) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  if (request.method !== 'GET') {
    return Response.json(
      { error: 'method_not_allowed' },
      { status: 405, headers: { ...headers, Allow: 'GET, OPTIONS' } },
    );
  }

  const trackingNumber = context.params.waybill?.trim().toUpperCase() ?? '';
  if (trackingNumber.length > 32 || !/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(trackingNumber)) {
    return Response.json({ error: 'invalid_waybill' }, { status: 400, headers });
  }

  const delivery = deliveries.get(trackingNumber);
  if (!delivery) {
    return Response.json({ error: 'waybill_not_found' }, { status: 404, headers });
  }

  return Response.json({ trackingNumber, ...delivery }, { headers });
}
