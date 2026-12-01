import { useLayoutEffect, useRef } from 'react';
import { CategoryLinks, ProductImage } from './components';
import { Icon } from './Icon';
import { byId, data, money } from './catalogue';

const titles = {
  menu: 'Menu', cart: 'Shopping Bag', wishlist: 'Wishlist', account: 'Account',
  privacy: 'Privacy Policy', forgot: 'Password Recovery', orders: 'Orders', help: 'Shopping Help',
};
export const panelActions = new Set(Object.keys(titles));

function ItemList({ ids, bag }) {
  return ids.map(id => {
    const product = byId.get(id);
    return (
      <div className="list-line" key={id}>
        <ProductImage product={product} compact />
        <div className="line-info">
          <strong>{product.name}</strong><br />{money.format(product.price / 100)}{bag ? ' · Qty 1' : ''}
        </div>
        <button className="text-btn" data-action={bag ? 'remove-cart' : 'remove-wish'} data-value={id}
          aria-label={'Remove ' + product.name}>Remove</button>
      </div>
    );
  });
}

function PanelContent({ mode, cart, wishlist }) {
  switch (mode) {
    case 'menu':
      return <>
        <button className="menu-link" data-action="home">Home</button>
        <button className="menu-link" data-action="collection" data-value="all">Shop all</button>
        <CategoryLinks className="menu-link" />
        <button className="menu-link" data-action="account">Account</button>
        <button className="menu-link" data-action="wishlist">Wishlist</button>
      </>;
    case 'cart':
      if (!cart.length) return <p>Your shopping bag is empty.</p>;
      return <>
        <ItemList ids={cart} bag />
        <div className="list-total"><span>Subtotal</span><span>
          {money.format(cart.reduce((sum, id) => sum + byId.get(id).price, 0) / 100)}
        </span></div>
        <p className="muted">Checkout is unavailable in this prototype.</p>
      </>;
    case 'wishlist':
      return wishlist.length ? <ItemList ids={wishlist} /> : <p>No products saved yet.</p>;
    case 'account':
      return <>
        <p>Explore the prototype sign-in and account creation screens.</p>
        <button className="btn" data-action="signin">Sign In</button>{' '}
        <button className="btn outline" data-action="signup">Create Account</button>
      </>;
    case 'privacy':
      return <>
        <p className="muted">Original storefront policy. This offline prototype does not collect or send form details.</p>
        {data.privacy.map((block, i) => block.tag === 'h4'
          ? <h3 key={i}>{block.text}</h3> : <p key={i}>{block.text}</p>)}
      </>;
    case 'forgot':
      return <p>Password recovery is unavailable in this prototype. You can use demo details or continue as a guest.</p>;
    case 'orders':
      return <p>Order history will be available in the full storefront. This prototype does not place orders.</p>;
    case 'help':
      return <p>Browse by category or use search. Save products to the wishlist or add available products to your bag during this preview.</p>;
    default:
      return null;
  }
}

export function Panel({ mode, wishlist, cart, onClose }) {
  const dialog = useRef(null);
  const close = useRef(null);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (mode) {
      if (!node.open) node.showModal();
      close.current.focus();
    } else if (node.open) {
      node.close();
    }
    document.body.classList.toggle('locked', Boolean(mode));
    return () => document.body.classList.remove('locked');
  }, [mode]);

  return (
    <dialog ref={dialog} id="panel" aria-labelledby="panel-title"
      onClose={event => { if (!event.currentTarget.open) onClose(); }}>
      <div className="dialog-head">
        <h2 id="panel-title">{titles[mode]}</h2>
        <button ref={close} className="icon-btn" id="close-panel" aria-label="Close dialog" data-action="close">
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-body" id="panel-body"><PanelContent mode={mode} wishlist={wishlist} cart={cart} /></div>
    </dialog>
  );
}
