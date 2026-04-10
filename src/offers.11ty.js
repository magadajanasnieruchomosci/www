const content = require("../lib/content");

module.exports = class {
  data() {
    return {
      offers: content.getOfferPages(),
      pagination: {
        data: "offers",
        size: 1,
        alias: "pageData"
      },
      layout: "layouts/offer.njk",
      eleventyComputed: {
        title: (data) => data.pageData.title,
        seo_title: (data) => data.pageData.seo_title,
        seo_description: (data) => data.pageData.seo_description,
        excerpt: (data) => data.pageData.excerpt,
        image: (data) => data.pageData.image,
        locale: (data) => data.pageData.locale,
        alternates: (data) => data.pageData.alternates,
        currentNavKey: "offers",
        pageData: (data) => data.pageData
      },
      permalink: ({ pageData }) => `${pageData.url}index.html`
    };
  }

  render(data) {
    return data.pageData.body;
  }
};
