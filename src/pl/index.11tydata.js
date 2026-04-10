const pageData = require("../_data/pageData");

module.exports = {
  locale: "pl",
  currentNavKey: "home",
  pageData: pageData.pl.home,
  title: pageData.pl.home.title,
  seo_title: pageData.pl.home.seo_title,
  seo_description: pageData.pl.home.seo_description,
  excerpt: pageData.pl.home.excerpt,
  image: pageData.pl.featuredOffers[0]?.image || "/assets/img/placeholder-offer.svg",
  alternates: pageData.pl.home.alternates,
  featuredOffers: pageData.pl.featuredOffers,
  recentBlog: pageData.pl.recentBlog
};

