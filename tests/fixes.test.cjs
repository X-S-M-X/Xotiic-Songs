const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const player=read('sessions/player.js');
const section=(from,to)=>player.slice(player.indexOf(from),player.indexOf(to,player.indexOf(from)));
const context={window:{},searchableTrackText:t=>t.title};
vm.runInNewContext(read('sessions/credits.js'),context);
vm.runInNewContext(read('catalog.js'),context);
const api=vm.runInNewContext(section('const aliases=','const search=$')+
  section('function lyricParts','const lyricStage=')+
  '({eclipseMatches,fields,lyricParts,sharedCues,lineIndex})',context);

test('Search uses alternate names, crossover credits and original series titles',()=>{
 const matches=(id,term,scope)=>api.eclipseMatches({id},term,scope);
 assert.ok(matches('the-cages-we-became','Eren Jaeger','Characters'));
 assert.ok(matches('the-cages-we-became','AOT','Anime'));
 assert.ok(matches('the-cages-we-became','Tokyo Ghoul','Anime'));
 assert.ok(matches('beyond-the-last-tomorrow','Chronoa','Characters'));
 assert.ok(matches('beyond-the-last-tomorrow','That Time I Got Reincarnated as a Slime','Anime'));
 assert.equal(api.fields({id:'rise',character:'Custom'})[0],'Custom');
 assert.equal(api.fields({id:'unlisted',character:'First; Second',franchise:'New Show'})[1],'New Show');
 assert.equal(matches('the-cages-we-became','Eren','Anime'),false);
});

test('Public lyrics never load imported files or previously stored lyric edits',()=>{
 assert.doesNotMatch(player,/decodeLRC|vs-import|vs-file|vs-mark|stash\.(get|put)\(['"]lyrics\./);
 assert.match(player,/stash\.get\('delay\.'/);
 assert.match(read('admin/index.html'),/id="sync-file" type="file"/);
 assert.match(read('admin/cast.js'),/decodeLRC\(text,rows,song.duration\)/);
});
test('No World Above Us has ordered cues including the repeated first chorus tail',()=>{
 const song=context.window.XOTIICDUCK_RELEASES.find(s=>s.id==='no-world-above-us');
 const rows=api.sharedCues(song,api.lyricParts(song),song.duration);
 assert.ok(rows);
 const at=t=>rows[api.lineIndex(rows,t)];
 assert.ok(at(42).end<42);
 assert.equal(at(50.4).voice,'Rimuru Tempest');
 assert.match(at(106.8).line,/^Set eternity alight/i);
 assert.match(at(318.1).line,/No world above us/i);
 assert.ok(at(373).end<373);
 rows.forEach((cue,i)=>{if(cue.end)assert.ok(cue.end<=(rows[i+1]?.t??song.duration))});
});
test('Studio exposes the four main panels and the four More destinations',()=>{
 const html=read('admin/index.html');
 const panels=section=>Array.from(section.matchAll(/data-admin-panel="([^"]+)"/g),m=>m[1]);
 const nav=html.slice(html.indexOf('class="dashboard-nav'),html.indexOf('id="nav-more"'));
 const more=html.slice(html.indexOf('<dialog id="studio-more"'),html.indexOf('</dialog>',html.indexOf('<dialog id="studio-more"')));
 assert.deepEqual(panels(nav).slice(0,4),['overview','artwork','upload','releases']);
 assert.deepEqual(panels(more),['characters','timing','branding','security']);
});
