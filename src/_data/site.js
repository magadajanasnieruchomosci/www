const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, relativePath), "utf8"));
}

function readYaml(relativePath) {
  const filePath = path.join(process.cwd(), relativePath);

  if (!fs.existsSync(filePath)) {
    return {};
  }

  return yaml.load(fs.readFileSync(filePath, "utf8")) || {};
}

const settings = readYaml("content/pl/settings/site.yml");

const siteUrl =
  process.env.SITE_URL ||
  process.env.URL ||
  "http://localhost:8080";

module.exports = {
  title: settings.site_name || "Magda Janas Nieruchomości",
  description:
    settings.site_description ||
    "Butikowe doradztwo w sprzedaży i wynajmie nieruchomości w Polsce oraz wybranych lokalizacjach zagranicznych.",
  siteUrl,
  locale: "pl",
  locales: ["pl", "en"],
  currentYear: new Date().getFullYear(),
  brand: {
    logo: {
      src: settings.logo || "/uploads/logo-magda-janas.svg",
      alt: settings.logo_alt || "Logo Magda Janas Nieruchomości"
    }
  },
  business: {
    name: settings.business_name || settings.site_name || "Magda Janas Nieruchomości",
    phone: settings.phone || "+48 600 700 800",
    email: settings.email || "kontakt@magdajanasnieruchomosci.pl",
    address: {
      streetAddress: settings.address?.street || "ul. Karmelicka 12",
      postalCode: settings.address?.postal_code || "31-128",
      addressLocality: settings.address?.city || "Kraków",
      addressCountry: settings.address?.country_code || "PL"
    },
    sameAs: [
      settings.social?.facebook,
      settings.social?.instagram,
      settings.social?.linkedin
    ].filter(Boolean)
  },
  navigation: {
    pl: [
      { label: "Start", url: "/" },
      { label: "Oferty", url: "/oferty/" },
      { label: "O mnie", url: "/o-mnie/" },
      { label: "Kontakt", url: "/kontakt/" }
    ],
    en: [
      { label: "Home", url: "/en/" },
      { label: "Offers", url: "/en/offers/" },
      { label: "About", url: "/en/about/" },
      { label: "Contact", url: "/en/contact/" }
    ]
  },
  social: {
    instagram: settings.social?.instagram || "https://www.instagram.com/",
    facebook: settings.social?.facebook || "https://www.facebook.com/",
    linkedin: settings.social?.linkedin || "https://www.linkedin.com/"
  },
  countryFlags: {
    Polska: "PL",
    polska: "PL",
    Poland: "PL",
    poland: "PL",
    Hiszpania: "ES",
    hiszpania: "ES",
    Spain: "ES",
    spain: "ES",
    Niemcy: "DE",
    niemcy: "DE",
    Germany: "DE",
    germany: "DE",
    Francja: "FR",
    france: "FR",
    Włochy: "IT",
    włochy: "IT",
    Italy: "IT",
    italy: "IT"
  },
  ui: {
    pl: readJson("./i18n/pl.json"),
    en: readJson("./i18n/en.json")
  }
};
