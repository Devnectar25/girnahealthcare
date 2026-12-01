import { useState } from 'react';
import { Brand } from './components';
import { Icon } from './Icon';
import { asset, data } from './catalogue';

const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPhone = value => /^\d{10}$/.test(value.replace(/[\s()-]/g, '').replace(/^\+91/, ''));

function Field({ id, label, type = 'text', error, maxLength = 120, inputMode }) {
  const [revealed, setRevealed] = useState(false);
  const secret = type === 'password';
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <span className="input-row">
        <input id={id} name={id} type={revealed ? 'text' : type} inputMode={inputMode} autoComplete="off"
          maxLength={maxLength} required className={secret ? 'password' : undefined}
          aria-invalid={error ? true : undefined} aria-describedby={id + '-error'} />
        {secret && (
          <button type="button" className="icon-btn" aria-label={(revealed ? 'Hide ' : 'Show ') + label.toLowerCase()}
            aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
            <Icon name={revealed ? 'eyeoff' : 'eye'} />
          </button>
        )}
      </span>
      <span id={id + '-error'} className="field-error" hidden={!error}>{error}</span>
    </div>
  );
}

export function Splash({ visible, leaving }) {
  return (
    <section className={leaving ? 'splash leaving' : 'splash'} id="splash" hidden={!visible} aria-label="Girna Healthcare splash screen">
      <div className="splash-inner">
        <div className="splash-mark">
          <img id="splash-logo" src={asset(data.logo)} alt="Girna Healthcare Pvt Ltd"
            width={data.logoWidth} height={data.logoHeight} />
        </div>
        <div className="loader" role="status" aria-label="Loading" />
      </div>
    </section>
  );
}

export function Auth({ mode, onSuccess }) {
  const signup = mode === 'signup';
  const title = signup ? 'Create Your Account' : 'Welcome Back';
  const [errors, setErrors] = useState({});

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = id => form.elements.namedItem(id).value;
    const found = {};
    const require = (condition, id, message) => { if (!condition) found[id] = message; };
    if (signup) {
      require(value('full-name').trim().length >= 2, 'full-name', 'Enter your full name.');
      require(validEmail(value('email').trim()), 'email', 'Enter a valid email address.');
      require(validPhone(value('mobile').trim()), 'mobile', 'Enter a 10-digit mobile number.');
    } else {
      const identity = value('identity').trim();
      require(validEmail(identity) || validPhone(identity), 'identity', 'Enter a valid email or 10-digit mobile number.');
    }
    require(value('password').length >= (signup ? 8 : 1), 'password',
      signup ? 'Use at least 8 characters.' : 'Enter your demo password.');
    if (signup) require(value('confirm') && value('confirm') === value('password'), 'confirm', 'Passwords must match.');
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) form.elements.namedItem(first).focus();
    else onSuccess();
  }

  return (
    <main className="auth" id="auth">
      <div className="auth-main">
        <div id="auth-content" className="auth-content">
          <Brand />
          <h1 id="auth-title" tabIndex={-1}>{title}</h1>
          <p className="auth-lede">{signup ? 'Create an account to start exploring Girna.' : 'Sign in to explore the Girna Healthcare storefront.'}</p>
          <form id="auth-form" noValidate autoComplete="off" onSubmit={submit} onChange={event => {
            const id = event.target.id;
            if (errors[id]) setErrors(current => ({ ...current, [id]: '' }));
          }}>
            {signup ? <>
              <Field id="full-name" label="Full Name" maxLength={100} error={errors['full-name']} />
              <Field id="email" label="Email Address" type="email" inputMode="email" error={errors.email} />
              <Field id="mobile" label="Mobile Number" type="tel" inputMode="tel" maxLength={20} error={errors.mobile} />
            </> : <Field id="identity" label="Email or Mobile Number" error={errors.identity} />}
            <Field id="password" label="Password" type="password" error={errors.password} />
            {signup ? <Field id="confirm" label="Confirm Password" type="password" error={errors.confirm} /> : (
              <div className="auth-options">
                <label><input type="checkbox" /> Remember Me</label>
                <button type="button" className="text-btn" data-action="forgot">Forgot Password?</button>
              </div>
            )}
            <button className="btn" type="submit">{signup ? 'Create Account' : 'Sign In'}</button>
          </form>
          <p className="auth-switch">{signup ? <>Already have an account? <a className="text-btn" href="#signin" data-action="signin">Sign In</a></>
            : <>New to Girna? <a className="text-btn" href="#signup" data-action="signup">Create Account</a></>}</p>
          <button className="btn outline auth-guest" data-action="guest">Continue as Guest</button>
          <p className="auth-disclosure">Prototype preview. Use demo details.</p>
        </div>
      </div>
      <aside className="auth-art" aria-label="Girna Healthcare">
        <div className="auth-artwork"><img id="auth-image" src={asset(data.authArtwork)} alt="" /></div>
        <div className="auth-art-text">
          <span data-icon="leaf" aria-hidden="true"><Icon name="leaf" /></span>
          <p className="serif">Wellness &amp;<br />Everyday Care</p>
          <p>Healthcare, personal care and household essentials.</p>
        </div>
      </aside>
    </main>
  );
}
