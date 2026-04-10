const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const SUPPORTED_LOCALES = ["pl", "en"];

const pageSlugMap = {
  home: { pl: "", en: "" },
  "o-mnie": { pl: "o-mnie", en: "about" },
  kontakt: { pl: "kontakt", en: "contact" }
};

const staticLabels = {
  status: {
    pl: {
      "na sprzedaż": "Na sprzedaż",
      "na wynajem": "Na wynajem",
      sprzedane: "Sprzedane",
      wynajęte: "Wynajęte"
    },
    en: {
      "na sprzedaż": "For sale",
      "na wynajem": "For rent",
      sprzedane: "Sold",
      wynajęte: "Rented"
    }
  },
  property_type: {
    pl: {
      mieszkanie: "Mieszkanie",
      dom: "Dom",
      "lokal użytkowy": "Lokal użytkowy",
      działka: "Działka",
      inne: "Inne"
    },
    en: {
      mieszkanie: "Apartment",
      dom: "House",
      "lokal użytkowy": "Commercial space",
      działka: "Plot",
      inne: "Other"
    }
  }
};

function safeReadDir(directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory).filter((entry) => entry.endsWith(".md"));
}

function sortableDateValue(value) {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }

  return String(value);
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeGallery(items, fallbackTitle) {
  return ensureArray(items).map((item, index) => {
    if (typeof item === "string") {
      return {
        image: item,
        alt: `${fallbackTitle} ${index + 1}`,
        caption: ""
      };
    }

    return {
      image: item.image,
      alt: item.alt || `${fallbackTitle} ${index + 1}`,
      caption: item.caption || ""
    };
  });
}

function normalizeVideos(items) {
  return ensureArray(items)
    .filter((item) => item && item.url)
    .map((item) => ({
      title: item.title || "",
      url: item.url
    }));
}

function slugifySegment(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function localePrefix(locale) {
  return locale === "pl" ? "" : `/${locale}`;
}

function withTrailingSlash(value) {
  if (value === "/") {
    return value;
  }

  return value.endsWith("/") ? value : `${value}/`;
}

function routeForPage(locale, slug) {
  const localizedSlug = pageSlugMap[slug]?.[locale] ?? slug;

  if (!localizedSlug) {
    return locale === "pl" ? "/" : `/${locale}/`;
  }

  return withTrailingSlash(`${localePrefix(locale)}/${localizedSlug}`);
}

function routeForOffer(locale, slug) {
  const segment = locale === "pl" ? "oferty" : "offers";
  return withTrailingSlash(`${localePrefix(locale)}/${segment}/${slug}`);
}

function routeForBlog(locale, slug) {
  const segment = locale === "pl" ? "blog" : "blog";
  return withTrailingSlash(`${localePrefix(locale)}/${segment}/${slug}`);
}

function readMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  return {
    ...parsed.data,
    body: parsed.content.trim(),
    filePath
  };
}

function mapOffer(locale, fileName) {
  const filePath = path.join(CONTENT_DIR, locale, "offers", fileName);
  const data = readMarkdownFile(filePath);
  const slug = data.slug || path.basename(fileName, ".md").replace(/^\d{4}-\d{2}-\d{2}-/, "");
  const canonicalBase = path.basename(fileName, ".md");

  return {
    ...data,
    locale,
    slug,
    fileName,
    canonicalBase,
    url: routeForOffer(locale, slug),
    image: normalizeGallery(data.gallery, data.title)[0]?.image || "/assets/img/placeholder-offer.svg",
    gallery: normalizeGallery(data.gallery, data.title),
    videos: normalizeVideos(data.videos),
    statusLabel: staticLabels.status[locale]?.[data.status] || data.status,
    propertyTypeLabel: staticLabels.property_type[locale]?.[data.property_type] || data.property_type
  };
}

function mapPage(locale, fileName) {
  const filePath = path.join(CONTENT_DIR, locale, "pages", fileName);
  const data = readMarkdownFile(filePath);
  const slug = path.basename(fileName, ".md");
  const canonicalBase = path.basename(fileName, ".md");

  return {
    ...data,
    locale,
    slug,
    fileName,
    canonicalBase,
    url: routeForPage(locale, slug)
  };
}

function mapBlog(locale, fileName) {
  const filePath = path.join(CONTENT_DIR, locale, "blog", fileName);
  const data = readMarkdownFile(filePath);
  const slug = data.slug || path.basename(fileName, ".md").replace(/^\d{4}-\d{2}-\d{2}-/, "");
  const canonicalBase = path.basename(fileName, ".md");

  return {
    ...data,
    locale,
    slug,
    fileName,
    canonicalBase,
    url: routeForBlog(locale, slug)
  };
}

