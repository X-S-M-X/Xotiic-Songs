const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {derive,seal,open} = require('../admin/device.js');
const {GitHubPublisher,parseCatalog} = require('../admin/github.js');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('A new draft cannot reach GitHub even if the UI calls the publisher',async()=>{
 const publisher=new GitHubPublisher({});let requests=0;
 publisher.request=async()=>{requests++};
 for(const status of ['draft',undefined,'archived']){
  await assert.rejects(()=>publisher.publishRelease({release:{status}}),{code:'LOCAL_ONLY'});
 }
 assert.equal(requests,0);
});
test('Draft encryption binds content to this login and record',async()=>{
 const one=await derive('test-only-123','artist','salt');
 const other=await derive('test-only-456','artist','salt');
 const data=new TextEncoder().encode('Unpublished song');
 const record=await seal(one,'id-audio',data);
 assert.equal(one.extractable,false);
 assert.deepEqual(new Uint8Array(await open(one,'id-audio',record)),data);
 await assert.rejects(open(other,'id-audio',record));
 await assert.rejects(open(one,'id-cover',record));
 new Uint8Array(record.bytes)[0]^=1;
 await assert.rejects(open(one,'id-audio',record));
});
test('Lyric-only commits preserve the media and reject stale edits',async()=>{
 const publisher=new GitHubPublisher({});
 const song={id:'song',title:'Title',status:'published',audio:'music/a.mp3',cover:'covers/a.webp'};
 publisher.getHeadContext=async()=>({headSha:'head',treeSha:'tree'});
 publisher.getCatalogAt=async()=>({releases:[song]});
 const release={...song,lyrics:'words',lyricSync:[[0,'Ultima']]};
 let calls=0;
 publisher.createBlob=async body=>{calls++;assert.deepEqual(parseCatalog(body),[release]);return 'sha'};
 publisher.finalizeCommit=async ({entries})=>assert.deepEqual(entries.map(e=>e.path),['catalog.js']);
 await assert.rejects(publisher.updateRelease({id:'song',release,expected:{...song,title:'old'}}),/changed/);
 assert.equal(calls,0);
 await publisher.updateRelease({id:'song',release,expected:song});
 assert.equal(calls,1);
});
test('Shared lines and portrait validation agree in both interfaces',()=>{
 for(const file of ['sessions/player.js','admin/cast.js']){
  const js=read(file);new vm.Script(js);
  const part=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
  const helpers=part('const aliases=', 'const norm=')+part('const norm=',file.startsWith('admin')?'function lyricParts':'const searchIndex=')+part('function lyricParts','function estimateCues');
  const api=vm.runInNewContext(helpers+'({applyProfiles,hueFor,portrait,sharedCues,personMatch,lyricParts})');
  api.applyProfiles([{name:'Ultima',color:'#aabbcc',alias:'violet',art:'javascript:alert(1)'}]);
  assert.equal(api.hueFor('Ultima'),'#aabbcc');
  assert.ok(api.personMatch('Ultima','violet'));
  assert.ok(!api.portrait('Ultima').includes('javascript'));
  const song={id:'unit',character:'Ultima, Carrera',lyrics:'[Verse 1]\nA\nB',lyricSync:[[0,'Ultima'],[3,'Carrera']]};
  const rows=api.lyricParts(song);
  assert.equal(api.sharedCues(song,rows,5)[1].voice,'Carrera');
  for(const bad of [[[0,''],[0,'']],[[1,''],[6,'']],[[0,'missing'],[1,'']],[[0,'']]])assert.equal(api.sharedCues({...song,lyricSync:bad},rows,5),null);
 }
});
test('Both service worker shells contain unique existing URLs and the new icons',()=>{
 for(const base of ['','admin/']){
  const sw=read(base+'sw.js');
  const files=[...sw.split('const SHELL = [')[1].split('].map')[0].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(files).size,files.length);
  for(const file of files)assert.ok(fs.existsSync(path.join(__dirname,'..',base,file.split('?')[0])),file);
  const manifest=JSON.parse(read(base+'manifest.webmanifest'));
  for(const icon of manifest.icons){
   assert.ok(files.includes(icon.src));
   const png=fs.readFileSync(path.join(__dirname,'..',base,icon.src.split('?')[0]));
   assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes);
  }
  for(const file of [...read(base+'index.html').matchAll(/(?:href|src)="([^"]+\?v=[\d.-]+)"/g)].map(m=>m[1])){
   if(/sessions|device\.js|cast\.js|studio22|app-updates|manifest|icon|github\.js|app\.js/.test(file))assert.ok(files.includes(file),file);
  }
 }
});
test('Studio and the three earlier designs remain selectable',()=>{
 const model=require('../app-updates/model.js');
 const release=JSON.parse(read('app-release.json'));
 assert.equal(model.validate(release).activeVersion,release.activeVersion);
 for(const activeVersion of ['21.0.0','21.1.0','21.2.0','22.3.0']){
  assert.equal(model.validate({...release,activeVersion}).activeVersion,activeVersion);
  assert.ok(read('admin/index.html').includes('value="'+activeVersion+'"'));
 }
});
