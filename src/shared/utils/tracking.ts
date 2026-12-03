import type { IncomingMessage } from 'http';
import { getSelectorsByUserAgent } from 'react-device-detect';

export function isBot(userAgent?: string) {
  if (!userAgent) {
    return false;
  }
  const bots = [
    'bot',
    'AhrefsSiteAudit',
    'Baiduspider',
    'Slurp',
    'ia_archiver',
    'APIs-Google',
    'Google-Site-Verification',
    'Bytespider',
    'ubermetrics-technologies.com',
    'Mediapartners-Google',
    'crawler',
    'admantx',
    'thetradedesk.com',
    'integralads.com',
    'paloaltonetworks.com',
    'My Nutch Spider',
    'weborama-fetcher',
    'verity',
    'dataminr.com',
    'Go-http-client',
    'facebookexternalhit',
    'python-requests',
  ];
  return !!bots.find((bot) => userAgent.toLowerCase().includes(bot.toLowerCase()));
}

export function mapReferer(referer?: string) {
  if (!referer) return null;
  if (referer.startsWith('http://localhost:')) return null;
  let shortened = referer;
  if (shortened.startsWith('http://')) shortened = shortened.substring('http://'.length);
  if (shortened.startsWith('https://')) shortened = shortened.substring('https://'.length);
  if (shortened.startsWith('www.')) shortened = shortened.substring('www.'.length);
  if (shortened.startsWith('old.')) shortened = shortened.substring('old.'.length);
  if (shortened.startsWith('masterychart.com')) return 'masterychart.com';
  if (shortened.startsWith('google.') && shortened.length <= 15) return 'google.com';
  return shortened;
}

export function isMobile(req: IncomingMessage) {
  return isMobileUserAgent(req.headers['user-agent']);
}

export function isMobileUserAgent(userAgent?: string) {
  if (!userAgent) {
    return false;
  }
  const { isMobile } = getSelectorsByUserAgent(userAgent);
  return isMobile;
}
