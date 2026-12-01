# Phase 1 final verification

**Verified 1 December 2026 (IST)**

| Measure | Verified result |
| --- | ---: |
| Distinct storefront HTTP pages discovered / analyzed | 1 / 1 |
| Named client-side views discovered / inspected | 11 / 11 |
| Customer-facing categories / raw feed category records | 5 / 7 |
| Unique products / unique SKUs | 108 / 108 |
| Storefront in stock / out of stock | 102 / 6 |
| Products with a valid local primary image | 108 / 108 |
| Valid local additional product image references | 63 / 63 |
| Unique product image files | 170 |
| Hero banners / promotional illustrations | 3 / 3 |
| Unique recovered assets | 233 |
| Duplicate asset occurrences identified | 75 |
| Unresolved discovered asset references / broken local image references | 0 / 0 |
| JSON files / supplied source files verified | 15 / 40 |

## Catalogue and pricing

I checked all 108 names, IDs, SKUs, MRPs, selling prices, discounts and stock values against the captured public feed. Every product maps to exactly one display category.

| Category | Products |
| --- | ---: |
| Personal Care | 36 |
| Home Care | 5 |
| Food & Beverages | 4 |
| Healthcare | 61 |
| AAYURVEDA | 2 |

Selling prices range from **₹45 to ₹1,200**, MRPs from **₹50 to ₹1,999**, and displayed discounts from **8% to 50%**. No price or discount discrepancies were found. The storefront reports stock as 0 or 1 and treats 1 as the orderable quantity. Warehouse quantities remain unverified.

| Product | MRP | Selling price | Discount | Storefront stock |
| --- | ---: | ---: | ---: | --- |
| ACI | ₹1,999 | ₹1,200 | 40% | In stock |
| GIRNA KARPOORA SHUDDHI | ₹140 | ₹126 | 10% | Out of stock |
| GIRNA TRIFALA PRAKRUTI | ₹180 | ₹162 | 10% | Out of stock |
| GIRNA DISH WASH | ₹149 | ₹134 | 10% | Out of stock |
| BODY LOTION | ₹399 | ₹360 | 10% | Out of stock |
| VD OK GLOW | ₹350 | ₹315 | 10% | Out of stock |
| GIRNA TOILET CLEANER | ₹119 | ₹107 | 10% | Out of stock |

The [full product inventory](PRODUCT_INVENTORY.csv) lists every product name, price, discount, and stock value. [Structured product records](../data/products.json) include the original image URLs and local paths.

## Assets and brand

- The 108 primary and 63 additional references all resolve to readable local files and match their manifest hashes. The 171 distinct public product image URLs resolve to 170 unique files because two URLs serve identical bytes.
- All 206 image and SVG files decoded successfully and matched their recorded dimensions. All 27 font files passed binary signature checks. The 233 unique asset total includes these fonts. The two accompanying font licence documents are counted separately.
- The three hero banners are from the original carousel. The three promotional illustrations are from the hidden Featured Collections section. The asset total also includes four dedicated category graphics, the original logo, 24 icons and related graphics, and one payment graphic.
- The [original Girna logo](../assets/logos/girna-healthcare-pvt-ltd-0e793665b242.png) is a 1280 × 1280 PNG. The captured theme CSS uses primary forest green `#174D36`, secondary greens `#103B29`, `#377A4C` and `#3E7937`, accent green `#65A943`, light background `#F8FCF7`, text `#28372E`, and dark background `#101C14`. Typography uses Poppins and Playfair Display. [Brand identity](../data/brand-identity.json)

[Asset manifest](../data/asset-manifest.json) · [Asset inventory](ASSET_INVENTORY.csv) · [Hero artwork inventory](../data/banners.json)

## Live access and recovery check

- Direct public GET requests returned HTTP 200 for the homepage and both catalogue endpoints. All three response hashes matched the Phase 1 snapshots. The storefront exposes an unpaginated public catalogue and opens products in a shared modal. The original audit recorded HTTP 404 for the sitemap and robots file. The number of unpublished products or unlinked pages remains unknown. [Original storefront](https://girnahealthcare.net/) · [Products feed](https://girnahealthcare.net/api/products) · [Category feed](https://girnahealthcare.net/api/catalog)
- I rechecked the saved HTML, the decoded MHTML, and the supporting files for missing content and artwork. Both saved storefronts show the same 23 Category preview IDs, all present in the public feed. Prices and MRPs matched on the captured cards. All 31 embedded MHTML image parts were accounted for by hash. The local sources did not yield a dedicated AAYURVEDA graphic, so its original generic placeholder is retained.
- About, Privacy and offer copy are available. Official address, phone, social links, certifications, and separate Contact, Terms, shipping, returns, cancellation and FAQ pages remain missing. The published support and privacy emails are on `dealsvault.store` and their ownership and routing are unverified.
- The feed is missing 33 subcategory values and two pack-weight values. It supplies short descriptions for all products. Separate detailed descriptions, specifications, ingredients, benefits, usage and safety fields remain unavailable. Original packaging images are preserved without transcribing product claims.
- Desktop and mobile Chrome replay verified guest search, category expansion, product details, wishlist, cart quantity controls and sign-in gates using captured public responses. Member data, signed-in checkout and transactions remain outside the verified scope. [Browser evidence](../original-source/snapshots/browser-replay.json) · [Missing content](MISSING_CONTENT.md)

## Redesign opportunities and readiness

1. Make product cards, category controls and dialogs keyboard accessible. Label search and make current filters visible and easy to clear.
2. Give products and categories shareable URLs. Load the public catalogue independently of account status. Put About, support and policies in guest-accessible navigation.
3. Reduce the tall mobile header and rethink the fixed desktop bottom bar. Preserve legible packaging in product cards and use responsive delivery for the three hero PNGs, which total 5.74 MB.
4. Clarify the stock flag and reconcile Cash on Delivery copy with the QR payment option described in the storefront code.

The verified catalogue, original artwork and brand assets are ready for professional redesign planning. Before launch, confirm the support channels and policies, obtain authoritative product details, clarify stock semantics, and validate signed-in ordering. The supplied originals still match their recorded hashes. The reserved `girnahealthcare.html` remains zero bytes, and redesign is awaiting approval.

[Website audit](WEBSITE_AUDIT.md) · [UI/UX audit](UI_UX_AUDIT.md) · [Content inventory](CONTENT_INVENTORY.csv) · [Source and validation inventory](../original-source/source-inventory.json)
