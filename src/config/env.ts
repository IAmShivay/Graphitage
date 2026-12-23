import {
  ENVIRONMENTS,
  Environment,
  FRONTEND_DEFAULTS,
} from '../constants/index';

const rawAppEnv = process.env.NEXT_PUBLIC_APP_ENV as Environment;
const validEnvironments = Object.values(ENVIRONMENTS);
const appEnv: Environment = validEnvironments.includes(rawAppEnv)
  ? rawAppEnv
  : FRONTEND_DEFAULTS.APP_ENV;

export const env = {
  appEnv,
  apiUrl: process.env.NEXT_PUBLIC_API_URL || FRONTEND_DEFAULTS.API_URL,
  isDev: appEnv === ENVIRONMENTS.DEVELOPMENT,
  isQA: appEnv === ENVIRONMENTS.QA,
  isProd: appEnv === ENVIRONMENTS.PRODUCTION,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "") : null,
  ndaUrl: process.env.NEXT_PUBLIC_NDA_URL || null,
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
  buildYear: process.env.NEXT_PUBLIC_BUILD_YEAR,
};
