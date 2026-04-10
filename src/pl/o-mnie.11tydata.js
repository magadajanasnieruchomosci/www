const pageData = require("../_data/pageData");

module.exports = {
  locale: "pl",
  pageData: pageData.pl.about,
  title: pageData.pl.about.title,
  seo_title: pageData.pl.about.seo_title,
  seo_description: pageData.pl.about.seo_description,
  lead: pageData.pl.about.excerpt,
  alternates: pageData.pl.about.alternates,
  faq: require("../_data/site").ui.pl.about.faq
};
