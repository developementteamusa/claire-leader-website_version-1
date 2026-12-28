export default function sitemap() {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return site ? [{ url: site, changeFrequency: "monthly", priority: 1 }] : [];
}
