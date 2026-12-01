# E-commerce interaction plan

## State and navigation

Use original numeric IDs and verified categories from [products](../data/products.json) and [categories](../data/categories.json). Keep route, query, filters, sort and visible count in one view state. Derive the visible results, wishlist and cart totals from the catalogue and validated state. Catalogue options use the 108-product snapshot. The user can browse across all categories, including products unavailable for purchase.

Use same-document fragments for Home, Shop, category/collection results, product detail and wishlist. For example, `#shop?category=Healthcare` opens the catalogue and `#product/13` opens the shareable detail view. Encode and validate route values, with an accessible unavailable-product state and a clear Shop All link for unknown IDs. Keep query and filters in the catalogue fragment. Use history for intentional navigations and replace transient input state so Back does not step through keystrokes. Restore list position and filters after returning from a product. Direct detail links have a Shop All return path. The cart and mobile menu are overlays opened from the current view.

## Browse, search and filtering

| Interaction | Behavior and feedback |
| --- | --- |
| Search suggestions | Update after a short debounce. Match exact SKU, name and partial tokens, then category or subcategory. Normalize case and whitespace. Show up to six suggestions and a search-all action. Announce result counts politely and support arrows, Enter and Escape. A submitted search from the global header starts across all products. Within the catalogue, applying a filter narrows results with visible chips |
| Category filters | One primary category or All. Category menu and hero actions open preset results. Filter panel tracks a draft until Apply. Reset clears the active category, price and availability constraints while leaving an explicit search query intact |
| Price and stock filters | Inclusive selling-price range, with numeric labels and validation. Availability offers All, In stock or Out of stock based on the verified value. Clamp invalid bounds or ask for correction with inline feedback |
| Sorting | Source order by default. Offer price ascending, price descending, largest verified discount and name A–Z. Use source index to break ties. Price and discount sorts work on numeric values |
| Load More | Render an initial 20 results and append 20 per action. Counts use the complete filtered dataset. Filter or sort changes reset the batch. Announce additions and, if useful, focus the first new product link on explicit activation. Remove the control when all results are visible without losing focus |
| Empty results | Show the query or constraints and a relevant recovery action. Offer clear search, reset filters or browse categories. No synthetic results or products |
| Carousel | Manual controls with slide-specific labels, keyboard operation and optional swipe. Provide buttons beside the artwork even when swipe is available. A slide link opens its category. Disable animated movement for reduced motion |

## Product, wishlist and cart

- **Details.** Use a shareable product view with breadcrumbs, full title, price and MRP, verified discount, category, short description, stock and only the verified gallery assets. Include a labelled gallery with current image status. Display original pack options when present. Treat missing granular descriptions and claims as absent content and preserve original language when available.
- **Adding a product.** A card adds directly when there is a single verified pack option or product-level unit. Multiple options open details for selection. Require an explicit Add to Cart action after choosing. Confirm success with a polite live status and update the count without unexpectedly moving focus. Show “Out of stock” beside the disabled purchase control. Use a consistent message when the available snapshot quantity is already in the bag.
- **Wishlist.** Toggle locally by product ID using a pressed button. Include available and unavailable saved products with clear status. Empty state links to Shop All.
- **Cart drawer.** Show original image, name, selected pack when present, unit price, quantity and line total. Offer increment, decrement and explicit remove. Minimum retained quantity is one. Use the verified stock as a shared cap across all pack selections of a product because the source exposes product-level stock. Revalidate the cap and allowed pack on every mutation and on state restoration. Disable increment at the cap and give a discoverable explanation. Keep the subtotal equal to the sum of price in integer paise × quantity. Use INR formatting and omit shipping, tax and transaction promises where data and scope do not support them.
- **Persistence.** Store a small versioned set of wishlist IDs and cart entries with ID, selected pack and quantity when local storage is available. Reconcile invalid IDs, invalid packs and excessive quantities against the embedded snapshot and announce meaningful changes. Use session memory when the browser blocks or clears storage for local files. No personal information is collected.
- **Account and checkout.** Account shows a brief panel describing the available storefront functions. The cart ends at line items and subtotal with a continue-shopping action. Real sign-in, registration, payment, checkout submission and orders await separate approval.
- **Mobile menu and overlays.** Open one modal layer at a time, label dialogs, move focus on open, close on Escape or explicit close, and restore focus to the opener or an adjacent control if the opener is no longer present. Prevent background interaction during modal use. Handle focus after removals and hide inactive overlays from assistive technology.

## Phase 3 acceptance examples

1. Search by a verified title, SKU and category term. Use arrows and Enter in suggestions, then test a miss and recovery.
2. Combine category, price and stock. Clear filters, sort by discount, and use Load More until all 108 unfiltered products are reachable.
3. Open a product fragment directly, go back to the catalogue and verify state restoration. Follow an invalid fragment and recover using Shop All.
4. Add an available item, attempt to exceed its stock, verify exact INR subtotal, remove it and inspect the empty cart. Confirm all six unavailable products have disabled purchase actions.
5. Save and remove products in the wishlist. Exercise reloaded storage, invalid saved entries, and the storage-blocked fallback.
6. Repeat keyboard and screen-reader flows for suggestions, carousel, mobile menu, cart and empty states. Verify that reduced motion and network-disabled operation preserve all local features. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
