# Release checklist

Keep main stable. Use feature/demo-mvp for work and preview builds. Review changes and merge after checks pass.

1. Import the private GitHub repository in Vercel, choose Next.js, Node 24 and main for production. Use npm ci with lifecycle scripts enabled and npm run build. No keys needed.
2. Test the preview using the demo guide. Check local worker requests, camera fallback, reset, mobile layout and both integrity results. Repeat on the production hostname after merging.
3. After smoke tests, add legal.fwdp.org in Vercel Domains if authorized. In Cloudflare for fwdp.org create a DNS-only CNAME named legal using the exact target Vercel supplies. Add only requested ownership records. If a record conflicts, resolve ownership before changing anything.
4. Verify DNS, certificate and HTTPS on the custom domain. Retest the tour and capture on an actual phone. Storage starts fresh on each origin. Roll back to a known good deployment if checks fail.

These are manual deployment steps. No hosting or DNS changes are made by the app.
