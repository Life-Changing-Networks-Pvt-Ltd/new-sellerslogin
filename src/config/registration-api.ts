import { NEXT_PUBLIC_API_URL } from '@/config/variables'

// Keep all registration steps on the same production API if a demo build
// configuration is reused on the public site.
export const registrationApiUrl =
  typeof window !== 'undefined' &&
  ['sellerslogin.com', 'www.sellerslogin.com'].includes(window.location.hostname) &&
  /^https?:\/\/demoapi\.sellerslogin\.com(?::\d+)?(?:\/|$)/i.test(NEXT_PUBLIC_API_URL ?? '')
    ? 'https://api.sellerslogin.com/api/v1'
    : NEXT_PUBLIC_API_URL
