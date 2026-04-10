const pageData = require("../_data/pageData");

module.exports = {
  locale: "en",
  pageData: pageData.en.about,
  title: pageData.en.about.title,
  seo_title: pageData.en.about.seo_title,
  seo_description: pageData.en.about.seo_description,
  lead: pageData.en.about.excerpt,
  alternates: pageData.en.about.alternates,
  faq: require("../_data/site").ui.en.about.faq
};