function collectLocaleContent(locale) {
  return {
    offers: safeReadDir(path.join(CONTENT_DIR, locale, "offers"))
      .map((fileName) => mapOffer(locale, fileName))
      .sort((left, right) => sortableDateValue(right.date).localeCompare(sortableDateValue(left.date))),
    pages: safeReadDir(path.join(CONTENT_DIR, locale, "pages"))
      .map((fileName) => mapPage(locale, fileName)),
    blog: safeReadDir(path.join(CONTENT_DIR, locale, "blog"))
      .map((fileName) => mapBlog(locale, fileName))
      .sort((left, right) => sortableDateValue(right.date).localeCompare(sortableDateValue(left.date)))
  };
}

function attachAlternates(contentByLocale) {
  const buckets = {
    offers: new Map(),
    pages: new Map(),
    blog: new Map()
  };

  for (const locale of SUPPORTED_LOCALES) {
    for (const type of Object.keys(buckets)) {
      for (const entry of contentByLocale[locale][type]) {
        if (!buckets[type].has(entry.canonicalBase)) {
          buckets[type].set(entry.canonicalBase, {});
        }

        buckets[type].get(entry.canonicalBase)[locale] = entry.url;
      }
    }
  }

  for (const locale of SUPPORTED_LOCALES) {
    for (const type of Object.keys(buckets)) {
      contentByLocale[locale][type] = contentByLocale[locale][type].map((entry) => ({
        ...entry,
        alternates: buckets[type].get(entry.canonicalBase) || {}
      }));
    }
  }

  return contentByLocale;
}

function buildFilters(offers, locale) {
  const countries = new Set();
  const cities = new Set();
  const propertyTypes = new Set();
  let minPrice = Number.POSITIVE_INFINITY;
  let maxPrice = 0;
  let minArea = Number.POSITIVE_INFINITY;
  let maxArea = 0;

  for (const offer of offers) {
    if (offer.country) {
      countries.add(offer.country);
    }
    if (offer.city) {
      cities.add(offer.city);
    }
    if (offer.property_type) {
      propertyTypes.add(JSON.stringify({
        value: offer.property_type,
        label: staticLabels.property_type[locale]?.[offer.property_type] || offer.property_type
      }));
    }
    if (typeof offer.price === "number") {
      minPrice = Math.min(minPrice, offer.price);
      maxPrice = Math.max(maxPrice, offer.price);
    }
    if (typeof offer.area === "number") {
      minArea = Math.min(minArea, offer.area);
      maxArea = Math.max(maxArea, offer.area);
    }
  }

  return {
    countries: Array.from(countries).sort((left, right) => left.localeCompare(right)),
    cities: Array.from(cities).sort((left, right) => left.localeCompare(right)),
    propertyTypes: Array.from(propertyTypes).map((item) => JSON.parse(item)),
    price: {
      min: Number.isFinite(minPrice) ? minPrice : 0,
      max: Number.isFinite(maxPrice) ? maxPrice : 0
    },
    area: {
      min: Number.isFinite(minArea) ? minArea : 0,
      max: Number.isFinite(maxArea) ? maxArea : 0
    }
  };
}

function createData() {
  const contentByLocale = attachAlternates({
    pl: collectLocaleContent("pl"),
    en: collectLocaleContent("en")
  });

  return {
    locales: SUPPORTED_LOCALES,
    pageSlugMap,
    byLocale: contentByLocale,
    filters: {
      pl: buildFilters(contentByLocale.pl.offers, "pl"),
      en: buildFilters(contentByLocale.en.offers, "en")
    }
  };
}

function getData() {
  return createData();
}

function getSitemapEntries() {
  const data = createData();
  const entries = [];

  for (const locale of SUPPORTED_LOCALES) {
    for (const type of ["pages", "offers", "blog"]) {
      for (const entry of data.byLocale[locale][type]) {
        if (entry.locale !== locale) {
          continue;
        }

        entries.push({
          url: entry.url,
          locale,
          alternates: entry.alternates || {},
          updatedAt: entry.date || entry.updated_at || entry.filePath
        });
      }
    }
  }

  const unique = new Map();
  for (const entry of entries) {
    unique.set(`${entry.locale}:${entry.url}`, entry);
  }

  return Array.from(unique.values());
}

function getOfferPages() {
  const data = createData();
  return SUPPORTED_LOCALES.flatMap((locale) => data.byLocale[locale].offers);
}

function getBlogPages() {
  const data = createData();
  return SUPPORTED_LOCALES.flatMap((locale) => data.byLocale[locale].blog);
}

function getListingData(locale) {
  const data = createData();
  return {
    offers: data.byLocale[locale].offers,
    filters: data.filters[locale]
  };
}

function getPage(locale, slug) {
  const data = createData();
  return data.byLocale[locale].pages.find((page) => page.slug === slug);
}

function getRecentOffers(locale, limit = 3) {
  const data = createData();
  return data.byLocale[locale].offers.slice(0, limit);
}

function getRecentBlog(locale, limit = 3) {
  const data = createData();
  return data.byLocale[locale].blog.slice(0, limit);
}

module.exports = {
  getData,
  getSitemapEntries,
  getOfferPages,
  getBlogPages,
  getListingData,
  getPage,
  getRecentOffers,
  getRecentBlog,
  slugifySegment,
  routeForOffer,
  routeForBlog,
  routeForPage
};
