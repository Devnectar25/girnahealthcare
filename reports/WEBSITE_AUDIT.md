# Girna Healthcare website audit

Audit date **1 December 2026 (India Standard Time)**. The storefront presents itself as **Girna Healthcare Pvt Ltd**, with **Wellness & Everyday Care** in the page title. This phase covers public storefront research, extraction, and asset recovery. [Original storefront](https://girnahealthcare.net/)

## Sources and scope

- The homepage was the only distinct HTTP storefront page discovered. It contains 11 named client-side views and separate dialogs. Product details open in a modal. The server returned 404 for both `robots.txt` and `sitemap.xml`. The discovered page, views, and request outcomes are in the [source inventory](../original-source/source-inventory.json).
- The storefront loads the complete exposed catalogue from two public GET feeds. The product endpoint returned an unpaginated array of 108 records. The category endpoint returned seven raw categories. The client groups the catalogue into five display categories, shows short previews for each, and expands the selected category through **View All**. Product imagery uses lazy loading on cards. The extraction enumerated image URLs from the feed directly. [Products feed](https://girnahealthcare.net/api/products) · [Catalogue feed](https://girnahealthcare.net/api/catalog)
- Analysis used the live homepage, CSS, JavaScript, font CSS, public media, the saved HTML and support tree, and the decoded MHTML. The archive records 30 November 2026 at 18:59:55 GMT, equivalent to 1 December at 00:29:55 IST. A local Chrome replay used the captured public responses and blocked outbound browser requests, including the account endpoint. No credentials, private records, form submissions, orders, or payments were involved. [Browser replay](../original-source/snapshots/browser-replay.json)

## Company, storefront and content

| Area | Recovered evidence |
| --- | --- |
| Company | Original logo and wordmark, page title, About copy, brands named in the store, and published contact email strings |
| Public supporting copy | About, Privacy, Offers, and interface text for cancellation, returns and exchanges |
| Navigation | Shared header and drawer, account prompt, search, wishlist and bag, plus bottom tabs for Home, Categories, Orders and Profile |
| Homepage | Hero carousel → Shop by Category → Everyday Care → Everyday Value → hidden Featured Collections → Featured Products → Just For You |
| Brand | Forest and leaf green, Playfair Display and Poppins, CSS light/dark variables, button styles, card rules and breakpoints |
| Footer | Drawer copyright line and fixed bottom navigation. No conventional footer was present in the markup |

See [company](../data/company.json), [homepage](../data/homepage.json), [navigation](../data/navigation.json), [policies](../data/policies.json), [brand identity](../data/brand-identity.json), and [content inventory](CONTENT_INVENTORY.csv).

### Catalogue

| Display category | Raw category IDs | Products |
| --- | --- | ---: |
| Personal Care | 1, 3 | 36 |
| Home Care | 2 | 5 |
| Food & Beverages | 4, 6 | 4 |
| Healthcare | 5 | 61 |
| AAYURVEDA | 11 | 2 |
| **Total** | **7** | **108** |

The browser normalizes names such as `COSMATIC` and `FOOD & BEVERGED`. The original spellings and raw category IDs are preserved alongside the customer-facing names. Some product records already carry the name `Healthcare`, while the raw category response calls it `HEALTH CARE`. Individual product and category permalinks were not exposed by the storefront. [Categories](../data/categories.json) · [Product inventory](PRODUCT_INVENTORY.csv)

### Existing shopping functionality

| Feature | Evidence |
| --- | --- |
| Search | Client-side matching on product title, display category, SKU, subcategory and pack size. Search hits and empty state replayed |
| Category browsing | Group previews, View All, category chips, price ceiling, pack and color controls, and sorting. Healthcare View All checked against 61 feed IDs |
| Product details | Shared gallery modal, price and MRP, brand, pack selection, stock and add-to-bag controls. The feed provides only 0 or 1 for stock, which the storefront treats as available units |
| Wishlist | Guests can save in the current page session. Signed-in persistence is present in the public client code |
| Bag | Guest bag, line items, quantity controls and stock ceiling. Empty and populated guest states replayed |
| Registration and sign-in | Public forms. Submission was outside the audit |
| Checkout | Sign-in gate, address selection, QR payment option with payment screenshot upload, and Cash on Delivery appear in source. The payment and order workflow was reviewed as code |
| Orders and profile | Sign-in gate for orders, profile, addresses, reviews and settings. The application includes order tracking, cancellation, return and exchange interface states |
| Promotions | Three hero slides, an Everyday Value panel, and three category descriptions in Offers. Countdown is initialized relative to page load and hidden |
| About and Privacy | Both copies arrive in the public HTML. Their menu links are in account-gated Settings |

[Functionality inventory](../data/functionality.json)

## Live and saved comparison

- Both saved captures contain 23 unique Category preview cards. Each of those IDs appears in the live feed, which exposes 108 records. Compared prices and MRPs matched for the captured cards. The five category names and the ordering of Everyday Care, Featured Products, and Just For You matched all three sources.
- The live HTML starts with empty catalogue containers that the JavaScript fills. The saved captures retain populated card markup. A sealed archive opened on its own may therefore look complete while still representing previews.
- The live template and saved HTML retain a hidden Featured Collections section. The MHTML version omits that section from its rendered snapshot. Three collection illustrations were recovered from public URLs and the supplied support files.
- The saved standalone CSS and JavaScript match the corresponding live files by SHA-256. The MHTML has separately serialized CSS, which is preserved for inspection. The two Google Fonts stylesheet variants point to different delivered font binaries.
- The artwork on slides 1 and 3 says **Shop Now**. Slide 2 has no printed button label. All three entire slides are buttons in the storefront. Slide 3 visibly says **Hair, skin & body essentials.** and its HTML alt text uses a different description. Both sources are preserved. [Banner inventory](../data/banners.json)

## Validation

- Verified 108 unique product IDs, 108 unique SKUs and complete mappings into the five display categories. All exported selling prices, MRPs and discount percentages match the feed. Rounded discount recomputations agree for all records with positive MRP.
- Recovered assets were grouped by SHA-256. Raster and SVG assets were decoded to pixels for validation. Fonts were checked for recognized binary signatures and retained with the applicable OFL texts. The two licence documents are excluded from the 233 asset count.
- Every recovered manifest path resolves to the recorded content hash. The 40 supplied source files and their copies match by SHA-256. The reserved redesign file remains zero bytes.

[Asset inventory](ASSET_INVENTORY.csv) · [Source and validation inventory](../original-source/source-inventory.json) · [Missing content](MISSING_CONTENT.md)
