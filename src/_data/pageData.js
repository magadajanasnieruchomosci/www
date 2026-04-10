const content = require("../../lib/content");

module.exports = {
  pl: {
    home: content.getPage("pl", "home"),
    about: content.getPage("pl", "o-mnie"),
    contact: content.getPage("pl", "kontakt"),
    featuredOffers: content.getRecentOffers("pl"),
    recentBlog: content.getRecentBlog("pl"),
    listing: content.getListingData("pl")
  },
  en: {
    home: content.getPage("en", "home"),
    about: content.getPage("en", "o-mnie"),
    contact: content.getPage("en", "kontakt"),
    featuredOffers: content.getRecentOffers("en"),
    recentBlog: content.getRecentBlog("en"),
    listing: content.getListingData("en")
  }
};

