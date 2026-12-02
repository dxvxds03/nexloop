// Production = Build mit NEXLOOP_ENV=production (in Cloudflare Workers Builds nur für den
// Produktions-Build gesetzt) oder lokaler Build ohne Workers-CI. Alles andere ist Vorschau.
export const isProduction =
  process.env.NEXLOOP_ENV === 'production' || !process.env.WORKERS_CI_BRANCH;
