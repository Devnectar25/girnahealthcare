# Design system

## Colour and contrast

| Token | Value | Intended use |
| --- | --- | --- |
| Primary | `#174D36` | Primary filled actions, price and active text, light-surface borders |
| Primary Dark | `#103B29` | Pressed primary action, headings and stronger focus treatment |
| Secondary | `#377A4C` | Secondary link text on approved light surfaces |
| Accent | `#65A943` | Decorative markers and badge fills with dark text |
| Soft Green | `#EAF3E8` | Filter chips, badges and quiet bands |
| Background | `#F8FCF7` | Page background |
| Warm Cream | `#F7F4EB` | Editorial and support bands |
| White | `#FFFFFF` | Cards, header, panels and text on primary |
| Text | `#24332B` | Body, pricing context and text on light fills |

Computed contrast ratios include white on Primary **9.76:1**, Text on Background **12.79:1**, Primary Dark on Warm Cream **11.37:1**, Secondary on Soft Green **4.56:1**, and Text on Accent **4.62:1**. White on Accent measures **2.87:1** and is unsuitable for text. Reserve pale borders for decoration and use Primary for required boundaries on light surfaces. Use a two-tone focus outline across mixed backgrounds and verify at least 3:1 where the indicator or control boundary conveys state. Target 4.5:1 for normal text and 3:1 for qualifying large text. Validate practical rendered states at implementation. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Type and space

| Role | Mobile | Desktop | Family and weight |
| --- | --- | --- | --- |
| Page H1 | 28–34 px | 36–44 px | Playfair Display 600 |
| Section H2 | 23–27 px | 28–34 px | Playfair Display 600 |
| Section H3 | 18–20 px | 20–24 px | Playfair Display 600 |
| Body | 15–16 px | 16 px | Inter 400 |
| Controls and nav | 14–15 px | 14–16 px | Inter 500–600 |
| Product title and price | 14–15 px | 15–16 px | Inter 600 |
| Supporting labels | 12–13 px | 13–14 px | Inter 400–500 |

Use relative units, body line-height 1.5 and display line-height around 1.18. Use Georgia and serif for display fallback, and system-ui and sans-serif for interface fallback. Playfair Display is present in the extracted font inventory. Inter is a proposed addition for Phase 3. Bundle the appropriate licensed font and OFL text if selected, with system fallback available offline. [Original font inventory](../data/asset-manifest.json) · [Inter licence](https://github.com/rsms/inter/blob/master/LICENSE.txt)

Use an 8 px spacing scale through 8, 16, 24, 32, 40, 48, 64 and 80 px, with 4 px for optical adjustments. Section gaps are 40–48 px on phones and 56–72 px on desktops. Use 8 px control radii, 12 px card and panel radii, and 16 px for the hero. Use 1 px borders and a restrained shadow, approximately `0 4px 16px rgba(16,59,41,.08)`. Motion is 120–200 ms for affordances, with a short optional scroll reveal. Content is visible by default, and reduced motion disables reveal, sliding and smooth scrolling.

## Components

- **Card.** White semantic article with a consistent image stage, preferably square, and 8–16 px internal image padding. Use `object-fit: contain` and preserve intrinsic dimensions. Overlay the verified discount badge and independent wishlist toggle without covering essential packaging. Below the image, render category, linked product name, current price, labeled struck-through MRP, textual stock and Add to Cart. Reserve a two-line title area at normal text sizes. The detail view always displays the full name. At enlarged text sizes allow expansion and align card actions using a flexible body and row sizing. Use text and a disabled purchase button for out-of-stock products. Ratings and stars are omitted.
- **Buttons and links.** Primary is white on forest green, with dark green hover and pressed states. Secondary uses a primary outline and pale hover fill. Text links underline on hover and focus and retain a visible focus indicator. Mobile actions target at least 44 × 44 CSS px where practical. The wishlist toggle has an accessible name and a pressed state. Decorative icons are hidden from assistive technology.
- **Search and filters.** A labeled field with visible focus, clear button, result status and suggestion list. Show active filters as removable chips and retain the numeric price labels. Associate all input constraints and error text programmatically.
- **Header, drawer and modal.** Reuse one source icon family where available. Use consistent 20–24 px glyph geometry within larger hit areas. The active overlay uses an accessible heading, explicit close control, keyboard focus management and scroll management. Apply stock and error states with text as well as colour.
- **Prices.** Display INR consistently using an India locale. Keep accessible current-price and MRP labels distinct and never encode a discount only as colour.

Use landmarks and ordered headings, a skip link, context-specific image alternatives, and selected or current states for navigation. Check focus is visible and stays clear of fixed UI. Use accessible controls for the carousel and keep rotation manual by default.
