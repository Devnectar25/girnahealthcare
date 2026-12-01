import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { asset, data, displayCategory, money } from './catalogue';

export function Brand() {
  return (
    <a className="brand" href="#signin" data-action="restart" aria-label="Restart Girna Healthcare">
      <img src={asset(data.logo)} alt="Girna Healthcare Pvt Ltd" width={data.logoWidth} height={data.logoHeight} />
    </a>
  );
}

export function CategoryLinks({ className, selected }) {
  return data.categories.map(({ name }) => (
    <button key={name} className={className} data-action="category" data-value={name}
      aria-current={selected === name ? 'page' : undefined}>
      {displayCategory(name)}
    </button>
  ));
}

export function Navigation({ selection = { action: 'home' } }) {
  return (
    <nav className="wrap nav" id="desktop-nav" aria-label="Shop navigation">
      <button data-action="home" aria-current={selection.action === 'home' ? 'page' : undefined}>Home</button>
      <button data-action="collection" data-value="all"
        aria-current={selection.action === 'collection' && selection.value === 'all' ? 'page' : undefined}>Shop</button>
      <CategoryLinks selected={selection.action === 'category' ? selection.value : undefined} />
    </nav>
  );
}

export function CategoryGrid() {
  return (
    <div className="category-grid" id="category-grid">
      {data.categories.map(({ name, image }) => (
        <button key={name} className="category" data-action="category" data-value={name}>
          <span className="category-image">
            <img src={asset(image)} alt="" width="168" height="168" loading="lazy" />
          </span>
          <strong>{displayCategory(name)}</strong>
        </button>
      ))}
    </div>
  );
}

export function PromoGrid() {
  return (
    <div className="promo-grid" id="promo-grid">
      {data.promos.map(({ title, description, image }) => (
        <button key={title} className="promo" data-action="category" data-value={title}>
          <img src={asset(image)} alt="" width="1000" height="560" loading="lazy" />
          <span className="promo-copy"><strong>{title}</strong><span>{description}</span></span>
        </button>
      ))}
    </div>
  );
}

export function ProductImage({ product, compact = false }) {
  return compact
    ? <img src={asset(product.image)} alt="" width="55" height="60" />
    : <img src={asset(product.image)} alt={product.name} width="435" height="385" loading="lazy" decoding="async" />;
}

function ProductCard({ product, saved, inBag }) {
  const { id, name, category, price, mrp, discount, stock } = product;
  const available = stock > 0;
  return (
    <article className="product" data-product={id}>
      <div className="product-visual"><ProductImage product={product} /></div>
      {discount > 0 && <span className="discount">{discount}% off</span>}
      <button className="icon-btn wish" data-action="toggle-wish" data-value={id}
        aria-label={'Wishlist: ' + name} aria-pressed={saved}>
        <Icon name="heart" />
      </button>
      <div className="product-info">
        <p className="category-label">{displayCategory(category)}</p>
        <h3 className="product-name">{name}</h3>
        <p className="prices">
          <span><span className="sr">Selling price </span>{money.format(price / 100)}</span>
          <del><span className="sr">MRP </span>{money.format(mrp / 100)}</del>
        </p>
        <p className={available ? 'stock' : 'stock out'}>{available ? 'In stock' : 'Out of stock'}</p>
        <button className={inBag ? 'btn outline' : 'btn'} data-action="add" data-value={id} disabled={!available}>
          {!available ? 'Unavailable' : inBag ? 'In shopping bag' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ id, products, wishlist, cart }) {
  return (
    <div className="product-grid" id={id}>
      {products.map(product => (
        <ProductCard key={product.id} product={product} saved={wishlist.includes(product.id)} inBag={cart.includes(product.id)} />
      ))}
    </div>
  );
}

export function Carousel({ index, paused, autoplay, onStep }) {
  const stage = useRef(null);
  const region = useRef(null);
  const touchStart = useRef(null);
  const swipeUntil = useRef(0);
  const category = data.banners[index].category;

  useEffect(() => {
    if (!autoplay || paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !region.current.matches(':hover') && !region.current.contains(document.activeElement)) onStep(1);
    }, 8000);
    return () => clearInterval(timer);
  }, [autoplay, paused, onStep]);

  function handleKeys(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    onStep(event.key === 'ArrowRight' ? 1 : -1);
    if (event.target.classList.contains('slide')) {
      requestAnimationFrame(() => stage.current?.querySelector('.slide.active')?.focus({ preventScroll: true }));
    }
  }

  function startTouch(event) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY, id: touch.identifier } : null;
    swipeUntil.current = 0;
  }

  function endTouch(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = Array.from(event.changedTouches).find(item => item.identifier === start.id);
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 36 || Math.abs(dx) < 1.35 * Math.abs(dy)) return;
    swipeUntil.current = Date.now() + 450;
    onStep(dx < 0 ? 1 : -1);
  }

  return (
    <section ref={region} className="wrap hero-area" aria-label="Girna promotions" aria-roledescription="carousel" onKeyDown={handleKeys}>
      <div className="hero">
        <div className="hero-stage" id="hero-stage" ref={stage} onTouchStart={startTouch} onTouchEnd={endTouch}
          onTouchCancel={() => { touchStart.current = null; }}
          onClickCapture={event => {
            if (event.detail && Date.now() < swipeUntil.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}>
          {data.banners.map((banner, i) => (
            <button key={banner.image} className={i === index ? 'slide active' : 'slide'} type="button"
              tabIndex={i === index ? 0 : -1} aria-hidden={i !== index} aria-label={banner.alt}
              data-action="category" data-value={banner.category}>
              <img src={asset(banner.image)} alt="" width={banner.width} height={banner.height}
                fetchPriority={i === 0 ? 'high' : undefined} loading={i === 0 ? 'eager' : 'lazy'} />
            </button>
          ))}
          <button className="hero-side-hit prev" type="button" aria-label="Previous banner" data-action="banner-step" data-value="-1" />
          <button className="hero-side-hit next" type="button" aria-label="Next banner" data-action="banner-step" data-value="1" />
        </div>
      </div>
      <div className="hero-controls">
        <div className="hero-side">
          <div className="dots" id="hero-dots">
            {data.banners.map((banner, i) => (
              <button key={banner.image} className="dot" aria-label={`Show banner ${i + 1}: ${banner.heading}`}
                data-action="slide" data-value={i} aria-current={i === index ? 'true' : undefined} />
            ))}
          </div>
          <button className="icon-btn hero-pause" id="hero-pause" data-action="pause" aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        </div>
        <button className="text-btn" id="hero-shop" data-action="category" data-value={category}>
          Explore {displayCategory(category)}
        </button>
      </div>
    </section>
  );
}
