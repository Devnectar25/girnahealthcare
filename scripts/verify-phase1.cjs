const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const filesBelow = directory => fs.readdirSync(directory,{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile()).map(entry=>path.join(entry.parentPath,entry.name).replaceAll('\\','/'));

const jsonFiles = [...filesBelow('data'),...filesBelow('original-source')].filter(file=>file.endsWith('.json'));
jsonFiles.forEach(read);
const source = read('original-source/source-inventory.json');
const raw = read('original-source/snapshots/live/api-products.json');
const products = read('data/products.json');
const categories = read('data/categories.json');
const banners = read('data/banners.json');
const homepage = read('data/homepage.json');
const replay = read('original-source/snapshots/browser-replay.json');
const manifest = read('data/asset-manifest.json');
const paths = new Map();
const urls = new Map();
for(const item of manifest.assets){
  if(item.url)urls.set(item.url,item.localPath);
  for(const version of item.versions){
    assert.equal(sha(version.path),version.sha256,version.path);
    assert.equal(fs.statSync(version.path).size,version.bytes,version.path);
    paths.set(version.path,version.sha256);
  }
}
assert.equal(paths.size,new Set(paths.values()).size,'Byte-identical files in recovered asset tree');
assert.equal(paths.size,manifest.summary.uniqueAssets);
const licenseFiles=Object.values(manifest.licenses).map(entry=>entry.path);
assert.deepEqual(filesBelow('assets').sort(),[...paths.keys(),...licenseFiles].sort());
assert.equal(products.length,raw.length);
assert.equal(new Set(products.map(p=>p.id)).size,products.length);
assert.equal(new Set(products.map(p=>p.sku)).size,products.length);
for(const p of products){
  const input=raw[p.sourceArrayIndex];
  assert.equal(p.id,input.id);
  assert.equal(p.sku,input.code);
  assert.equal(p.name,input.title);
  assert.equal(p.sellingPrice,input.price);
  assert.equal(p.mrp,input.old);
  assert.equal(p.discountPercentage,input.disc);
  assert.equal(p.stockQuantity,input.stock);
  assert.equal(p.inStock,input.stock>0);
  const mapped=categories.filter(c=>c.productIds.includes(p.id));
  assert.equal(mapped.length,1);
  assert.equal(mapped[0].name,p.category);
  assert(p.primaryImagePath&&paths.has(p.primaryImagePath));
  assert.equal(p.primaryImagePath,urls.get(p.primaryImageUrl));
  for(const image of p.additionalImages){
    assert(image.path&&paths.has(image.path));
    assert.equal(image.path,urls.get(image.url));
  }
}
for(const asset of [...banners,...categories,...homepage.featuredCollections.cards]){
  assert.equal(asset.imagePath,urls.get(asset.imageUrl));
  assert(asset.imagePath&&paths.has(asset.imagePath));
}
for(const snapshot of source.originalFiles){
  assert.equal(sha(snapshot.path),snapshot.sha256);
  assert.equal(sha(snapshot.snapshot),snapshot.sha256);
}
for(const snapshot of source.liveSnapshots)assert.equal(sha(snapshot.file),snapshot.sha256);
for(const part of source.archiveParts)if(part.snapshot)assert.equal(sha(part.snapshot),part.sha256);
assert.equal(fs.statSync('girnahealthcare.html').size,0);
assert.equal(replay.results.length,2);
assert(replay.results.every(r=>r.healthcareProducts===61&&r.guestQuantityControl&&r.checkoutSignInGate));
for(const report of ['WEBSITE_AUDIT.md','UI_UX_AUDIT.md','MISSING_CONTENT.md','PHASE_1_SUMMARY.md','CONTENT_INVENTORY.csv','PRODUCT_INVENTORY.csv','ASSET_INVENTORY.csv']){
  assert(fs.statSync('reports/'+report).size>0);
}
assert.equal(fs.readFileSync('reports/PRODUCT_INVENTORY.csv','utf8').trimEnd().split(/\r?\n/).length,products.length+1);
console.log('Validated '+jsonFiles.length+' JSON files, '+products.length+' products, '+paths.size+' unique asset hashes and '+source.originalFiles.length+' supplied files.');
