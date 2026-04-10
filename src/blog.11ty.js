const content = require("../lib/content");

module.exports = class {
  data() {
    return {
      posts: content.getBlogPages(),
      pagination: {
        data: "posts",
        size: 1,
        alias: "pageData"
      },
      layout: "layouts/blog-post.njk",
      eleventyComputed: {
        title: (data) => data.pageData.title,
        seo_title: (data) => data.pageData.seo_title,
        seo_description: (data) => data.pageData.seo_description || data.pageData.excerpt,
        excerpt: (data) => data.pageData.excerpt,
        locale: (data) => data.pageData.locale,
        alternates: (data) => data.pageData.alternates,
        currentNavKey: "blog"
      },
      permalink: ({ pageData }) => `${pageData.url}index.html`
    };
  }

  render(data) {
    return data.pageData.body;
  }
};
