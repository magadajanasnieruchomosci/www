const site = require("./_data/site");
const content = require("../lib/content");

module.exports = class {
  data() {
    return {
      permalink: "/sitemap.xml"
    };
  }

  render() {
    const entries = content.getSitemapEntries();
    const urls = entries
      .map((entry) => {
        const alternates = Object.entries(entry.alternates || {})
          .map(
            ([locale, url]) =>
              `<xhtml:link rel="alternate" hreflang="${locale}" href="${new URL(url, site.siteUrl).toString()}"/>`
          )
          .join("");

        return `<url><loc>${new URL(entry.url, site.siteUrl).toString()}</loc>${alternates}</url>`;
      })
      .join("");

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`;
  }
};

