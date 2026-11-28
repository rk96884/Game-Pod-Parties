export type PartyPackage = {
  id: 'five' | 'ten' | 'fifteen' | 'twenty'
  label: string
  maxPlayers: number
  standardPrice: number
  availableAtLaunch: boolean
}

export const PARTY_DURATION_MINUTES = 90

export const PARTY_PACKAGES: readonly PartyPackage[] = [
  { id: 'five', label: 'Up to 5 players', maxPlayers: 5, standardPrice: 209, availableAtLaunch: true },
  { id: 'ten', label: 'Up to 10 players', maxPlayers: 10, standardPrice: 239, availableAtLaunch: true },
  { id: 'fifteen', label: 'Up to 15 players', maxPlayers: 15, standardPrice: 269, availableAtLaunch: false },
  { id: 'twenty', label: 'Up to 20 players', maxPlayers: 20, standardPrice: 299, availableAtLaunch: false },
]

export const WEEKDAY_LAUNCH_PROMOTION = {
  discountPercent: 20,
  startDate: '2026-12-01',
  endDate: '2027-02-28',
  endDateLabel: '28 February 2027',
} as const

export type PartyPricing = {
  partyPackage: PartyPackage
  standardPrice: number
  finalPrice: number
  saving: number
  isWeekday: boolean
  promotionApplies: boolean
}

function localDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function getPackageForPlayers(players: number) {
  return PARTY_PACKAGES.find((partyPackage) => players <= partyPackage.maxPlayers) ?? null
}

export function isWeekday(date: string) {
  const day = localDate(date).getDay()
  return day >= 1 && day <= 5
}

export function isPromotionActive(date: string) {
  return Boolean(date) && date >= WEEKDAY_LAUNCH_PROMOTION.startDate && date <= WEEKDAY_LAUNCH_PROMOTION.endDate && isWeekday(date)
}

export function calculatePartyPricing(date: string, players: number): PartyPricing | null {
  const partyPackage = getPackageForPlayers(players)
  if (!partyPackage) return null
  const promotionApplies = isPromotionActive(date)
  const finalPrice = promotionApplies ? Math.round(partyPackage.standardPrice * (1 - WEEKDAY_LAUNCH_PROMOTION.discountPercent / 100) * 100) / 100 : partyPackage.standardPrice
  return {
    partyPackage,
    standardPrice: partyPackage.standardPrice,
    finalPrice,
    saving: partyPackage.standardPrice - finalPrice,
    isWeekday: Boolean(date) && isWeekday(date),
    promotionApplies,
  }
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: value % 1 ? 2 : 0 }).format(value)
}
