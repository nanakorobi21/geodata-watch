// Validate generated CSV contents and attached download link without an OS download.
const fs = require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
let attached=false,clicked=false,createdBlob;
const sandbox={Blob,URL:{createObjectURL(b){createdBlob=b;return 'blob:test'},revokeObjectURL(){}},document:{createElement(){return {click(){assert(attached);clicked=true},remove(){attached=false}}},body:{appendChild(){attached=true}}},setTimeout(fn){fn()}};
vm.createContext(sandbox);
const script=fs.readFileSync(path.join(__dirname,'../docs/app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
vm.runInContext(script,sandbox);
const out=vm.runInContext("csv([{a:'宮城',b:['NDVI','DEM'],c:'=2+3',d:'a,\\\"b'}],['a','b','c','d'])",sandbox);
assert(out.startsWith('\uFEFF'));
assert(out.includes('"宮城"'));assert(out.includes('"NDVI; DEM"'));assert(out.includes('"\'=2+3"'));assert(out.includes('"a,""b"'));
vm.runInContext("file('test.csv','text/csv','abc')",sandbox);
assert(clicked&&!attached);assert(createdBlob instanceof Blob);
createdBlob.text().then(x=>{assert.equal(x,'abc');console.log('CSV escaping, formula protection, Unicode, and download-link generation: PASS')});
