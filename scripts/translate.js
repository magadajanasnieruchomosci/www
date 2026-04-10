#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const matter = require("gray-matter");
const fg = require("fast-glob");

const ROOT = process.cwd();
const SOURCE_LOCALE = "pl";
const FIELD_NAMES = [
  "title",
  "excerpt",
  "body",
  "district",
  "seo_title",
  "seo_description"
];
const DRY_RUN = process.argv.includes("--dry-run");
const CACHE_FILE = path.join(ROOT, ".translation-cache.json");
const DEEPL_API_KEY = process.env.DEEPL_API_KEY || "";
const TARGET_LANGS = (process.env.DEEPL_TARGET_LANGS || "EN-GB")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const localeDirectoryMap = {
  "EN-GB": "en"
};

function toDirectory(localeCode) {
  return localeDirectoryMap[localeCode] || localeCode.toLowerCase().split("-")[0];
}

function readCache() {
  if (!fs.existsSync(CACHE_FILE)) {
    return {};
  }

  try {
    return JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
  } catch {
    return {};
  }
}

function writeCache(cache) {
  if (DRY_RUN) {
    return;
  }

  fs.writeFileSync(CACHE_FILE, `${JSON.stringify(cache, null, 2)}\n`);
}

function createHash(payload) {
  return crypto.createHash("sha256").update(payload).digest("hex");
}

function readMarkdown(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  return {
    data: parsed.data,
    body: parsed.content.trim()
  };
}

async function translateText(text, targetLang) {
  if (!text) {
    return text;
  }

  if (DRY_RUN) {
    return `[${targetLang}] ${text}`;
  }

  const response = await fetch("https://api-free.deepl.com/v2/translate", {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${DEEPL_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text: [text],
      source_lang: "PL",
      target_lang: targetLang,
      tag_handling: "html"
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`DeepL ${response.status}: ${errorBody}`);
  }

  const payload = await response.json();
  return payload.translations?.[0]?.text || text;
}

async function processFile(filePath, cache) {
  const source = readMarkdown(filePath);
  const sourceHash = createHash(JSON.stringify({
    frontmatter: FIELD_NAMES.reduce((accumulator, field) => {
      if (field !== "body") {
        accumulator[field] = source.data[field] || "";
      }
      return accumulator;
    }, {}),
    body: source.body
  }));

  for (const targetLang of TARGET_LANGS) {
    const targetDirectory = toDirectory(targetLang);
    const targetPath = filePath.replace(`${path.sep}${SOURCE_LOCALE}${path.sep}`, `${path.sep}${targetDirectory}${path.sep}`);
    const cacheKey = `${targetDirectory}:${path.relative(ROOT, filePath)}`;

    let target = {
      data: {},
      body: ""
    };
    let targetExists = fs.existsSync(targetPath);

    if (targetExists) {
      target = readMarkdown(targetPath);

      if (target.data.translation_auto === false) {
        console.log(`pominięto (ręczne tłumaczenie): ${path.relative(ROOT, targetPath)}`);
        continue;
      }
    }

    const unchanged = cache[cacheKey] === sourceHash && targetExists;
    if (unchanged) {
      console.log(`pominięto (bez zmian): ${path.relative(ROOT, targetPath)}`);
      continue;
    }

    if (!DRY_RUN && !DEEPL_API_KEY) {
      console.warn(`pominięto (brak DEEPL_API_KEY): ${path.relative(ROOT, targetPath)}`);
      continue;
    }

    const translatedFrontmatter = { ...target.data };
    for (const field of FIELD_NAMES) {
      if (field === "body") {
        continue;
      }
      if (source.data[field]) {
        try {
          translatedFrontmatter[field] = await translateText(source.data[field], targetLang);
        } catch (error) {
          console.error(`błąd tłumaczenia pola ${field} w ${path.relative(ROOT, filePath)}: ${error.message}`);
          translatedFrontmatter[field] = target.data[field] || source.data[field];
        }
      }
    }

    let translatedBody = target.body;
    try {
      translatedBody = await translateText(source.body, targetLang);
    } catch (error) {
      console.error(`błąd tłumaczenia treści w ${path.relative(ROOT, filePath)}: ${error.message}`);
      translatedBody = target.body || source.body;
    }

    const nextData = {
      ...source.data,
      ...translatedFrontmatter,
      translation_auto: true,
      source_hash: sourceHash
    };

    const payload = matter.stringify(translatedBody, nextData);

    if (DRY_RUN) {
      console.log(`${targetExists ? "aktualizacja" : "utworzenie"}: ${path.relative(ROOT, targetPath)}`);
      continue;
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, payload);
    cache[cacheKey] = sourceHash;
    console.log(`${targetExists ? "zaktualizowano" : "utworzono"}: ${path.relative(ROOT, targetPath)}`);
  }
}

async function main() {
  const files = await fg("content/pl/**/*.md", { cwd: ROOT, absolute: true });
  const cache = readCache();

  if (!DRY_RUN && !DEEPL_API_KEY) {
    console.warn("Brak DEEPL_API_KEY. Automatyczne tłumaczenia zostaną pominięte, ale build nie zostanie przerwany.");
  }

  for (const filePath of files) {
    try {
      await processFile(filePath, cache);
    } catch (error) {
      console.error(`błąd pliku ${path.relative(ROOT, filePath)}: ${error.message}`);
    }
  }

  writeCache(cache);
}

main().catch((error) => {
  console.error(`błąd krytyczny: ${error.message}`);
  process.exitCode = 1;
});
