# Phase 3.0 client approval prototype

**1 December 2026 (IST)**

## Preview

Open [girnahealthcare.html](../girnahealthcare.html) directly in Chrome or Edge. The local file needs no server, installation, or internet connection. The first visit shows the splash for about 1.6 seconds before Sign In. Choose **Continue as Guest** to open the storefront immediately. To demonstrate the forms, use a sample address such as `demo@example.test`, a sample mobile number such as `9000000000`, and a demo password. Sign-up requires at least eight password characters and matching confirmation. A fresh browser session with the bare filename shows the splash again. Direct links to `#signin`, `#signup`, and `#home` open the named screen.

## Implemented

| Screen | Client preview |
| --- | --- |
| Splash | Centered original logo, cream and soft-green background, fade and loading indicator |
| Sign In | Desktop artwork and form split, compact mobile layout, email/mobile and password validation, password reveal, Remember Me checkbox, password-recovery information, registration navigation and guest entry |
| Sign Up | Full name, email, mobile, password and confirmation, field-specific validation, two password controls, simulated success and guest entry |
| Homepage | Desktop header and categories, mobile menu and bottom navigation, three original hero slides, five category tiles, curated original collections, Everyday Value, Best Deals, Healthcare & Wellness, About, and footer with guest-accessible shopping help and source Privacy Policy |

The homepage also supports search by name, SKU or category terms, category browsing, collection results, Load More, empty states, and in-memory wishlist and shopping bag with removal and subtotal. Product cards retain source prices, discounts and stock labels, with disabled purchase controls for unavailable products. Carousel next, previous, direct slide selection, artwork buttons, and pause are interactive. Rotation pauses on hover, while focus is in the carousel, while a dialog is open, or when the page is hidden. Reduced motion skips the splash animation and disables initial autoplay.

## Standalone file and assets

The delivered HTML is **4,460,523 bytes (4.46 MB)**. It embeds all 108 verified catalogue records, 107 distinct primary product images, original artwork for all three banners and promotional illustrations, category artwork, the source placeholder for AAYURVEDA, the Girna logo, and Playfair Display and Inter fonts. Duplicate image bytes are embedded once. WebP delivery versions retain the proportions and content of the source artwork. The original files remain in the workspace. The 119 embedded image assets decoded in Chrome.

Phase 3.0 uses one primary image per product. Additional original product images remain available for the later detail experience. Featured Products can repeat a verified product from another shelf to fill its row when the original collections overlap. The support email is omitted as a contact action pending confirmation. The original Privacy Policy is presented as source copy.

## Browser verification

Chrome opened the local file with networking disabled. The full interactive paths were exercised at **1440 × 1000** and **390 × 844**, including validation, simulated sign-in and sign-up, guest entry, browser Back, three carousel slides, category browsing, search, wishlist, bag updates, Escape dismissal and mobile menu. A direct-home keyboard check verified the Skip to products link. Offline catalogue browsing reached all 108 products and confirmed that all six unavailable products disable purchasing.

| Tested widths | Everyday Care columns | Mobile bottom navigation | Horizontal overflow |
| --- | ---: | --- | --- |
| 320, 360, 390 px | 2 | Visible | None observed |
| 768 px | 3 | Hidden | None observed |
| 1024, 1280 px | 4 | Hidden | None observed |
| 1366, 1440, 1920 px | 5 | Hidden | None observed |

At all nine widths the sign-in, sign-up and homepage layouts passed the width checks. Each tested product row aligned to within 1 px, with packaging set to contain. The offline browser recorded zero HTTP requests and zero console errors. The visual and responsive checks used Chromium. Other browser engines and physical devices remain unverified.

## Screenshots

| Screen | Desktop 1440 px | Mobile 390 px |
| --- | --- | --- |
| Splash | [Desktop](screenshots/phase-3-prototype/1440-splash.png) | [Mobile](screenshots/phase-3-prototype/390-splash.png) |
| Sign In | [Desktop](screenshots/phase-3-prototype/1440-sign-in.png) | [Mobile](screenshots/phase-3-prototype/390-sign-in.png) |
| Sign Up | [Desktop](screenshots/phase-3-prototype/1440-sign-up.png) | [Mobile](screenshots/phase-3-prototype/390-sign-up.png) |
| Homepage | [Desktop full page](screenshots/phase-3-prototype/1440-homepage.png) | [Mobile viewport](screenshots/phase-3-prototype/390-homepage-viewport.png) · [Mobile full page](screenshots/phase-3-prototype/390-homepage.png) |

The mobile full-page capture positions the bottom navigation at the end of the image to expose the entire page. The viewport capture shows its normal fixed position.

## Limits and pending functionality

Authentication and recovery are demonstrations. The Remember Me control is visual. Demo form values are cleared on successful navigation, and the page has no request or submission path for form data. Wishlist and bag changes reset on refresh. Orders opens an explanatory preview state. The bag uses the source stock flag to limit available items to one unit per product.

After client approval, the remaining work includes full product details and galleries, richer search and filters, persistent cart and wishlist, and any separately authorized accounts, checkout, payments or order functionality. Confirm stock semantics, support details and missing policy copy before release. The live storefront and Phase 1 and 2 artifacts were preserved.
