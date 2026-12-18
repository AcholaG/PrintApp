// The Printopia server the app talks to. EXPO_PUBLIC_API_URL overrides it (e.g. a local server while developing);
// development builds default to the demo site (fictional data), release builds to the live site.
const LIVE = 'https://printopia.g2achola.workers.dev';
const DEMO = 'https://printopia-demo.g2achola.workers.dev';

export const SERVER = (process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? DEMO : LIVE)).replace(/\/$/, '');
export const IS_DEMO = SERVER === DEMO;
/** A path from the API (image, file, page) as a full address. */
export const serverUrl = (path: string | null | undefined) => (path ? (path.startsWith('http') ? path : `${SERVER}${path}`) : null);
