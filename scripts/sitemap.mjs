// Régénère sitemap.xml à chaque build (npm run build) avec la date du jour.
import { writeFileSync } from 'node:fs';

const pages = ['', 'driver/standings', 'team/standings', 'pilotes', 'pilotes/face-to-face', 'teams', 'races', 'standings/evolution'];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>https://racequery.fr/${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync('dist/race-query/browser/sitemap.xml', xml);
