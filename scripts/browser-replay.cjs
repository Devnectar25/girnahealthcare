const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const deps = createRequire(path.resolve(process.env.GIRNA_AUDIT_DEPS || path.join(process.env.TEMP, 'girna-audit-deps'), 'package.json'));
const {chromium} = deps('playwright-core');
const origin = 'https://girnahealthcare.net';
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const sources = read('original-source/source-inventory.json');
const assets = read('data/asset-manifest.json');
const products = read('data/products.json');
const categories = read('data/categories.json');
const homepage = read('data/homepage.json');
const responses = new Map(sources.liveSnapshots.map(s=>[s.url,{path:s.file,contentType:s.contentType}]));
const mediaTypes={png:'image/png',jpeg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf'};
for(const a of assets.assets.filter(a=>a.url&&a.localPath)) responses.set(a.url,{path:a.localPath,contentType:mediaTypes[a.versions[0].format]});
async function main(){
  const browser=await chromium.launch({executablePath:process.env.GIRNA_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const results=[];
  try {
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      const context=await browser.newContext({viewport,serviceWorkers:'block'});
      const requests=[];
      await context.route('**/*',async route=>{
        const req=route.request();
        const target=req.url();
        const response=responses.get(target);
        if(req.method()!=='GET'){requests.push({target,action:'Blocked non-GET'});return route.abort();}
        if(target===origin+'/api/account'){requests.push({target,action:'Local guest 401'});return route.fulfill({status:401,json:{}});}
        if(!response){requests.push({target,action:'Blocked unrecorded URL'});return route.abort();}
        return route.fulfill({...response,headers:{'access-control-allow-origin':'*'}});
      });
      const page=await context.newPage();
      page.setDefaultTimeout(8000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
      await page.goto(origin+'/');
      await page.locator('#trendingGrid .card').first().waitFor().catch(e=>{
        console.error({errors,requests});
        throw e;
      });
      const inventory=await page.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const box=s=>{const {x,y,width,height}=q(s).getBoundingClientRect();return {x,y,width,height};};
        return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,
          header:box('.header'),bottomNavigation:box('.bnav'),hero:box('.carousel'),
          gridColumns:getComputedStyle(q('#trendingGrid')).gridTemplateColumns,
          searchHasExplicitLabel:!!(q('#searchInput').labels?.length||q('#searchInput').getAttribute('aria-label')||q('#searchInput').getAttribute('aria-labelledby')),
          firstCardTabIndex:q('#trendingGrid .card').tabIndex,
          firstCategoryTabIndex:q('#catsRow .cat').tabIndex,
          hiddenCollection:getComputedStyle(q('#featuredCollections')).display==='none',
          countdownHidden:getComputedStyle(q('#countdown')).display==='none',
          categories:[...document.querySelectorAll('#catsRow .cat')].map(n=>n.textContent),
          sections:Object.fromEntries(['trendingGrid','featuredGrid','recommendGrid'].map(key=>[key,[...q('#'+key).querySelectorAll('[data-wish]')].map(n=>Number(n.dataset.wish))]))};
      });
      for(const [i,grid] of ['trendingGrid','featuredGrid','recommendGrid'].entries()) {
        assert.deepEqual(inventory.sections[grid],homepage.sections[i].productIds);
      }
      const search=page.locator('#searchInput');
      await search.fill(products[0].name);
      await page.locator('#categoryGrid .card').first().waitFor();
      const searchHits=await page.locator('#categoryGrid .card-title').allTextContents();
      assert(searchHits.includes(products[0].name));
      await page.locator('#categoryGrid .card-title').filter({hasText:products[0].name}).first().click();
      await page.locator('#pdTitle').waitFor({state:'visible'});
      const detail={name:await page.locator('#pdTitle').innerText(),stock:await page.locator('#pdRating').innerText(),images:await page.locator('#pdGalleryTrack img').count(),
        role:await page.locator('#productModal').getAttribute('role'),ariaModal:await page.locator('#productModal').getAttribute('aria-modal')};
      assert.equal(detail.name,products[0].name);
      await page.locator('#productModal button[data-close]').first().click();
      await search.fill('girna-audit-no-match-48372');
      await page.getByText('No matches',{exact:true}).waitFor();
      await search.fill('');
      await page.locator('#categoryGrid [data-viewall="Healthcare"]').click();
      const healthcareIds=await page.locator('#categoryGrid [data-wish]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.wish)).sort((a,b)=>a-b));
      assert.deepEqual(healthcareIds,[...categories.find(c=>c.name==='Healthcare').productIds].sort((a,b)=>a-b));
      await page.locator('.bnav [data-nav="home"]').click();
      await page.locator('#trendingGrid [data-wish]').first().click();
      await page.locator('.header [data-nav="wishlist"]').click();
      assert.equal(await page.locator('#wishGrid .card').count(),1);
      await page.locator('#openCart').click();
      await page.getByText('Your bag is empty',{exact:true}).waitFor();
      await page.locator('#cartModal button[data-close]').first().click();
      await page.locator('.bnav [data-nav="home"]').click();
      const orderable=products.find(p=>p.inStock&&p.homepageSections.includes('Everyday Care'));
      await page.locator('#trendingGrid .card').filter({has:page.locator('[data-wish="'+orderable.id+'"]')}).click();
      await page.locator('#pdAddCart').click();
      await page.locator('#openCart').click();
      await page.locator('#cartModal [data-inc]').click();
      assert.equal(await page.locator('#cartModal .qty span').innerText(),String(Math.min(2,orderable.stockQuantity)));
      await page.locator('#checkoutBtn').click();
      await page.getByRole('heading',{name:'Account Access'}).waitFor();
      await page.locator('#continueShopping').click();
      await page.locator('.bnav [data-nav="orders"]').click();
      await page.getByRole('heading',{name:'Account Access'}).waitFor();
      results.push({viewport,inventory,searchHits,detail,noResultsState:true,healthcareProducts:healthcareIds.length,
        guestWishlist:true,emptyCart:true,guestQuantityControl:true,checkoutSignInGate:true,ordersSignInGate:true,errors,requests});
      await context.close();
    }
  }finally{await browser.close();}
  fs.writeFileSync('original-source/snapshots/browser-replay.json',JSON.stringify({method:'Chrome replay of verified public snapshots. No upstream browser requests. Account handled by a local 401 guest fixture.',results},null,2)+'\n');
  console.log(JSON.stringify(results,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});


