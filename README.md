# Magda Janas Nieruchomości

Repozytorium zawiera generator statycznej strony WWW dla biura nieruchomości. Projekt działa na `Eleventy 11ty v3`, publikuje gotowy statyczny build do `_site/`, korzysta z `Decap CMS` pod `/admin`, a tłumaczenia treści obsługuje skrypt integrujący `DeepL`.

Najważniejsza zasada redakcyjna: `content/pl/` jest źródłem prawdy dla treści. Klient edytuje przede wszystkim polskie pliki, a pozostałe wersje językowe są tworzone lub odświeżane automatycznie, dopóki wpis ma ustawione `translation_auto: true`.

## Struktura repozytorium

```text
.
├── .eleventy.js
├── .gitignore
├── PROMPT.md
├── README.md
├── admin
│   ├── config.yml
│   └── index.html
├── content
│   ├── en
│   │   ├── blog
│   │   │   └── 2024-01-10-jak-przygotowac-mieszkanie-do-sprzedazy.md
│   │   ├── offers
│   │   │   ├── 2024-01-01-mieszkanie-krakow.md
│   │   │   └── 2024-01-02-apartament-barcelona.md
│   │   └── pages
│   │       ├── home.md
│   │       ├── kontakt.md
│   │       └── o-mnie.md
│   └── pl
│       ├── blog
│       │   └── 2024-01-10-jak-przygotowac-mieszkanie-do-sprzedazy.md
│       ├── offers
│       │   ├── 2024-01-01-mieszkanie-krakow.md
│       │   └── 2024-01-02-apartament-barcelona.md
│       └── pages
│           ├── home.md
│           ├── kontakt.md
│           └── o-mnie.md
├── lib
│   └── content.js
├── netlify.toml
├── package-lock.json
├── package.json
├── scripts
│   └── translate.js
└── src
    ├── _data
    │   ├── i18n
    │   │   ├── en.json
    │   │   └── pl.json
    │   ├── pageData.js
    │   └── site.js
    ├── _includes
    │   ├── layouts
    │   │   ├── base.njk
    │   │   ├── blog-post.njk
    │   │   ├── offer.njk
    │   │   └── page.njk
    │   └── partials
    │       ├── footer.njk
    │       ├── header.njk
    │       ├── offer-card.njk
    │       ├── schema-agent.njk
    │       ├── schema-offer.njk
    │       └── seo-meta.njk
    ├── assets
    │   ├── css
    │   │   └── main.css
    │   ├── img
    │   │   └── placeholder-offer.svg
    │   └── js
    │       └── offer-filter.js
    ├── blog.11ty.js
    ├── en
    │   ├── about.11tydata.js
    │   ├── about.njk
    │   ├── contact.11tydata.js
    │   ├── contact.njk
    │   ├── en.11tydata.js
    │   ├── index.11tydata.js
    │   ├── index.njk
    │   ├── offers.11tydata.js
    │   ├── offers.njk
    ├── offers.11ty.js
    ├── pl
    │   ├── index.11tydata.js
    │   ├── index.njk
    │   ├── kontakt.11tydata.js
    │   ├── kontakt.njk
    │   ├── o-mnie.11tydata.js
    │   ├── o-mnie.njk
    │   ├── oferty.11tydata.js
    │   ├── oferty.njk
    │   └── pl.11tydata.js
    ├── robots.11ty.js
    └── sitemap.11ty.js
```

## Jak uruchomić lokalnie

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Tryb developerski bez wywołań do DeepL:

   ```bash
   npm run dev
   ```

   Komenda uruchamia skrypt tłumaczeń w trybie `--dry-run`, a potem startuje serwer 11ty.

   Jeśli chcesz testować panel `/admin` lokalnie, uruchom równolegle także:

   ```bash
   npm run cms:proxy
   ```

   Decap CMS wymaga lokalnego proxy backendu. Zgodnie z dokumentacją Decap, dla pracy lokalnej trzeba włączyć `local_backend` w `config.yml` i uruchomić `decap-server`. W tym repo skrypt `cms:proxy` nasłuchuje jawnie na `0.0.0.0:8081`, więc panel może działać także pod adresem LAN, np. `192.168.x.x`.

