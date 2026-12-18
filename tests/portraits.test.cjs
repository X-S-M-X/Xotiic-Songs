const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Both sides use the same new avatars, including revised portraits and old saved indexes',()=>{
 for(const file of ['sessions/player.js','admin/cast.js']){
   const js=read(file);
   const start=js.indexOf('const aliases=');
   const env={};
   vm.runInNewContext(read('sessions/credits.js'),env);
   const api=vm.runInNewContext(js.slice(start,js.indexOf('const norm=',start))+'({castNames,portrait,tiles})',env);
   assert.equal(new Set(api.castNames).size,51);
   assert.equal(api.castNames[22],'Shion');
   assert.equal(api.castNames[23],'Will Serfort');
   assert.equal(api.castNames[34],'Dino');
   assert.equal(api.tiles.get('Arthur Leywin'),50);
   assert.equal(api.tiles.get('Natsu Dragneel'),36);
   assert.equal(api.tiles.size,18);
   for(const name of api.castNames)assert.match(api.portrait(name),/--cast(?:[0-5]|-will)/);
   assert.equal(api.tiles.get('Feldway'),48);
   assert.equal(api.tiles.get('Michael'),49);
   assert.equal(api.tiles.get('Dino'),51);
   assert.match(api.portrait('Will Serfort'),/--cast-will/);
   assert.equal(new Set(api.castNames.map(api.portrait)).size,51);
   for(const name of api.castNames)assert.ok(api.portrait(name).includes('background-image'));
 }
});
