# Moving to a custom domain

Checklist for moving the site from `bitpayanam.github.io` to a domain of its own, written for `bitpayanam.dev` bought at Cloudflare Registrar. Do the steps in order; nothing here is needed until the domain is bought.

## 1. Buy the domain

Buy `bitpayanam.dev` at Cloudflare Registrar with blog.rakuram@gmail.com (2FA on). Cloudflare then also runs its DNS.

## 2. Verify the domain on GitHub first

Organization **bitpayanam** → Settings → Pages → **Add a domain** → `bitpayanam.dev`. GitHub shows a TXT record named `_github-pages-challenge-bitpayanam`; add it in Cloudflare DNS, press **Verify**, and keep the record for good. This stops other GitHub accounts from publishing on the domain.

## 3. Point the domain at GitHub Pages

1. Repository → Settings → Pages → **Custom domain**: `bitpayanam.dev` → Save. (Add it here before the DNS records.)
2. Cloudflare DNS, all records set to **DNS only** (grey cloud), so GitHub can issue the HTTPS certificate:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (four records) |
   | AAAA | `@` | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 (four records) |
   | CNAME | `www` | `bitpayanam.github.io` |

   No wildcard (`*`) records.
3. When the Pages settings show the certificate is ready, tick **Enforce HTTPS**. `www.bitpayanam.dev` and `bitpayanam.github.io` now redirect to `https://bitpayanam.dev/`.

## 4. Change the site

One pull request into `site`: set `site: 'https://bitpayanam.dev'` in `site/astro.config.ts`. Everything else (canonical links, sitemap, RSS, Open Graph) follows from it. Check that the deploy works and that a few old `bitpayanam.github.io/posts/...` links land on the same post at the new address.

## 5. Move Search Console

1. Search Console → **Add property** → **Domain** → `bitpayanam.dev`. It gives a TXT value (`google-site-verification=...`); add it as a TXT record on `@` in Cloudflare DNS (or let Search Console add it, if it offers Cloudflare) and press **Verify**. A Domain property covers `www`, `https` and every subdomain at once.
2. **Sitemaps** in the new property: submit `https://bitpayanam.dev/sitemap-index.xml`.
3. In the old property `https://bitpayanam.github.io/` → Settings → **Change of address** → pick `bitpayanam.dev` → Validate and update. Do this soon after step 3, while the old property is still verified. Both properties must be in the same Google account.
4. Keep `googleSiteVerification` in `site.config.ts`; it does no harm.

Do not plan a second move later: Google asks site owners not to chain moves.

## 6. Update everything that links to the site

GitHub organization profile, LinkedIn, YouTube channel links, Kit (form and emails), GoatCounter site settings, Giscus (if used), and any post that links to its own old address.
