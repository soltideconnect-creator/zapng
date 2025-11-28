/**
 * Telco and Service Provider Branding
 * Official colors and logos for Nigerian network providers
 */

export interface TelcoBranding {
  name: string;
  color: string;
  bgClass: string;
  logo: string;
}

export const TELCO_BRANDING: Record<string, TelcoBranding> = {
  mtn: {
    name: 'MTN',
    color: '#FFCC00',
    bgClass: 'telco-mtn',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/MTN_Logo.svg/200px-MTN_Logo.svg.png'
  },
  airtel: {
    name: 'Airtel',
    color: '#ED1C24',
    bgClass: 'telco-airtel',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Airtel_logo.svg/200px-Airtel_logo.svg.png'
  },
  glo: {
    name: 'Glo',
    color: '#00A859',
    bgClass: 'telco-glo',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Glo_logo.svg/200px-Glo_logo.svg.png'
  },
  '9mobile': {
    name: '9mobile',
    color: '#00A651',
    bgClass: 'telco-9mobile',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/9mobile_logo.svg/200px-9mobile_logo.svg.png'
  }
};

export const CABLE_TV_BRANDING: Record<string, TelcoBranding> = {
  dstv: {
    name: 'DSTV',
    color: '#0066CC',
    bgClass: 'bg-blue-600',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/DStv_logo.svg/200px-DStv_logo.svg.png'
  },
  gotv: {
    name: 'GOtv',
    color: '#FF6600',
    bgClass: 'bg-orange-600',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/GOtv_logo.svg/200px-GOtv_logo.svg.png'
  },
  startimes: {
    name: 'Startimes',
    color: '#E31E24',
    bgClass: 'bg-red-600',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/StarTimes_logo.svg/200px-StarTimes_logo.svg.png'
  }
};

export function getTelcoBranding(provider: string): TelcoBranding {
  return TELCO_BRANDING[provider.toLowerCase()] || {
    name: provider,
    color: '#666666',
    bgClass: 'bg-gray-600',
    logo: ''
  };
}

export function getCableTVBranding(provider: string): TelcoBranding {
  return CABLE_TV_BRANDING[provider.toLowerCase()] || {
    name: provider,
    color: '#666666',
    bgClass: 'bg-gray-600',
    logo: ''
  };
}
