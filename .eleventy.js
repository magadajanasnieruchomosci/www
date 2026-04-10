const { I18nPlugin } = require("@11ty/eleventy");
const site = require("./src/_data/site");
const contentLib = require("./lib/content");

function getByPath(object, path) {
  return path.split(".").reduce((value, key) => {
    if (value && Object.prototype.hasOwnProperty.call(value, key)) {
      return value[key];
    }

    return undefined;
  }, object);
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(I18nPlugin, {
    defaultLanguage: "pl"
  });

  eleventyConfig.addWatchTarget("./content/");
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "public/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "admin": "admin" });

  eleventyConfig.addFilter("locale_url", (entry, locale) => {
    if (!entry) {
      return locale === "pl" ? "/" : `/${locale}/`;
    }

    if (typeof entry === "string") {
      const normalized = entry.startsWith("/") ? entry : `/${entry}`;
      return locale === "pl" ? normalized : `/${locale}${normalized}`;
    }

    return entry.urls?.[locale] || entry.url || "/";
  });

  eleventyConfig.addFilter("t", (locale, key) => {
    const dictionary = site.ui[locale] || site.ui.pl;
    return getByPath(dictionary, key) ?? key;
  });

  eleventyConfig.addFilter("formatPrice", (offer, locale = "pl") => {
    if (!offer || typeof offer.price !== "number") {
      return "";
    }

    const currency = offer.currency || "PLN";
    const formatterLocale = locale === "pl" ? "pl-PL" : "en-GB";

    return new Intl.NumberFormat(formatterLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0
    }).format(offer.price);
  });

  eleventyConfig.addFilter("formatArea", (value, locale = "pl") => {
    if (!value && value !== 0) {
      return "";
    }

    return locale === "pl" ? `${value} m²` : `${value} sq m`;
  });

  eleventyConfig.addFilter("formatDate", (value, locale = "pl") => {
    if (!value) {
      return "";
    }

    return new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-GB", {
      dateStyle: "medium",
      timeZone: "UTC"
    }).format(new Date(value));
  });

  eleventyConfig.addFilter("absoluteUrl", (path) => {
    return new URL(path, site.siteUrl).toString();
  });

  eleventyConfig.addFilter("flagEmoji", (country = "") => {
    const code = site.countryFlags[country] || site.countryFlags[country.toLowerCase()] || "";
    if (!code) {
      return "";
    }

    return code
      .toUpperCase()
      .split("")
      .map((character) => String.fromCodePoint(character.charCodeAt(0) + 127397))
      .join("");
  });

  eleventyConfig.addFilter("videoEmbed", (url = "") => {
    if (!url) {
      return null;
    }

    if (url.includes("youtube.com/watch")) {
      const videoId = new URL(url).searchParams.get("v");
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }

    if (url.includes("youtu.be/")) {
      const videoId = url.split("youtu.be/")[1]?.split("?")[0];
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }

    if (url.includes("vimeo.com/")) {
      const videoId = url.split("vimeo.com/")[1]?.split("?")[0];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }

    return null;
  });

  eleventyConfig.addFilter("isDirectVideo", (url = "") => {
    return [".mp4", ".webm", ".ogg"].some((extension) => url.toLowerCase().includes(extension));
  });

  eleventyConfig.addCollection("allPagesForSitemap", () => {
    return contentLib.getSitemapEntries();
  });

  return {
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    }
  };
};
