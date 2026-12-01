# Phase 2 design plan

**Girna Healthcare Pvt Ltd · 1 December 2026 (IST) · Planning approved inputs, development pending**

## Design direction

Build a desktop-first storefront with a compact header and prominent search, a centered content area capped at 1440 px, and white, cream and soft-green surfaces. Forest green identifies navigation and primary actions. Original product packaging stays fully visible. Mobile uses the same shopping model with a menu, two-column cards where they fit and a dedicated bottom bar.

The Phase 1 verifier passed against 108 products, five customer-facing categories, 170 unique product images, 233 original assets and all 15 JSON files. The design uses the verified snapshot prices, IDs, names and stock values. Phase 1 identified a large header, hard-to-reach support information, keyboard barriers, and no shareable product views. Those findings inform the layout and interactions. [Phase 1 verification](PHASE_1_SUMMARY.md) · [UI/UX audit](UI_UX_AUDIT.md) · [Asset manifest](../data/asset-manifest.json)

| Specification | Coverage |
| --- | --- |
| [Homepage structure](HOMEPAGE_STRUCTURE.md) | Content order, product selection and source artwork |
| [Design system](DESIGN_SYSTEM.md) | Tokens, contrast, type, cards and component states |
| [Responsive layout](RESPONSIVE_LAYOUT_PLAN.md) | Nine viewport targets, header and grid behavior |
| [Shopping interactions](ECOMMERCE_INTERACTION_PLAN.md) | Catalogue, routes, filters, wishlist, cart and accessibility |

## Content decisions and scope

- Use all three original hero banners and the verified category names. Preserve the original homepage collection ordering in source data. Suppress repeat cards in the initial homepage when enough distinct products are available. Open the full original collection through its link.
- Use “Best Deals” as a shelf sorted by verified discounts. Use “Just For You” as an editorial shelf with fixed catalogue IDs. Both labels describe navigation within the catalogue and require no promotional eligibility or personalization claims.
- Treat the announcement bar as conditional. If used at launch, its copy can point to the catalogue or use the verified title tagline. Shipping promises, coupon codes and sale deadlines require approval. The original Everyday Value countdown stays out of the plan because it has no verified expiry.
- AAYURVEDA keeps the source placeholder. About uses the verified company description. Publish the Privacy document from the snapshot as dated source copy, subject to content review before public launch. Support and privacy mailboxes require owner confirmation. Omit unavailable contact details, policy links, reviews, certifications and claims from the customer-facing interface.
- Account opens an informational panel for this standalone storefront. Real authentication, payments, checkout and order submission require a later approval. Use a local cart and wishlist, with verified stock as a conservative cart ceiling. The snapshot exposes 0 or 1 and does not establish warehouse inventory.
- Shareable product fragments are planned. A fragment works when the recipient can access the same HTML file. Hosted indexing and canonical product URLs would require a later deployment decision.

## Standalone delivery architecture

Deliver a single HTML5 file with embedded CSS, vanilla JavaScript and a JSON payload. Use semantic HTML for the shell, a common product renderer, CSS media queries and a small state model for route, filters, sort, shelf, cart and wishlist. Bundle a curated media table keyed by original asset hash. Use local product IDs and image keys in JSON. Include only the approved copy and data consumed by the interface. Normalize prices to integer paise for cart arithmetic while preserving source values for display. Encode embedded JSON safely, inserting catalogue copy as text. No runtime CDN, fetch or build system is required by the delivered file.

### Asset and performance strategy

- Preserve the original files. Generate temporary delivery derivatives from the verified original bytes during implementation. Start with a 480 px contain-friendly primary product derivative and one approximately 960 px detail rendition for each verified gallery image. Embed each distinct binary once. Where the primary image is already a gallery image, justify a second size against measured bytes and displayed quality. PNG or WebP are candidates, selected by visual comparison with the original, especially at label edges.
- Use optimized banner derivatives that preserve composition and lettering. Only create a second responsive size when it yields a meaningful visual or decoding benefit, since both variants add bytes to the file. Preserve the original logo artwork and reuse source SVGs for illustrations and supported icons.
- The full recovered set is about 43.5 MB in binary form. Base64-embedding it wholesale would take about 58 MB before markup. Budget **12 MB** for the shipped HTML as a planning target. Measure on representative samples first, prioritize readable packaging, and document any justified variance. Base64 typically adds about one third to binary size. Lazy image assignment saves initial decoding and rendering, while embedded bytes still contribute to startup file size.
- Render the active hero with dimensions and high fetch priority, assign later slides near interaction, and defer below-fold image assignment and all detail gallery work until needed. Reserve layout dimensions, render catalogue batches, and load only needed licensed WOFF2 fonts. Use no third-party scripts or tracking.

## Phase 3 implementation and acceptance checklist

- [ ] Confirm approved content flags, exact collection rules, and account panel copy.
- [ ] Verify input snapshots and embed all 108 products with original names, prices, stock, category and working image associations.
- [ ] Create and compare delivery image derivatives, include font licences, record output bytes and test with networking disabled.
- [ ] Build the header, homepage, catalogue and footer with the agreed card, overlay and navigation patterns.
- [ ] Cover deep links, Back and Forward, searches with zero results, filters, sorting, pagination, unavailable products, and local storage failures.
- [ ] Test all nine widths, 200% text zoom, 320 CSS px reflow, keyboard-only use, screen reader status announcements, focus return, and reduced motion. Validate final rendered surfaces against WCAG 2.2 AA targets. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [ ] Compare prices and calculated totals with source fixtures. Verify that quantity limits and stale cart reconciliation use the same stock rules.
- [ ] Open the HTML directly and through a local server. Verify zero required network requests, no missing images, and no payment, registration or order submission actions.
- [ ] Report final HTML size, implementation limitations, and supported browser checks before delivery.

Phase 2 ends with these specifications. Development begins after approval.