3. Pełny build z tłumaczeniami:

   ```bash
   DEEPL_API_KEY=twoj_klucz SITE_URL=https://twojadomena.pl npm run build
   ```

4. Podgląd planu tłumaczeń bez zapisu:

   ```bash
   npm run translate:dry
   ```

## Wymagane zmienne środowiskowe

- `DEEPL_API_KEY`: klucz API DeepL Free albo Pro.
- `DEEPL_TARGET_LANGS`: lista języków rozdzielona przecinkami, np. `EN-GB,DE,FR`. Domyślnie `EN-GB`.
- `SITE_URL`: publiczny adres kanoniczny strony, np. `https://www.example.com`.

Klucz DeepL pobierzesz z panelu konta DeepL po włączeniu API. `SITE_URL` ustawiasz w zmiennych środowiskowych Netlify albo lokalnie przed buildem.

## Wdrożenie na Netlify

1. Utwórz nowy serwis na Netlify i połącz go z repozytorium.
2. Upewnij się, że gałęź wdrożeniowa to `main`.
3. Netlify odczyta `netlify.toml` automatycznie. Build command to `node scripts/translate.js && npx @11ty/eleventy`, a katalog publikacji to `_site`.
4. W ustawieniach środowiska dodaj `DEEPL_API_KEY`, `DEEPL_TARGET_LANGS` i `SITE_URL`.
5. Włącz `Netlify Identity` oraz `Git Gateway`, jeśli chcesz korzystać z panelu `/admin`.
6. Po skonfigurowaniu DNS możesz odkomentować przykładowe przekierowania w `netlify.toml`.

## Jak działa warstwa treści

- Polski katalog `content/pl/` jest nadrzędny i redagowany ręcznie.
- Skrypt `scripts/translate.js` porównuje hash źródłowego pliku z cache i aktualizuje odpowiedniki w innych językach.
- Jeśli w tłumaczeniu ustawisz `translation_auto: false`, skrypt całkowicie pomija ten plik.
- Cache trafia do `.translation-cache.json` i jest ignorowany przez Git.

## Jak dodać nowy język

1. Dodaj kod języka do `admin/config.yml` w sekcji `i18n.locales`, a jeśli ma być domyślny edycyjnie nadal polski, pozostaw `default_locale: pl`.
2. Dodaj nowy kod do `site.locales` w [`src/_data/site.js`](/home/alukaszuk/projects/magdajanasnieruchomosci/www/src/_data/site.js).
3. Rozszerz mapowanie i obsługę nowego katalogu w [`scripts/translate.js`](/home/alukaszuk/projects/magdajanasnieruchomosci/www/scripts/translate.js).
4. Dodaj plik słownika interfejsu w `src/_data/i18n/`.
5. Jeśli potrzebujesz osobnych ścieżek adresów URL, uzupełnij mapowanie w [`lib/content.js`](/home/alukaszuk/projects/magdajanasnieruchomosci/www/lib/content.js).

## Jak oznaczyć tłumaczenie jako ręczne

Ustaw `translation_auto: false` w pliku tłumaczenia lub w Decap CMS. Od tego momentu skrypt nie będzie nadpisywał treści podczas builda.

## Jak dodawać i edytować oferty w Decap CMS

1. Zaloguj się do `/admin`.
2. Wejdź do kolekcji `Oferty nieruchomości`.
3. Dodaj nową ofertę albo edytuj istniejącą pozycję.
4. Uzupełnij pola wspólne, a treści opisowe wpisuj po polsku.
5. Zdjęcia dodawaj w sekcji galerii, a filmy w sekcji `Filmy / spacery wideo`.
6. Po zapisaniu build utworzy lub odświeży tłumaczenia automatyczne dla innych języków.

## Jak zmienić logo i dane biura

W Decap CMS wejdź do kolekcji `Ustawienia strony`, a następnie otwórz plik `Dane marki i kontaktu`. Tam klientka może samodzielnie podmienić logo, poprawić telefon, e-mail, adres i linki społecznościowe bez edycji kodu.

## Uwagi wdrożeniowe

- Dokumentacja repozytorium jest prowadzona po polsku.
- Domyślny język interfejsu CMS i źródło prawdy dla treści to polski.
- Angielska warstwa treści istnieje wyłącznie jako publikowany wariant językowy strony.
