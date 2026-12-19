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
   assert.equal(new Set(api.castNames).size,92);
   for(const [i,name] of ['Guy Crimson','Dagruel','Chronoa','Chloe Aubert','Naito Mudano','Ciel','Gobta'].entries())assert.equal(api.tiles.get(name),99+i);
   assert.equal(api.castNames[22],'Shion');
   assert.equal(api.castNames[23],'Will Serfort');
   assert.equal(api.castNames[34],'Dino');
   assert.equal(api.tiles.get('Arthur Leywin'),50);
   assert.equal(api.tiles.get('Natsu Dragneel'),36);
   assert.equal(api.tiles.size,59);
   for(const name of api.castNames)assert.match(api.portrait(name),/--cast(?:[0-9]|10|11|-will)/);
   assert.equal(api.tiles.get('Feldway'),48);
   assert.equal(api.tiles.get('Michael'),49);
   assert.equal(api.tiles.get('Dino'),51);
   assert.match(api.portrait('Will Serfort'),/--cast-will/);
   assert.equal(new Set(api.castNames.map(api.portrait)).size,92);
   for(const name of api.castNames)assert.ok(api.portrait(name).includes('background-image'));
 }
});

test('All shipped credits resolve to real tiles in both caches and Studio',()=>{
 const ctx={window:{},esc:String};
 for(const path of ['catalog.js','sessions/credits.js'])vm.runInNewContext(read(path),ctx);
 const js=read('admin/cast.js');
 const {namesOf,portrait,applyProfiles}=vm.runInNewContext(js.slice(js.indexOf('const aliases='),js.indexOf('function lyricParts'))+'({namesOf,portrait,applyProfiles})',ctx);
 const names=new Set(Object.values(ctx.XotiicCredits.credits).flatMap(([s])=>s.split(',').map(x=>x.trim())));
 for(const track of ctx.window.XOTIICDUCK_RELEASES){
   if(!track.character && ['published','scheduled'].includes(track.status))
     for(const n of namesOf(track))names.add(n);
 }
 for(const n of names){
   const markup=portrait(n);
   assert.doesNotMatch(markup,/ec-initial/,n);
   const tile=markup.match(/var\(--cast(\d+|-will)\)/)?.[1];
   assert.ok(tile,n);
   const filename=tile==='-will'?'will-serfort.webp':'portraits-'+tile+'.webp';
   for(const worker of ['sw.js','admin/sw.js'])assert.ok(read(worker).includes('/'+filename));
   assert.ok(read('admin/studio22.css').includes('--cast'+tile+':url(\'../sessions/'+filename+'\')'));
 }
 assert.match(portrait('Magna Swing'),/background-size:200% 200%;background-position:100% 100%/);
 assert.match(portrait('Chloe Aubert'),/--cast11\).*background-position:0% 50%/);
 applyProfiles([{name:'Meliodas',color:'#bbff22',art:'data:image/webp;base64,YWJj'}]);
 assert.match(portrait('Meliodas'),/data:image\/webp/);
});

test('Chronoa gets a separate profile that can play Chloe songs without changing credits',()=>{
 const song={id:'beyond-the-last-tomorrow'};
 const ctx={latestTracks:()=>[song],searchableTrackText:()=>''};
 vm.runInNewContext(read('sessions/credits.js'),ctx);
 const js=read('sessions/player.js'),start=js.indexOf('const aliases=');
 const api=vm.runInNewContext(js.slice(start,js.indexOf('const search=$',start))+'({namesOf,forPerson,profileNames,eclipseMatches})',ctx);
 assert.deepEqual([...api.namesOf(song)],['Chloe Aubert']);
 assert.deepEqual([...api.profileNames(song)],['Chloe Aubert','Chronoa']);
 assert.equal(api.forPerson('Chronoa')[0],song);
 assert.equal(api.eclipseMatches(song,'Chronoa','Characters'),true);
});
