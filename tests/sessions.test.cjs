const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const player = read('sessions/player.js');
const slice = (str,start,end) => {
  const from=str.indexOf(start),to=str.indexOf(end,from+1);
  assert.ok(from>=0 && to>from);
  return str.slice(from,to);
};
const context={window:{}};
vm.runInNewContext(read('catalog.js'),context);
const getCatalogue = source => vm.runInNewContext(slice(source,'const rawCatalog','let tracks =')+'buildPublicTracks',{window:context.window});
const date = Date.parse('2026-12-18T06:00:00Z');
const tracks = getCatalogue(player)(date);
const studio = read('admin/cast.js');
const api = vm.runInNewContext(slice(studio,'function decodeLRC','function lineIndex')+slice(studio,'function toLRC','const by =')+slice(player,'const aliases=',"const search=$")+slice(player,'function lyricParts','const lyricStage=')+
  '({castNames,castColors,portrait,personMatch,lyricParts,estimateCues,decodeLRC,toLRC,lineIndex,forPerson})',{latestTracks:()=>tracks});

test('All three designs validate and are offered in the existing chooser',()=>{
 const model=require('../app-updates/model.js');
 const config=JSON.parse(read('app-release.json'));
 for(const activeVersion of ['21.0.0','21.1.0','21.2.0','21.1.0']){
  assert.equal(model.validate({...config,activeVersion}).activeVersion,activeVersion);
  assert.ok(read('admin/index.html').includes('value="'+activeVersion+'"'));
 }
 assert.throws(()=>model.validate({...config,activeVersion:'unknown'}));
});
test('Sessions uses the original catalogue rules and library storage keys',()=>{
 const original=read('app.js');
 const oldTracks=getCatalogue(original);
 for(const at of [date,Date.now(),date+86400000*60]){
  assert.equal(JSON.stringify(oldTracks(at)),JSON.stringify(getCatalogue(player)(at)));
 }
 for(const key of ['FAVORITES','PLAYLISTS','PLAYBACK','SESSION','LISTENING','LIBRARY_TAB','SLEEP']){
   const spec=new RegExp('const '+key+'_KEY = "[^"]+"');
   assert.equal(player.match(spec)[0],original.match(spec)[0]);
 }
 assert.ok(!player.includes('window.eclipseFiles'));
 assert.ok(player.includes('navigator.serviceWorker.register'));
});
test('Character portraits resolve, including accented name searches',()=>{
 assert.equal(new Set(api.castNames).size,36);
 assert.equal(new Set(api.castColors).size,36);
 assert.ok(api.personMatch('Sōsuke Aizen','sosuke'));
 for(const [i,name] of api.castNames.entries()){
  assert.ok(api.portrait(name).includes('--cast'+Math.floor(i/9)));
  assert.ok(api.forPerson(name).length,name);
 }
});
test('Lyrics retain their words and times through an LRC round trip',()=>{
 const songs=tracks.filter(t=>t.lyrics);
 assert.ok(songs.length>=12);
 for(const track of songs){
  const plain=api.lyricParts(track), cues=api.estimateCues(plain,track.duration);
  assert.equal(plain.map(c=>c.line).join(' '),track.lyrics.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('[')).join(' '));
  const back=api.decodeLRC(api.toLRC(cues,0),plain,track.duration);
  assert.equal(back.length,cues.length);
  cues.forEach((cue,i)=>{
   assert.equal(api.lineIndex(cues,cue.t),i);
   assert.equal(back[i].line,cue.line);
   assert.ok(Math.abs(back[i].t-cue.t)<.001);
  });
 }
 const test=api.decodeLRC('[offset:500]\n[00:15.1][00:03.50]Song\n[00:07.166]Middle',[],60);
 assert.equal(test.map(c=>c.t).join(','),'3,6.666,14.6');
 assert.throws(()=>api.decodeLRC('invalid',[],60));
 assert.throws(()=>api.decodeLRC('[01:12]out',[],60));
});
test('The service worker caches every versioned Eclipse script, style and portrait',()=>{
 const worker=read('sw.js'), loader=read('sessions/start.js'), page=read('index.html');
 new vm.Script(loader);new vm.Script(player);
 const refs=[...(page+loader).matchAll(/\.\/sessions\/[\w.-]+\?v=[\d.-]+/g)].map(m=>m[0]);
 assert.equal(refs.length,4);
 for(const file of refs.concat("./sessions/will-serfort.webp",[0,1,2,3,4,5,6,7,8,9,10].map(i=>'./sessions/portraits-'+i+'.webp'))){
   assert.ok(worker.includes('"'+file+'"'),file);
   assert.ok(read(file.split('?')[0]).length>0);
 }
});
