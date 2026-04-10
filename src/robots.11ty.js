const site = require("./_data/site");

module.exports = class {
  data() {
    return {
      permalink: "/robots.txt"
    };
  }

  render() {
    return `User-agent: *
Allow: /

Sitemap: ${new URL("/sitemap.xml", site.siteUrl).toString()}
`;
  }
};

