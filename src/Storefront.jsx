import { Icon } from './Icon';
import { Brand, Carousel, CategoryGrid, CategoryLinks, Navigation, ProductGrid, PromoGrid } from './components';
import { asset, collectionNames, data } from './catalogue';

export function Storefront({ active, query, onQuery, onSearch, browse, limit, wishlist, cart, banner, paused, autoplay, onBannerStep, shelves, shelf }) {
  return (
    <div id="store" hidden={!active}>
      <div className="announce"><button data-action="section" data-value="everyday-value">Explore current prices across our wellness &amp; care range.</button></div>
      <header className="store-header">
        <div className="wrap header-row">
          <div className="header-brand"><div id="header-brand"><Brand /></div></div>
          <form className="search" id="search" role="search" onSubmit={onSearch}>
            <span data-icon="search"><Icon name="search" /></span><label htmlFor="query" className="sr">Search products</label>
            <input id="query" type="search" placeholder="Search products" maxLength="100" autoComplete="off" value={query} onChange={event => onQuery(event.target.value)} /><button type="submit">Search</button>
          </form>
          <div className="header-actions">
            <button className="icon-btn" data-action="wishlist" aria-label="Wishlist"><span><Icon name="heart" /></span><span className="count" id="wish-count" hidden={!wishlist.length}>{wishlist.length}</span></button>
            <button className="icon-btn" data-action="cart" aria-label="Shopping bag"><span><Icon name="bag" /></span><span className="count" id="cart-count" hidden={!cart.length}>{cart.length}</span></button>
            <button className="icon-btn" id="account" data-action="account" aria-label="Account"><span><Icon name="user" /></span><small>Account</small></button>
            <button className="icon-btn mobile-menu" aria-label="Open menu" data-action="menu"><Icon name="menu" /></button>
          </div>
        </div>
        <Navigation selection={browse?.navigation} />
      </header>
      <main id="store-main" tabIndex="-1">
        <h1 className="sr">Girna Healthcare</h1>
        <section id="browse" className="wrap section results" hidden={!browse} aria-labelledby="browse-title">
          <div className="section-head"><h2 id="browse-title" tabIndex={-1}>{browse?.title}</h2><button className="text-btn" data-action="clear">Close results</button></div>
          <div className="results-toolbar"><p id="result-count" className="muted">{browse?.items.length ?? 0} {browse?.items.length === 1 ? "product" : "products"}</p></div><ProductGrid id="result-grid" products={browse?.items.slice(0, limit) ?? []} wishlist={wishlist} cart={cart} />
          <div className="empty" id="no-results" hidden={Boolean(browse?.items.length)}>No matching products. Try a product name or browse a category.</div>
          <button className="btn outline more" id="more-results" data-action="more" hidden={!browse || browse.items.length <= limit}>Load more</button>
        </section>
        <div id="home-content" hidden={Boolean(browse)}>
          <Carousel index={banner} paused={paused} autoplay={autoplay} onStep={onBannerStep} />
          <section className="wrap section" id="categories" aria-labelledby="categories-title">
            <div className="section-head"><h2 id="categories-title" tabIndex="-1">Shop by Category</h2><button className="text-btn" data-action="collection" data-value="all">Shop all</button></div>
            <CategoryGrid />
          </section>
          <section className="wrap section" id="everyday-care" aria-labelledby="care-title">
            <div className="section-head"><h2 id="care-title">Everyday Care</h2><button className="text-btn" data-action="collection" data-value="care">View all<span className="sr"> Everyday Care</span></button></div>
            <ProductGrid id="care-grid" products={shelves.care} wishlist={wishlist} cart={cart} />
          </section>
          <section className="value" id="everyday-value" aria-labelledby="value-title">
            <div className="wrap value-layout">
              <div className="value-copy"><h2 id="value-title">Everyday Value</h2><p>Explore current prices across our wellness &amp; care range.</p><button className="btn outline" data-action="collection" data-value="deals">Explore deals</button></div>
              <PromoGrid />
            </div>
          </section>
          <section className="wrap section" aria-labelledby="featured-title">
            <div className="section-head"><h2 id="featured-title">{collectionNames[shelf]}</h2><button className="text-btn" id="featured-all" data-action="collection" data-value={shelf}>View all<span className="sr"> {collectionNames[shelf]}</span></button></div>
            <div className="switcher" aria-label="Product collections"><button data-action="shelf" data-value="featured" aria-pressed={shelf === "featured"}>Featured Products</button><button data-action="shelf" data-value="deals" aria-pressed={shelf === "deals"}>Best Deals</button></div>
            <ProductGrid id="featured-grid" products={shelves.featured} wishlist={wishlist} cart={cart} />
          </section>
          <section className="wellness" aria-labelledby="wellness-title">
            <div className="wrap">
              <div className="section-head"><h2 id="wellness-title">Healthcare &amp; Wellness</h2></div>
              <div className="wellness-layout"><div className="wellness-copy"><img id="wellness-image" src={asset(data.authArt)} alt="" loading="lazy" /><strong>Explore everyday wellness</strong><button className="text-btn" data-action="category" data-value="Healthcare">Shop healthcare</button></div><ProductGrid id="wellness-grid" products={shelves.wellness} wishlist={wishlist} cart={cart} /></div>
            </div>
          </section>
          <section className="wrap section" aria-labelledby="recommended-title">
            <div className="section-head"><h2 id="recommended-title">Just For You</h2><button className="text-btn" data-action="collection" data-value="recommended">View all<span className="sr"> Just For You</span></button></div>
            <ProductGrid id="recommended-grid" products={shelves.recommended} wishlist={wishlist} cart={cart} />
          </section>
          <section className="about" id="about" aria-labelledby="about-title">
            <div className="wrap about-layout">
              <h2 id="about-title" tabIndex="-1">About Girna Healthcare</h2>
              <p id="about-copy">{data.about}</p>
            </div>
          </section>
        </div>
      </main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-company"><div className="footer-brand-frame" id="footer-brand"><Brand /></div><p id="footer-description">{data.about}</p></div>
            <div><h3>Explore</h3><button data-action="home">Home</button><button data-action="collection" data-value="all">Shop all</button><button data-action="section" data-value="about">About Girna Healthcare</button></div>
            <div><h3>Product Categories</h3><div id="footer-categories"><CategoryLinks /></div></div>
            <div><h3>Account &amp; Help</h3><button data-action="account">Account</button><button data-action="wishlist">Wishlist</button><button data-action="help">Shopping help</button><button data-action="privacy">Privacy Policy</button></div>
          </div>
          <div className="footer-legal">
            <small>© 2026 Girna Healthcare Pvt Ltd</small>
            <small className="footer-credit">Designed by <a href="https://devnectar.in/" target="_blank" rel="noopener">DevNectar</a></small>
          </div>
          
        </div>
      </footer>
      <nav className="mobile-nav" aria-label="Mobile shopping navigation">
        <button data-action="home"><span><Icon name="home" /></span>Home</button>
        <button data-action="section" data-value="categories"><span><Icon name="grid" /></span>Categories</button>
        <button data-action="orders"><span><Icon name="orders" /></span>Orders</button>
        <button data-action="account"><span><Icon name="user" /></span>Profile</button>
      </nav>
    </div>
  );
}

