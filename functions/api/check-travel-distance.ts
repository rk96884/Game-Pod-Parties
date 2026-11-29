type PagesContext = {
  request: Request
  env: {
    GOOGLE_MAPS_API_KEY?: string
  }
}

const BASE_POSTCODE = 'TW7 4QY'
const MAX_DRIVING_METRES = 60 * 1609.344

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!env.GOOGLE_MAPS_API_KEY) {
    return Response.json({ error: 'The driving-distance service is not configured yet. Please contact us to check your venue.' }, { status: 503 })
  }

  let body: { postcode?: unknown }
  try {
    body = await request.json() as { postcode?: unknown }
  } catch {
    return Response.json({ error: 'Please provide a valid UK venue postcode.' }, { status: 400 })
  }

  if (typeof body.postcode !== 'string' || body.postcode.trim().length < 5 || body.postcode.trim().length > 10) {
    return Response.json({ error: 'Please enter a valid UK venue postcode.' }, { status: 400 })
  }

  const destinationPostcode = body.postcode.trim().toUpperCase()

  // Google Routes may return no route when origin and destination are identical.
  // Treat the base postcode as a valid zero-mile journey.
  if (destinationPostcode.replace(/\\s+/g, '') === BASE_POSTCODE.replace(/\\s+/g, '')) {
    return Response.json({ drivingMiles: 0, withinServiceArea: true }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  }

  const routesResponse = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY,
      'X-Goog-FieldMask': 'routes.distanceMeters',
    },
    body: JSON.stringify({
      origin: { address: BASE_POSTCODE + ', United Kingdom' },
      destination: { address: destinationPostcode + ', United Kingdom' },
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_UNAWARE',
      units: 'IMPERIAL',
    }),
  })

  if (!routesResponse.ok) {
    return Response.json({ error: 'We could not calculate the driving distance just now. Please try again shortly or contact us.' }, { status: 502 })
  }

  const routesPayload = await routesResponse.json() as { routes?: Array<{ distanceMeters?: number }> }
  const distanceMeters = routesPayload.routes?.[0]?.distanceMeters
  if (typeof distanceMeters !== 'number' || !Number.isFinite(distanceMeters) || distanceMeters < 0) {
    return Response.json({ error: 'No driving route could be found for that postcode. Please check it or contact us.' }, { status: 422 })
  }

  const drivingMiles = Math.round((distanceMeters / 1609.344) * 10) / 10
  return Response.json({
    drivingMiles,
    withinServiceArea: distanceMeters <= MAX_DRIVING_METRES,
  }, {
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}
