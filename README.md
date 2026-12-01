# e-Hailer mock backend

A read-only API for the Flutter tracking lesson on
[e-Hailer B2](https://github.com/Lekki369/e_hailer/tree/B2). The two sample
waybills are fictional. The handler uses an in-memory lookup so you can read
the whole request path in one file before introducing a database.

## Run locally

Use Node.js 24. The local HTTP server calls the same handler that Netlify runs.

```sh
npm test
npm run dev
```

From a second terminal, try the API.

```sh
curl -i http://localhost:8888/api/v1/tracking/DEMO-1001
```

## Tracking API

`GET /api/v1/tracking/{waybill}` trims the waybill and matches it
case-insensitively. Try `DEMO-1001` and `DEMO-1002` for in-transit and delivered
shipments. Each response contains the normalized tracking number, a delivery
status, and an ISO 8601 timestamp.

```json
{
  "trackingNumber": "DEMO-1001",
  "status": "inTransit",
  "updatedAt": "2026-10-26T10:30:00Z"
}
```

Malformed input returns `400` with `invalid_waybill`. A valid but unknown
waybill returns `404` with `waybill_not_found`. The public read-only response
allows cross-origin requests so your local Flutter web app can call it.

## Deploy

Import this repository into a Netlify Free project and select `main` for
continuous deployment. The checked-in configuration runs the tests before
publishing the function. Pass the resulting HTTPS origin to Flutter as
`MOCK_API_BASE_URL`.
