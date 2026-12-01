const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createRequire} = require('node:module');
const deps = createRequire(path.resolve(process.env.GIRNA_AUDIT_DEPS || path.join(process.env.TEMP, 'girna-audit-deps'), 'package.json'));
const html = deps('parse5');
const sharp = deps('sharp');
const root = 'https://girnahealthcare.net/';
const auditDate = '2026-12-01';
const snapshots = 'original-source/snapshots';
const src = fs.readdirSync('.').find(f => f.endsWith('.htm'));
const archive = src.replace(/\.htm$/, '.mhtml');
const support = src.replace(/\.htm$/, '_files');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const write = (p, b) => { fs.mkdirSync(path.dirname(p), {recursive:true}); fs.writeFileSync(p,b); };
const json = (p, value) => write(p, JSON.stringify(value, null, 2)+'\n');
const data = (n,v) => json('data/'+n+'.json',v);
function* walk(n) { yield n; for(const k of n?.childNodes || []) yield* walk(k); }
const attr = (n,k) => n?.attrs?.find(a=>a.name===k)?.value;
const all = (n,p) => [...walk(n)].filter(x=>x && p(x));
const id = (n,i) => all(n,x=>attr(x,'id')===i)[0];
const cls = (n,c) => all(n,x=>attr(x,'class')?.split(/\s+/).includes(c));
const clean = s => s.replace(/\s+/g,' ').trim();
const blockTags=new Set(['br','div','section','li','p','h2','h3','h4']);
function textContent(n) {
  if(n?.nodeName==='#text')return n.value;
  if(['script','style'].includes(n?.tagName))return '';
  const value=(n?.childNodes||[]).map(textContent).join('');
  return blockTags.has(n?.tagName)?' '+value+' ':value;
}
const text = n => clean(textContent(n));
const outer = n => html.serialize({nodeName:'#document-fragment',childNodes:[n]});
const named = n => attr(n,'aria-label') || text(n) || attr(n,'title') || attr(n,'placeholder') || null;
const url = u => new URL(u,root).href;
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,85);
const label = {'COSMATIC':'Personal Care','PERSONAL CARE':'Personal Care','HOME CARE':'Home Care','GIRNA':'Healthcare','HEALTH CARE':'Healthcare','FOOD & BEVERGED':'Food & Beverages','FOOD & BEVERAGES':'Food & Beverages'};
const csv = (file, rows) => write('reports/'+file+'.csv','\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
const status = [];
async function get(u) {
  try {
    const r = await fetch(u,{signal:AbortSignal.timeout(18000), redirect:'follow'});
    const body = Buffer.from(await r.arrayBuffer());
    const info = {url:u, finalUrl:r.url,status:r.status,contentType:r.headers.get('content-type'),bytes:body.length};
    status.push(info);
    return {...info,body};
  } catch(e) { const info={url:u,error:e.cause?.code||e.message};status.push(info);return info; }
}
function archiveParts(buf) {
  const str = buf.toString('latin1');
  const boundary = str.match(/boundary="([^"]+)"/)[1];
  return str.split('--'+boundary).slice(1,-1).map(part=>{
    const [header,...lines]=part.replace(/^\r?\n/,'').split(/\r?\n\r?\n/);
    const payload=lines.join('\r\n\r\n').replace(/\r?\n$/,'');
    const location=header.match(/^Content-Location: (.+)$/mi)?.[1]?.trim();
    const mime=header.match(/^Content-Type: ([^;\r\n]+)/mi)?.[1]?.trim();
    const encoding=header.match(/^Content-Transfer-Encoding: (.+)$/mi)?.[1]?.trim();
    let body=Buffer.from(payload,'latin1');
    if(encoding==='base64') body=Buffer.from(payload,'base64');
    if(encoding==='quoted-printable') body=Buffer.from(payload.replace(/=\r?\n/g,'').replace(/=([0-9a-f]{2})/gi,(_,x)=>String.fromCharCode(parseInt(x,16))),'latin1');
    return {location,mime,body};
  });
}
async function pool(items,fn,n=6) {
  let cursor=0;
  const results=[];
  await Promise.all(Array.from({length:n},async()=>{
    while(cursor<items.length){const i=cursor++;results[i]=await fn(items[i]);}
  }));
  return results;
}
async function main() {
  const sourceFiles=[src,archive,...fs.readdirSync(support).map(f=>path.join(support,f))];
  const original=sourceFiles.map(f=>{
    const b=fs.readFileSync(f), dest=path.join(snapshots,'provided',f);
    write(dest,b);
    return {path:f,snapshot:dest,bytes:b.length,sha256:hash(b)};
  });
  const parts=archiveParts(fs.readFileSync(archive));
  const homePart=parts.find(p=>p.mime==='text/html'&&p.location===root);
  write(snapshots+'/archive-home.html',homePart.body);
  for(const [i,p] of parts.entries())if(p.mime==='text/css')write(snapshots+'/archive-stylesheet-'+i+'.css',p.body);
  const saved=html.parse(fs.readFileSync(src,'utf8'));
  const archived=html.parse(homePart.body.toString());
  const pages=new Map();
  const queue=[[root,'index.html'],[url('/api/products'),'api-products.json'],[url('/api/catalog'),'api-catalog.json'],[url('/robots.txt'),'robots.txt'],[url('/sitemap.xml'),'sitemap.xml']];
  async function snapshot([u,name]) {
    const r=await get(u);
    if(r.status===200){ const file=snapshots+'/live/'+name; write(file,r.body); pages.set(u,{...r,file}); }
  }
  await pool(queue,snapshot);
  const live=html.parse(pages.get(root).body.toString());
  const links=all(live,n=>['a','link','script'].includes(n.tagName)).map(n=>({tag:n.tagName,rel:attr(n,'rel'),ref:attr(n,'src')||attr(n,'href')})).filter(n=>n.ref);
  const resources=links.filter(n=>n.tag==='script'||n.rel==='stylesheet');
  await pool(resources.map(n=>[url(n.ref),url(n.ref).includes('fonts.googleapis.com')?'google-fonts.css':path.posix.basename(new URL(url(n.ref)).pathname)]),snapshot);
  const js=[...pages.values()].find(r=>r.file.endsWith('/store.js')).body.toString();
  const css=[...pages.values()].find(r=>r.file.endsWith('/template.css')).body.toString();
  const raw=JSON.parse(pages.get(url('/api/products')).body);
  const catalog=JSON.parse(pages.get(url('/api/catalog')).body);
  const sectionIds=['trendingGrid','featuredGrid','recommendGrid'];
  const groupNames=['Everyday Care','Featured Products','Just For You'];
  const featuredOrder=JSON.parse(js.match(/FEATURED_SKU_ORDER\s*=\s*(\[[^\]]+\])/)[1].replaceAll("'",'"'));
  const rank=new Map(featuredOrder.map((sku,i)=>[sku,i]));
  const liveSections=[raw.slice(0,6),raw.filter(p=>p.featured===true).sort((a,b)=>(rank.get(a.code)??999)-(rank.get(b.code)??999)),raw.slice(6,12)];
  const home=id(saved,'view-home');
  const archivedHome=id(archived,'view-home');
  const liveHome=id(live,'view-home');
  function capturedCards(n) {
    return cls(n,'card').map(card=>({
      id:Number(attr(all(card,x=>attr(x,'data-wish')!==undefined)[0],'data-wish'))||null,
      name:text(cls(card,'card-title')[0]), price:text(cls(card,'price')[0]), mrp:text(cls(card,'old-price')[0]),
      discount:text(cls(card,'disc-badge')[0])||null, stock:text(cls(card,'stock-note')[0])||null,
      ratingText:text(cls(card,'rating')[0])||null, imageRef:attr(all(card,x=>x.tagName==='img')[0],'src')??null
    }));
  }
  const bySection=(n,i)=>capturedCards(id(n,sectionIds[i])).map(x=>x.id).filter(Boolean);
  function capturedCatalog(doc) {
    const groups=cls(id(doc,'categoryGrid'),'cat-group').map(n=>({name:text(all(n,x=>x.tagName==='h3')[0]),cards:capturedCards(n)}));
    return {groups,shopByCategory:cls(id(doc,'catsRow'),'cat').map(text),
      homepageSections:groupNames.map((name,i)=>({name,cards:capturedCards(id(doc,sectionIds[i]))})),
      uniqueCategoryCardIds:[...new Set(groups.flatMap(g=>g.cards.map(c=>c.id)).filter(Boolean))]};
  }
  const historical={saved:capturedCatalog(saved),archived:capturedCatalog(archived)};
  for(const source of Object.values(historical)){
    source.idsAbsentFromLive=source.uniqueCategoryCardIds.filter(i=>!raw.some(p=>p.id===i));
    const parsePrice=s=>Number(s.replace(/[^\d.]/g,''));
    source.priceDifferences=source.groups.flatMap(g=>g.cards).flatMap(c=>{
      const p=raw.find(x=>x.id===c.id);
      if(!p||p.title!==c.name)return [];
      const price=parsePrice(c.price), mrp=parsePrice(c.mrp);
      return price===p.price&&mrp===p.old?[]:[{id:c.id,name:c.name,savedPrice:price,savedMrp:mrp,livePrice:p.price,liveMrp:p.old}];
    });
  }
  const images=new Map();
  function image(u,bucket,name,ref) {
    if(!u || u.startsWith('data:'))return;
    u=url(u);
    if(!images.has(u))images.set(u,{url:u,bucket,name,refs:new Set()});
    images.get(u).refs.add(ref);
    return u;
  }
  const bannerArtwork=[
    {heading:'Care, Rooted in Nature',description:'Explore our healthcare & wellness range.',cta:'Shop Now',callouts:['Natural Ingredients','Trusted Wellness','Better Everyday','Care for All']},
    {heading:'2. Your Daily Care Ritual',description:'Hair, skin & body essentials.',cta:null,callouts:[]},
    {heading:'Your Daily Care Ritual',description:'Hair, skin & body essentials.',cta:'Shop Now',callouts:['Gentle Care','Nourishes Naturally','Healthy Glow','For Everyday Wellness']}
  ];
  const banners=cls(liveHome,'slide').map((n,i)=>{
    const img=all(n,x=>x.tagName==='img')[0];
    const button=attr(n,'aria-label');
    const [heading,description]=attr(img,'alt').split(' — ');
    return {position:i+1, heading,description,altText:attr(img,'alt'),action:button,category:attr(n,'data-collection'),artworkText:bannerArtwork[i],
      imageUrl:image(attr(img,'src'),'banners',heading,'Home carousel'),source:root};
  });
  const categoryImages={};
  for(const m of js.matchAll(/'([^']+)':'(\/categories\/[^']+)'/g))categoryImages[m[1]]=m[2];
  const placeholder=image('/product-placeholder.svg','icons','Product placeholder','Store fallback');
  const categories=[...new Set(catalog.categories.map(c=>label[c.name]||c.name))].map(name=>{
    const matching=raw.filter(p=>(label[p.cat]||p.cat)===name);
    return {name,ids:catalog.categories.filter(c=>(label[c.name]||c.name)===name).map(c=>c.id),
      rawCategories:catalog.categories.filter(c=>(label[c.name]||c.name)===name),description:null,url:null,
      imageUrl:categoryImages[name]?image(categoryImages[name],'categories',name,'Category '+name):placeholder,
      usesGenericPlaceholder:!categoryImages[name],productIds:matching.map(p=>p.id),
      subcategories:[...new Set(matching.map(p=>p.subCategory).filter(Boolean))],source:url('/api/catalog')};
  });
  const nonempty=v=>v===''||v===undefined?null:v;
  const products=raw.map((p,i)=>{
    const productImages=[...new Set([p.img,...(p.images||[])].filter(Boolean))];
    const normalized=productImages.map((u,j)=>image(u,u=== '/product-placeholder.svg'?'icons':'products',p.title+' '+p.id+(j?' image '+(j+1):''),'Product '+p.id));
    return {id:p.id,sku:nonempty(p.code),name:p.title,category:label[p.cat]||p.cat,rawCategory:p.cat,subcategory:nonempty(p.subCategory),
      brand:nonempty(p.brand),group:nonempty(p.group),shortDescription:nonempty(p.desc),detailedDescription:null,
      specifications:nonempty(p.specifications),mrp:p.old??null,sellingPrice:p.price??null,currency:'INR',
      discountPercentage:p.disc??null,stockQuantity:p.stock??null,inStock:p.stock==null?null:p.stock>0,packageSize:nonempty(p.weight),
      variants:{sizes:p.sizes??null,colors:p.colors??null},ingredients:null,benefits:null,usageInstructions:null,safetyInformation:null,
      rating:p.rating??null,reviewCount:p.reviews??null,primaryImageUrl:p.img?url(p.img):null,
      additionalImageUrls:normalized.filter(u=>u!==(p.img?url(p.img):null)),productUrl:null,publicDetailView:'Product modal on storefront',
      featured:p.featured??null,homepageSections:groupNames.filter((_,j)=>liveSections[j].some(v=>v.id===p.id)),
      source:url('/api/products'),sourceArrayIndex:i,extractedOn:auditDate};
  });
  const collectionCards=cls(id(liveHome,'featuredCollections'),'col-card').map(n=>{
    const img=all(n,x=>x.tagName==='img')[0];
    const title=text(all(n,x=>x.tagName==='h4')[0]);
    return {title,description:text(all(n,x=>x.tagName==='p')[0]),alt:attr(img,'alt'),imageUrl:image(attr(img,'src'),'promotions',title+' collection','Hidden Featured Collections')};
  });
  const localAssets=new Map();
  for(const part of parts.filter(p=>p.location&&/^(image\/|font\/)/.test(p.mime))) {
    localAssets.set(part.location,{body:part.body,origin:'MHTML '+part.location});
    const name=path.posix.basename(new URL(part.location).pathname);
    if(!images.has(part.location)&&part.mime.startsWith('image/')) {
      const bucket=part.location.includes('/uploads/products/')?'products':part.location.includes('/slider/')?'banners':part.location.includes('/categories/')?'categories':(/care-\d|placeholder|favicon/.test(name)?'icons':/girna-healthcare-pvt-ltd/.test(name)?'logos':/payment-qr/.test(name)?'miscellaneous':'miscellaneous');
      image(part.location,bucket,name.replace(/\.[^.]+$/,''),'MHTML resource');
    }
  }
  for(const n of all(live,x=>x.tagName==='img'||attr(x,'rel')==='icon')){
    const ref=attr(n,'src')||attr(n,'href');
    if(!ref||images.has(url(ref)))continue;
    const name=path.posix.basename(new URL(url(ref)).pathname);
    image(ref,/girna-healthcare-pvt-ltd/.test(name)?'logos':/favicon/.test(name)?'icons':'miscellaneous',name.replace(/\.[^.]+$/,''),'Live markup');
  }
  for(const m of [...js.matchAll(/['"]((?:\/[^'" \n]+)?\/care-\d+\.svg)['"]/g),...js.matchAll(/['"](\/care-\d+\.svg)['"]/g)])
    image(m[1],'icons',path.posix.basename(m[1],'.svg'),'Store JavaScript');
  for(const n of all(liveHome,x=>attr(x,'style')?.includes('url('))){
    for(const m of attr(n,'style').matchAll(/url\(['"]?([^)'"]+)/g)) image(m[1],'promotions',attr(n,'data-collection')||'collection','Featured Collections');
  }
  const localFallback=[];
  for(const f of fs.readdirSync(support).filter(f=>/\.(svg|png|jpe?g|webp)$/i.test(f))){
    const candidates=[...images.values()].filter(a=>path.posix.basename(new URL(a.url).pathname)===f);
    if(!candidates.length)localFallback.push({file:path.join(support,f),bucket:/care-\d/.test(f)?'icons':'miscellaneous',name:path.parse(f).name});
    for(const a of candidates)if(!localAssets.has(a.url)&&candidates.length===1)localAssets.set(a.url,{body:fs.readFileSync(path.join(support,f)),origin:path.join(support,f)});
  }
  async function validateImage(b) {
    const m=await sharp(b,{failOn:'warning',limitInputPixels:60000000}).metadata();
    await sharp(b,{failOn:'warning',limitInputPixels:60000000}).raw().toBuffer();
    return {format:m.format,width:m.width,height:m.height};
  }
  const hashes=new Map(), records=[], duplicates=[];
  async function store(item,bytes,provenance,metadata) {
    const sha256=hash(bytes); const ext=({jpeg:'jpg',ttf:'ttf',woff:'woff',woff2:'woff2'})[metadata.format]||metadata.format;
    const existing=hashes.get(sha256);
    const file=existing||'assets/'+item.bucket+'/'+(slug(item.name)||'resource')+'-'+sha256.slice(0,12)+'.'+ext;
    if(!existing){write(file,bytes);hashes.set(sha256,file);}
    else duplicates.push({url:item.url??null,provenance,path:file,sha256});
    return {path:file,sha256,bytes:bytes.length,...metadata,provenance};
  }
  const fetched=await pool([...images.values()],async item=>{
    const r=await get(item.url);
    const fallback=localAssets.get(item.url);
    const versions=[];
    const errors=[];
    for(const [bytes,provenance] of [[r.status===200?r.body:null,'Live GET'],[fallback?.body,fallback?.origin]]){
      if(!bytes)continue;
      try{versions.push({bytes,provenance,metadata:await validateImage(bytes)});}
      catch(e){errors.push(provenance+': '+e.message);}
    }
    return {item,r,versions,errors};
  });
  for(const {item,r,versions,errors} of fetched){
    const rec={url:item.url,type:item.bucket,references:[...item.refs],httpStatus:r.status??null,
      fetchError:r.error??null,validationErrors:errors,localPath:null,versions:[]};
    for(const v of versions)rec.versions.push(await store(item,v.bytes,v.provenance,v.metadata));
    rec.localPath=rec.versions[0]?.path??null;
    records.push(rec);
  }
  // Inventory every local visual even when its matching URL is ambiguous.
  for(const f of fs.readdirSync(support).filter(f=>/\.(svg|png|jpe?g|webp)$/i.test(f))){
    const file=path.join(support,f), bytes=fs.readFileSync(file);
    const match=records.filter(r=>r.versions.some(v=>v.sha256===hash(bytes)));
    if(match.length){for(const r of match){if(!r.versions.some(v=>v.provenance===file))r.versions.push(await store({url:r.url},bytes,file,await validateImage(bytes)));}continue;}
    const known=[...images.values()].filter(a=>path.posix.basename(new URL(a.url).pathname)===f);
    const item=known.length===1?known[0]:{bucket:localFallback.find(a=>a.file===file)?.bucket||'miscellaneous',name:path.parse(f).name};
    try {
      const version=await store(item,bytes,file,await validateImage(bytes));
      const rec=records.find(r=>r.url===item.url);
      if(rec){rec.versions.push(version);rec.localPath??=version.path;}
      else records.push({url:null,type:item.bucket,references:[file],localPath:version.path,versions:[version]});
    }catch(e){records.push({url:null,type:item.bucket,references:[file],localPath:null,versions:[],validationErrors:[e.message]});}
  }
  const fontCss=[...pages.values()].find(r=>r.file.endsWith('google-fonts.css'));
  const fontSources=[{file:fontCss?.file,css:fontCss?.body.toString()},{file:path.join(support,'css2'),css:fs.readFileSync(path.join(support,'css2'),'utf8')}];
  const fontRequests=new Map();
  for(const s of fontSources)for(const m of (s.css||'').matchAll(/@font-face\s*\{([^}]+)\}/g)){
    const u=m[1].match(/url\(([^)]+)\)/)?.[1];
    if(u&&!fontRequests.has(u))fontRequests.set(u,{family:m[1].match(/font-family:\s*'([^']+)'/)?.[1],css:s.file});
  }
  for(const part of parts.filter(p=>p.location&&p.mime.startsWith('font/')))if(!fontRequests.has(part.location))fontRequests.set(part.location,{family:null,css:null});
  const licenseMap={};
  for(const [family,dir] of [['Playfair Display','playfairdisplay'],['Poppins','poppins']]){
    const u='https://raw.githubusercontent.com/google/fonts/main/ofl/'+dir+'/OFL.txt', r=await get(u);
    if(r.status===200&&r.body.toString().includes('SIL OPEN FONT LICENSE')){
      const p='assets/fonts/'+dir+'-OFL.txt';write(p,r.body);licenseMap[family]={url:u,path:p};
    }
  }
  const fonts=await pool([...fontRequests],async ([u,f])=>({u,f,r:await get(u),part:parts.find(p=>p.location===u)}));
  for(const {u,f,r,part} of fonts){
    const rec={url:u,type:'fonts',references:[f.css||'MHTML'],httpStatus:r.status??null,localPath:null,versions:[],license:licenseMap[f.family]??null};
    const candidates=[[r.status===200?r.body:null,'Live GET'],[part?.body,'MHTML '+u]];
    for(const [b,prov] of candidates){
      if(!b||!rec.license)continue;
      const signature=b.subarray(0,4).toString('hex');
      const format=({'774f4632':'woff2','774f4646':'woff','00010000':'ttf'})[signature];
      if(!format||b.length<32)continue;
      rec.versions.push(await store({url:u,bucket:'fonts',name:f.family},b,prov,{format}));
    }
    rec.localPath=rec.versions[0]?.path??null;
    records.push(rec);
  }
  // Preserve complete standalone inline SVGs with their source positions.
  const inline=all(live,n=>n.tagName==='svg'&&!all(n,x=>x.tagName==='use').length);
  for(const [i,n] of inline.entries()){
    const b=Buffer.from(outer(n).replace(/^<svg(?=\s|>)/,'<svg xmlns="http://www.w3.org/2000/svg"'));
    try{
      const version=await store({bucket:'icons',name:n.parentNode?.attrs?.find(a=>['aria-label','id'].includes(a.name))?.value||'storefront-icon'},b,'Live inline SVG '+(i+1),await validateImage(b));
      records.push({url:null,type:'icons',references:['Live inline SVG '+(i+1)],localPath:version.path,versions:[version]});
    }catch(e){records.push({url:null,type:'icons',references:['Live inline SVG '+(i+1)],localPath:null,versions:[],validationErrors:[e.message]});}
  }
  const lookup=new Map(records.filter(r=>r.url).map(r=>[r.url,r.localPath]));
  for(const p of products){
    p.primaryImagePath=lookup.get(p.primaryImageUrl)??null;
    p.additionalImages=p.additionalImageUrls.map(url=>({url,path:lookup.get(url)??null}));
  }
  for(const x of [...banners,...categories,...collectionCards])x.imagePath=lookup.get(x.imageUrl)??null;
  for(const b of ['logos','banners','products','categories','promotions','icons','fonts','miscellaneous'])fs.mkdirSync('assets/'+b,{recursive:true});
  const views=all(live,n=>n.tagName==='section'&&attr(n,'id')?.startsWith('view-'));
  const viewInventory=views.map(n=>({id:attr(n,'id').slice(5),heading:text(all(n,x=>x.tagName==='h2')[0])||null,url:root,kind:'Client-side view'}));
  const supporting=['about','privacy','offers','settings'].map(key=>{
    const n=id(live,'view-'+key);
    return {id:key,url:root,heading:text(all(n,x=>x.tagName==='h2')[0]),blocks:all(n,x=>['h2','h4','p'].includes(x.tagName)).map(x=>({tag:x.tagName,text:text(x)}))};
  });
  const [about,privacy,offers]=supporting;
  const logoUrl=url(attr(cls(live,'company-logo')[0],'src'));
  const emails=[...new Set((text(id(live,'view-about'))+' '+text(id(live,'view-privacy'))).match(/[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)||[])];
  function controls(n){return all(n,x=>['a','button','input','select'].includes(x.tagName)||attr(x,'data-nav')).map(x=>({
    label:named(x),id:attr(x,'id')??null,view:attr(x,'data-nav')??null,action:attr(x,'data-action')??null,
    href:attr(x,'href')?url(attr(x,'href')):null
  }));}
  const navigation={source:root,views:viewInventory,header:controls(all(live,n=>n.tagName==='header')[0]),drawer:controls(cls(live,'drawer')[0]),
    bottomNavigation:controls(cls(live,'bnav')[0]),drawerFooter:text(cls(live,'drawer-foot')[0]),
    footer:null,
    profile:controls(id(live,'view-profile')),settings:controls(id(live,'view-settings')),authentication:controls(id(live,'authScreen')),
    desktopMobile:'Shared header, drawer and bottom navigation. CSS changes dimensions and grid columns at breakpoints.'};
  const company={name:'Girna Healthcare Pvt Ltd',siteTitle:text(all(live,n=>n.tagName==='title')[0]),tagline:'Wellness & Everyday Care',
    taglineSource:'Title suffix',logo:{url:logoUrl,path:lookup.get(logoUrl)??null},description:about.blocks.find(b=>b.tag==='p')?.text??null,
    about,mission:null,vision:null,registeredAddress:null,phone:null,socialLinks:null,certifications:null,registrations:null,emailAddresses:emails,source:root,extractedOn:auditDate};
  const contact={emails:emails.map(address=>({address,role:address.startsWith('privacy')?'Privacy':'Support',verification:'Published in storefront copy; mailbox and domain affiliation unverified'})),
    phone:null,officeAddress:null,contactPageUrl:null,socialLinks:null,source:root};
  const policies={privacy,terms:null,shipping:null,returnsAndRefunds:null,cancellation:null,faqs:null,contact,
    relatedInterfaceCopy:['cancelModal','returnModal','exchangeModal'].map(key=>({id:key,text:text(id(live,key))||null})),offers};
  const sections=(n)=>all(n,x=>['h2','h3'].includes(x.tagName)).filter(x=>!cls(x,'card-title').length).map(x=>text(x));
  const homepage={source:root,layoutOrder:['Hero carousel','Shop by Category','Everyday Care','Everyday Value','Featured Collections','Featured Products','Just For You'],
    hero:banners,shopByCategory:{heading:'Shop by Category',action:'View all →',categories:categories.map(c=>c.name)},
    sections:groupNames.map((name,i)=>({name,action: ['See all →','View all →','More →'][i],productIds:liveSections[i].map(p=>p.id),savedProductIds:bySection(home,i),archivedProductIds:bySection(archivedHome,i)})),
    everydayValue:{heading:text(all(cls(liveHome,'flash')[0],n=>n.tagName==='h3')[0]),copy:text(all(cls(liveHome,'flash')[0],n=>n.tagName==='p')[0]),countdown:'Hidden in the template. Script initializes a timer relative to page load.'},
    featuredCollections:{hidden:attr(id(live,'featuredCollections'),'hidden')!==undefined,cards:collectionCards},
    headings:{live:sections(liveHome),saved:sections(home),archived:sections(archivedHome)},
    historicalCatalogCards:historical};
  const variables=b=>Object.fromEntries([...b.matchAll(/--([\w-]+):([^;\n}]+)/g)].map(m=>[m[1],m[2].trim()]));
  const identity={primary:'#174D36',secondary:['#103B29','#377A4C','#3E7937'],accent:'#65A943',background:'#F8FCF7',
    light:variables(css.match(/:root\s*\{([^}]+)/)[1]),dark:variables(css.match(/html\[data-theme="dark"\]\s*\{([^}]+)/)[1]),
    typography:{interface:'Poppins, system-ui, sans-serif',display:'Playfair Display, Georgia, serif'},
    logo:company.logo,logoVariations:all(live,n=>n.tagName==='img'&&attr(n,'src')?.includes('girna-healthcare-pvt-ltd')).map(n=>({alt:attr(n,'alt'),class:attr(n,'class')})),
    breakpoints:[...new Set([...css.matchAll(/@media\s*([^\{]+)/g)].map(m=>clean(m[1])))],
    componentRules:css.split(/\r?\n/).map(clean).filter(s=>/^\.(btn-(primary|outline)|card(?:-|\{)|product-(grid|card)|grid(?:-|\{)|header\{|bottom-nav\{|carousel\{)/.test(s)),
    layout:'Fluid app shell capped at 1600px. Responsive CSS and fixed bottom navigation.',source:resources.map(x=>url(x.ref))};
  const featureRows=[
    ['Product search','Public','Focus opens Categories. Input uses client-side product filtering.'],
    ['Category filters and product listings','Public','Category, maximum price, pack/weight and color filters. Sort by popularity, price or newest. Stock is shown on cards. Full public products array is loaded in one request.'],
    ['Product details and stock','Public','Product modal renders data from the public feed. No standalone detail URL was discovered.'],
    ['Wishlist','Guest session and member account','Guests can save products in memory. Persistent account storage requires sign-in.'],
    ['Bag and quantity selection','Public guest session','Cart dialog and guest session storage are implemented. Stock gates add-to-cart.'],
    ['Sign in and registration','Public entry','Forms present. Submission was outside audit scope.'],
    ['Checkout','Account dependent','Delivery, payment and final order code present. No actions submitted.'],
    ['Orders, addresses, reviews and profile','Account dependent','Guest-facing entry controls are available in navigation. Private views and data were excluded.'],
    ['Promotions','Public','Carousel, Everyday Value and Coupons & Offers copy present. Offer eligibility and expiry are unverified.'],
    ['About and Privacy','Public copy, account-gated navigation','Both views are delivered in the public HTML. Their visible links are in Settings, which prompts guests to sign in.']
  ];
  const functionality={source:resources.map(n=>url(n.ref)),features:featureRows.map(([feature,access,evidence])=>({feature,access,evidence})),
    navigationModel:'Single document, internal sections and dialogs',publicReadOnlyEndpoints:[url('/api/products'),url('/api/catalog')]};
  const duplicateOccurrences=[...new Map(duplicates.map(d=>[[d.sha256,d.provenance==='Live GET'?d.url:d.provenance].join('|'),d])).values()];
  const report={date:auditDate,source:root,uniqueHttpPagesDiscovered:1,uniqueHttpPagesAnalyzed:1,
    applicationViewsDiscovered:views.length,applicationViewsInspectedAsMarkup:views.length,rawCategoryCount:catalog.categories.length,
    displayCategories:categories.length,uniqueProducts:new Set(products.map(p=>p.id)).size,inStock:products.filter(p=>p.inStock).length,
    productImages:new Set(products.flatMap(p=>[p.primaryImagePath,...p.additionalImages.map(i=>i.path)]).filter(p=>p&&p.startsWith('assets/products/'))).size,
    banners:banners.filter(b=>b.imagePath).length,uniqueAssets:hashes.size,duplicateOccurrences:duplicateOccurrences.length,
    missingAssets:records.filter(r=>!r.localPath).length,liveAssetsWithLocalFallback:records.filter(r=>r.localPath&&r.url&&!r.versions.some(v=>v.provenance==='Live GET')).length,
    productRecordsWithoutPrimaryImage:products.filter(p=>!p.primaryImagePath||p.primaryImageUrl===placeholder).length};
  const checks={uniqueIds:products.length===report.uniqueProducts,duplicateSkuGroups:[...new Set(products.map(p=>p.sku).filter(Boolean))].map(s=>({sku:s,ids:products.filter(p=>p.sku===s).map(p=>p.id)})).filter(g=>g.ids.length>1),
    unmappedProducts:products.filter(p=>!categories.some(c=>c.name===p.category&&c.productIds.includes(p.id))).map(p=>p.id),
    discountDiscrepancies:products.filter(p=>p.mrp>0&&p.discountPercentage!==Math.round((p.mrp-p.sellingPrice)/p.mrp*100)).map(p=>p.id),
    priceSourceMismatches:products.filter((p,i)=>p.mrp!==(raw[i].old??null)||p.sellingPrice!==(raw[i].price??null)||p.discountPercentage!==(raw[i].disc??null)).map(p=>p.id),
    originalFilesMatch:original.every(f=>hash(fs.readFileSync(f.path))===f.sha256&&hash(fs.readFileSync(f.snapshot))===f.sha256),
    redesignBytes:fs.statSync('girnahealthcare.html').size,
    brokenLocalReferences:records.flatMap(r=>r.versions).filter(v=>!fs.existsSync(v.path)||hash(fs.readFileSync(v.path))!==v.sha256).map(v=>v.path)};
  for(const [k,v] of Object.entries({company,contact,navigation,homepage,categories,products,banners,policies,'brand-identity':identity,functionality,'asset-manifest':{extractedOn:auditDate,summary:report,assets:records,duplicates:duplicateOccurrences,licenses:licenseMap}}))data(k,v);
  json('original-source/source-inventory.json',{extractedOn:auditDate,archiveCaptureHeader:fs.readFileSync(archive).subarray(0,600).toString().match(/^Date: (.+)$/m)?.[1]?.trim(),
    originalFiles:original,archiveParts:parts.map(({location,mime,body},i)=>({location,mime,bytes:body.length,sha256:hash(body),
      snapshot:mime==='text/html'?snapshots+'/archive-home.html':mime==='text/css'?snapshots+'/archive-stylesheet-'+i+'.css':null})),
    liveSnapshots:[...pages.values()].map(({body,...p})=>({...p,sha256:hash(body)})),requests:status,views:viewInventory,validation:checks,summary:report});
  csv('PRODUCT_INVENTORY',[['ID','SKU','Name','Category','Raw category','Subcategory','Brand','MRP INR','Price INR','Discount %','Stock','Size','Rating','Reviews','Primary asset','Primary URL','Homepage sections','Source','Extracted on'],
    ...products.map(p=>[p.id,p.sku,p.name,p.category,p.rawCategory,p.subcategory,p.brand,p.mrp,p.sellingPrice,p.discountPercentage,p.stockQuantity,p.packageSize,p.rating,p.reviewCount,p.primaryImagePath,p.primaryImageUrl,p.homepageSections.join(' | '),p.source,auditDate])]);
  csv('ASSET_INVENTORY',[['Type','URL','Local file','HTTP status','SHA-256','Bytes','Width','Height','Provenance','References'],
    ...records.flatMap(r=>(r.versions.length?r.versions:[{}]).map(v=>[r.type,r.url,v.path,r.httpStatus,v.sha256,v.bytes,v.width,v.height,v.provenance,r.references.join(' | ')]))]);
  csv('CONTENT_INVENTORY',[['Type','Name','Source','Status','Evidence / notes','Extracted on'],
    ...viewInventory.map(v=>['Client-side view',v.id,root,'Markup verified',v.heading,auditDate]),
    ...homepage.layoutOrder.map(v=>['Homepage section',v,root,'Markup verified',v==='Featured Collections'?'Hidden in template':'',auditDate]),
    ...categories.map(v=>['Category',v.name,v.source,'Verified',v.productIds.length+' public products',auditDate]),
    ...supporting.map(v=>['Supporting copy',v.heading,root,'Verified',v.blocks.map(b=>b.text).join('\n'),auditDate]),
    ...Object.keys(policies).filter(k=>policies[k]===null).map(k=>['Supporting page',k,root,'Not discovered','No public route or full policy copy observed',auditDate])]);
  const jsonFiles=['original-source/source-inventory.json',...fs.readdirSync('data').filter(f=>f.endsWith('.json')).map(f=>'data/'+f),
    ...[...pages.values()].filter(p=>p.file.endsWith('.json')).map(p=>p.file)];
  jsonFiles.forEach(f=>JSON.parse(fs.readFileSync(f,'utf8')));
  if(!checks.uniqueIds||checks.unmappedProducts.length||checks.priceSourceMismatches.length||!checks.originalFilesMatch||checks.redesignBytes!==0||checks.brokenLocalReferences.length)throw new Error(JSON.stringify(checks));
  console.log(JSON.stringify({report,checks,jsonFiles,homepage,categoryCounts:categories.map(c=>[c.name,c.productIds.length]),viewInventory,sourceLinks:links,rawFields:Object.keys(raw[0])},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
