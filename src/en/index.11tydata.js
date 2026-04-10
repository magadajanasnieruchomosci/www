const pageData = require("../_data/pageData");

module.exports = {
  locale: "en",
  currentNavKey: "home",
  pageData: pageData.en.home,
  title: pageData.en.home.title,
  seo_title: pageData.en.home.seo_title,
  seo_description: pageData.en.home.seo_description,
  excerpt: pageData.en.home.excerpt,
  image: pageData.en.featuredOffers[0]?.image || "/assets/img/placeholder-offer.svg",
  alternates: pageData.en.home.alternates,
  featuredOffers: pageData.en.featuredOffers,
  recentBlog: pageData.en.recentBlog
};
