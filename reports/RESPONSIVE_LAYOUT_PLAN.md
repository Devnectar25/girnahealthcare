# Responsive layout plan

Use breakpoints based on available content width. A 1440 px cap applies to the usable content area, inside its outer page gutters. The header background can span the viewport while inner controls align with the main grid. Container widths include neither outer gutter. The numbers below are design targets for CSS pixels at default zoom.

| Viewport | Outer gutter | Content width | Product gap | Product columns | Approx. card width | Shell |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 320 | 12 | 296 | 8 | 2 when content fits | 144 | Compact header and mobile bottom bar |
| 360 | 16 | 328 | 12 | 2 | 158 | Compact header and mobile bottom bar |
| 390 | 16 | 358 | 16 | 2 | 171 | Compact header and mobile bottom bar |
| 768 | 24 | 720 | 16 | 3 | 229 | Tablet header and category menu |
| 1024 | 24 | 976 | 24 | 4 | 226 | Horizontal desktop header and navigation |
| 1280 | 32 | 1216 | 24 | 4 | 286 | Horizontal desktop header and navigation |
| 1366 | 32 | 1302 | 24 | 5 | 241 | Horizontal desktop header and navigation |
| 1440 | 32 | 1376 | 24 | 5 | 256 | Horizontal desktop header and navigation |
| 1920 | 32 minimum | 1440 | 24 | 5 | 269 | Centered desktop shell with remaining space as margin |

## Layout rules

- **Below 768 px.** Group menu and logo on the left, reserve account access inside the menu and keep cart in the header. Search spans its own row. The shopping bar gives Home, Shop, Wishlist and Cart direct access. Use one fixed bottom region with measured height and safe-area padding. Give the page matching clearance and hide or make underlying controls inert when a full overlay is open. Scroll or reflow the header normally so a fixed top and bottom stack cannot trap content.
- **768–1023 px.** Show logo, search and utility controls in an adaptive row with compact menu access. Category links may use a wrapping second row when they fit. Tablet uses no bottom bar. Use three product columns and aim for four only where space permits based on the desktop breakpoint.
- **1024 px and above.** Use a dedicated approximately 72–80 px header row and a 44–48 px category row. Announcement, when enabled, adds about 32 px and may expand for text zoom. Keep the header in document flow initially. Use four product columns until 1344 px, then five. Category navigation stays horizontal in normal desktop conditions and wraps or collapses when enlarged text requires it.
- **Narrow reflow.** Permit labels and prices to wrap. At 320 px test the longest source title, prices, wishlist and Add to Cart together. Collapse to one column when enlarged text or available space would otherwise force clipping. Category tiles can wrap to two or three mobile columns. Use five columns for wide desktop. No horizontal viewport overflow.
- **Hero.** Size the image frame around the active source aspect ratio with a stable reserved area, around 3:1 for the overall stage. Contain the image when ratios differ. On narrow phones keep the original artwork visible and place the browse action and controls in a separate HTML strip. Controls stay out of product artwork.
- **Catalogue filters.** Use a top-row toolbar with a filter panel or drawer and a separate sort control. Keep full content-width product grids at every specified viewport. Compact panels are viewport-height with internal scrolling for filters. Desktop cart and filter drawers target 400–440 px. Mobile overlays occupy the available viewport and respect safe areas. Product details use a responsive grid on desktop and stack media above text on mobile.
- **About, help and footer.** Use two columns where room permits and stack at compact widths. Footer groups target four columns on desktop and two on tablet. Preserve reading order in a single column at narrow widths.

## Verification matrix

Open every specified width in Chrome and spot-check another engine. Confirm header labels, menu access, first and final catalogue rows, useful focus order, viewport width, bottom safe area, and 44 px mobile tap targets. Repeat compact tests with the on-screen keyboard visible, landscape orientation, 200% text zoom and a 320 CSS px reflow scenario. Exercise open cart, product gallery, one-line and five-line card titles, empty search, and tabbing across the lower edge of the viewport. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
