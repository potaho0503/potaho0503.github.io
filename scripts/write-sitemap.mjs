import {readdirSync,readFileSync,writeFileSync} from "node:fs";
import path from "node:path";
// Change this one line if the site moves to another address.
const origin="https://potaho0503.github.io";
const skipped=/^(?:en\/)?(?:_next|admin|search|publications|404|_not-found)(?:\/|$)/;

export function writeSitemap(directory) {
  const pages=readdirSync(directory,{recursive:true}).map(name=>name.split(path.sep).join("/"))
    .filter(name=>/(?:^|\/)index\.html$/.test(name)).map(name=>name.slice(0,-"index.html".length))
    .filter(name=>!skipped.test(name))
    .filter(name=>{const html=readFileSync(path.join(directory,name,"index.html"),"utf8");return !/<meta name="robots" content="[^"]*noindex/.test(html) && !html.includes("페이지로 이동 · Open page");})
    .sort();
  const known=new Set(pages),url=name=>origin+"/"+name;
  const entries=pages.map(name=>{
    const korean=name.replace(/^en\//,""),english="en/"+korean;
    const alternates=known.has(korean) && known.has(english) ? [["ko",korean],["en",english]].map(([language,target])=>
      `<xhtml:link rel="alternate" hreflang="${language}" href="${url(target)}"/>`).join("") : "";
    return `<url><loc>${url(name)}</loc>${alternates}</url>`;
  });
  writeFileSync(path.join(directory,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`);
  writeFileSync(path.join(directory,"robots.txt"),`User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);
  return pages.length;
}
