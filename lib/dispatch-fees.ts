export type DispatchLocation = {
  label: string
  value: string // two-letter state code, e.g. "CA"
  fee: number // estimated delivery cost in US dollars
}

/**
 * Estimated cost to deliver one car to each US state (50 states + DC), in USD.
 *
 * How the estimates were made (2026 market rates, open car carrier, one sedan):
 *  - Cars ship from the nearer of two hubs: Fremont, CA or Austin, TX.
 *  - Distance = straight line to the state's main city x 1.2 for roads.
 *  - Price per distance follows published 2026 averages: about $750 at 500 miles,
 *    $1,020 at 1,000 miles, $1,480 at 2,000 miles (shorter trips cost more per mile).
 *    Sources: Kelley Blue Book, Angi, Cars.com, FreightWaves, Extra Space Storage.
 *  - Rounded to the nearest $50.
 *  - Alaska and Hawaii go by sea (Matson, rates effective June 2026): Tacoma to
 *    Alaska from $2,470 plus trucking to the port; Long Beach/Oakland to Honolulu
 *    $1,790 plus trucking. Other Hawaiian islands cost about $800 more.
 *
 * These are estimates, not quotes. Trucks and large SUVs usually cost more,
 * and enclosed carriers add roughly $300 to $800.
 */
export const dispatchLocations: DispatchLocation[] = [
  { label: "Alabama", value: "AL", fee: 900 },
  { label: "Alaska", value: "AK", fee: 3350 },
  { label: "Arizona", value: "AZ", fee: 900 },
  { label: "Arkansas", value: "AR", fee: 750 },
  { label: "California", value: "CA", fee: 600 },
  { label: "Colorado", value: "CO", fee: 1000 },
  { label: "Connecticut", value: "CT", fee: 1450 },
  { label: "Delaware", value: "DE", fee: 1350 },
  { label: "District of Columbia", value: "DC", fee: 1300 },
  { label: "Florida", value: "FL", fee: 1100 },
  { label: "Georgia", value: "GA", fee: 1000 },
  { label: "Hawaii", value: "HI", fee: 2150 },
  { label: "Idaho", value: "ID", fee: 800 },
  { label: "Illinois", value: "IL", fee: 1100 },
  { label: "Indiana", value: "IN", fee: 1100 },
  { label: "Iowa", value: "IA", fee: 1000 },
  { label: "Kansas", value: "KS", fee: 800 },
  { label: "Kentucky", value: "KY", fee: 1050 },
  { label: "Louisiana", value: "LA", fee: 700 },
  { label: "Maine", value: "ME", fee: 1500 },
  { label: "Maryland", value: "MD", fee: 1300 },
  { label: "Massachusetts", value: "MA", fee: 1500 },
  { label: "Michigan", value: "MI", fee: 1250 },
  { label: "Minnesota", value: "MN", fee: 1150 },
  { label: "Mississippi", value: "MS", fee: 800 },
  { label: "Missouri", value: "MO", fee: 900 },
  { label: "Montana", value: "MT", fee: 1050 },
  { label: "Nebraska", value: "NE", fee: 1000 },
  { label: "Nevada", value: "NV", fee: 700 },
  { label: "New Hampshire", value: "NH", fee: 1500 },
  { label: "New Jersey", value: "NJ", fee: 1400 },
  { label: "New Mexico", value: "NM", fee: 900 },
  { label: "New York", value: "NY", fee: 1400 },
  { label: "North Carolina", value: "NC", fee: 1150 },
  { label: "North Dakota", value: "ND", fee: 1200 },
  { label: "Ohio", value: "OH", fee: 1150 },
  { label: "Oklahoma", value: "OK", fee: 700 },
  { label: "Oregon", value: "OR", fee: 850 },
  { label: "Pennsylvania", value: "PA", fee: 1350 },
  { label: "Rhode Island", value: "RI", fee: 1500 },
  { label: "South Carolina", value: "SC", fee: 1150 },
  { label: "South Dakota", value: "SD", fee: 1100 },
  { label: "Tennessee", value: "TN", fee: 950 },
  { label: "Texas", value: "TX", fee: 450 },
  { label: "Utah", value: "UT", fee: 850 },
  { label: "Vermont", value: "VT", fee: 1450 },
  { label: "Virginia", value: "VA", fee: 1300 },
  { label: "Washington", value: "WA", fee: 950 },
  { label: "West Virginia", value: "WV", fee: 1150 },
  { label: "Wisconsin", value: "WI", fee: 1150 },
  { label: "Wyoming", value: "WY", fee: 1050 },
]

export function getDispatchFee(value: string): number {
  const location = dispatchLocations.find((loc) => loc.value === value)
  return location?.fee ?? 0
}

export function getDispatchLabel(value: string): string {
  const location = dispatchLocations.find((loc) => loc.value === value)
  return location?.label ?? ""
}