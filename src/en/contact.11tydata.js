const pageData = require("../_data/pageData");

module.exports = {
  locale: "en",
  pageData: pageData.en.contact,
  title: pageData.en.contact.title,
  seo_title: pageData.en.contact.seo_title,
  seo_description: pageData.en.contact.seo_description,
  lead: require("../_data/site").ui.en.contact.lead,
  alternates: pageData.en.contact.alternates
};
