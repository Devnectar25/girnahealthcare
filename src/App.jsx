import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Auth, Splash } from './Auth';
import { Panel, panelActions } from './Panel';
import { Storefront } from './Storefront';
import { byId, collections, collectionNames, data, displayCategory, getShelves, visibleProducts } from './catalogue';

const routes = new Set(['signin', 'signup', 'home']);
const motionQuery = '(prefers-reduced-motion: reduce)';
const viewWidth = () => window.innerWidth;
const getRoute = () => {
  const route = window.location.hash.slice(1);
  return routes.has(route) ? route : null;
};

function initialScreen() {
  if (getRoute()) return getRoute();
  try {
    if (sessionStorage.getItem('girna-splash-seen') === 'yes') return 'signin';
  } catch {
    // Direct local previews may have storage disabled.
  }
  return matchMedia(motionQuery).matches ? 'signin' : 'splash';
}

function useColumns() {
  const count = () => {
    const width = viewWidth();
    if (width >= 1344) return 5;
    if (width >= 1024) return 4;
    return width >= 768 ? 3 : 2;
  };
  const [columns, setColumns] = useState(count);
  useEffect(() => {
    const update = () => setColumns(count());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return columns;
}

export function App() {
  const [screen, setScreen] = useState(initialScreen);
  const [leaving, setLeaving] = useState(false);
  const [query, setQuery] = useState('');
  const [browse, setBrowse] = useState(null);
  const [limit, setLimit] = useState(10);
  const [shelf, setShelf] = useState('featured');
  const [banner, setBanner] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia(motionQuery).matches);
  const [panel, setPanel] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState('');
  const [focusRequest, setFocusRequest] = useState(null);
  const opener = useRef(null);
  const noticeTimer = useRef(null);
  const columns = useColumns();
  const shelves = useMemo(() => getShelves(shelf, columns), [shelf, columns]);
  const bannerStep = useCallback(delta => {
    setBanner(index => (index + delta + data.banners.length) % data.banners.length);
  }, []);
  const main = screen === 'home';

  useEffect(() => {
    const motion = matchMedia(motionQuery);
    const change = event => { if (event.matches) setPaused(true); };
    motion.addEventListener('change', change);
    return () => {
      motion.removeEventListener('change', change);
      clearTimeout(noticeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (screen !== 'splash') {
      try { sessionStorage.setItem('girna-splash-seen', 'yes'); } catch { /* local storage can be disabled */ }
      return;
    }
    const reduced = matchMedia(motionQuery).matches;
    const fade = reduced ? undefined : setTimeout(() => setLeaving(true), 1330);
    const finish = setTimeout(() => {
      const route = getRoute() ?? 'signin';
      setScreen(route);
      if (route !== 'home') setFocusRequest({ id: 'auth-title' });
    }, reduced ? 160 : 1590);
    return () => { clearTimeout(fade); clearTimeout(finish); };
  }, [screen]);

  useEffect(() => {
    function onBack() {
      if (screen !== 'splash') navigate(getRoute() ?? 'signin', false);
    }
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, [screen]);

  useLayoutEffect(() => {
    if (!focusRequest) return;
    const { id, section, resultIndex } = focusRequest;
    const target = id ? document.getElementById(id)
      : document.getElementById('result-grid')?.children[resultIndex]?.querySelector('.wish');
    target?.focus({ preventScroll: resultIndex === undefined });
    if (section) document.getElementById(section)?.scrollIntoView({
      block: 'start', behavior: matchMedia(motionQuery).matches ? 'instant' : 'smooth',
    });
  }, [focusRequest]);

  useEffect(() => {
    if (!main || !('IntersectionObserver' in window) || matchMedia(motionQuery).matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    document.querySelectorAll('#home-content .section, #home-content .value, #home-content .wellness')
      .forEach(node => { if (!node.classList.contains('reveal')) observer.observe(node); });
    return () => observer.disconnect();
  }, [main]);

  function clearBrowse() {
    setBrowse(null);
    setQuery('');
    setLimit(10);
  }

  function navigate(route, updateLocation = true) {
    setPanel(null);
    clearTimeout(noticeTimer.current);
    setToast('');
    clearBrowse();
    setScreen(route);
    if (updateLocation && location.hash !== '#' + route) history.pushState(null, '', '#' + route);
    setFocusRequest({ id: route === 'home' ? 'store-main' : 'auth-title' });
    window.scrollTo(0, 0);
  }

  function restart() {
    if (screen === 'splash') return;
    clearBrowse();
    setPanel(null);
    opener.current = null;
    setWishlist([]);
    setCart([]);
    setShelf('featured');
    setBanner(0);
    setPaused(matchMedia(motionQuery).matches);
    clearTimeout(noticeTimer.current);
    setToast('');
    setLeaving(false);
    setFocusRequest(null);
    setScreen('splash');
    history.replaceState(null, '', '#signin');
    window.scrollTo(0, 0);
  }

  function showResults(items, title, navigation = {}) {
    setPanel(null);
    setLimit(10);
    setBrowse({ items, title, navigation });
    setFocusRequest({ id: 'browse-title' });
    window.scrollTo(0, 0);
  }

  function search(event) {
    event.preventDefault();
    const phrase = query.trim();
    if (!phrase) {
      showResults(collections.all, 'Shop All', { action: 'collection', value: 'all' });
      return;
    }
    const terms = phrase.toLowerCase().split(/\s+/);
    const items = visibleProducts.filter(product => {
      const haystack = [product.name, product.sku, product.category, product.subcategory].join(' ').toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
    showResults(items, 'Results for “' + phrase + '”');
  }

  function notify(message) {
    clearTimeout(noticeTimer.current);
    setToast(message);
    noticeTimer.current = setTimeout(() => setToast(''), 2900);
  }

  function closePanel() {
    setPanel(null);
    const button = opener.current;
    opener.current = null;
    if (button?.isConnected && button.getClientRects().length && document.activeElement === document.body) {
      button.focus({ preventScroll: true });
    }
  }

  function openPanel(mode, button) {
    if (!panel) opener.current = button;
    setPanel(mode);
  }

  function action(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action: name, value } = button.dataset;
    const id = Number(value);
    event.preventDefault();
    if (panelActions.has(name)) { openPanel(name, button); return; }

    switch (name) {
      case 'close':
        setPanel(null);
        break;
      case 'restart':
        restart();
        break;
      case 'signin':
      case 'signup':
      case 'home':
      case 'guest':
        navigate(name === 'guest' ? 'home' : name);
        break;
      case 'section': {
        setPanel(null);
        clearBrowse();
        const target = document.getElementById(value)?.querySelector('h2');
        if (target) {
          target.tabIndex = -1;
          setFocusRequest({ id: target.id, section: value });
        }
        break;
      }
      case 'category':
      case 'collection': {
        setQuery('');
        const isCategory = name === 'category';
        showResults(isCategory ? visibleProducts.filter(p => p.category === value) : collections[value],
          isCategory ? displayCategory(value) : collectionNames[value], { action: name, value });
        break;
      }
      case 'slide':
        setBanner(id);
        break;
      case 'banner-step':
        bannerStep(id);
        break;
      case 'pause':
        setPaused(current => !current);
        break;
      case 'shelf':
        setShelf(value);
        break;
      case 'clear':
        clearBrowse();
        setFocusRequest({ id: 'store-main' });
        window.scrollTo(0, 0);
        break;
      case 'more':
        setLimit(limit + 10);
        setFocusRequest({ resultIndex: limit });
        break;
      case 'toggle-wish':
      case 'remove-wish': {
        const saved = wishlist.includes(id);
        setWishlist(saved ? wishlist.filter(item => item !== id) : [...wishlist, id]);
        if (name === 'toggle-wish') notify(saved ? 'Removed from wishlist.' : 'Saved to wishlist.');
        else setFocusRequest({ id: 'close-panel' });
        break;
      }
      case 'add':
        if (byId.get(id)?.stock > 0) {
          if (cart.includes(id)) openPanel('cart', button);
          else {
            setCart([...cart, id]);
            notify('Added to your shopping bag.');
          }
        }
        break;
      case 'remove-cart':
        setCart(cart.filter(item => item !== id));
        setFocusRequest({ id: 'close-panel' });
        break;
    }
  }

  return (
    <div onClick={action}>
      <a className="skip" href="#store-main" hidden={!main} onClick={event => {
        event.preventDefault();
        document.getElementById('store-main').focus();
      }}>Skip to products</a>
      <Splash visible={screen === 'splash'} leaving={leaving} />
      {(screen === 'signin' || screen === 'signup') && <Auth key={screen} mode={screen} onSuccess={() => {
        navigate('home');
        notify('Demo complete. Welcome to Girna Healthcare.');
      }} />}
      <Storefront active={main} query={query} onQuery={setQuery} onSearch={search} browse={browse} limit={limit}
        wishlist={wishlist} cart={cart} banner={banner} paused={paused} autoplay={main && !browse && !panel}
        onBannerStep={bannerStep} shelves={shelves} shelf={shelf} />
      <Panel mode={panel} wishlist={wishlist} cart={cart} onClose={closePanel} />
      <p id="toast" className="toast" role="status" hidden={!toast}>{toast}</p>
    </div>
  );
}
