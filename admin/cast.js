(() => {
'use strict';
// Same character and timing rules as the Eclipse listener.
const aliases={
 'gears-of-freedom':['Monkey D. Luffy','One Piece','straw hat gear five gear 5'],
 'no-world-above-us':['Rimuru Tempest, Ainz Ooal Gown, Makoto Misumi, Cid Kagenou','Tensura, Overlord, Tsukimichi, The Eminence in Shadow','slime shadow crossover'],
 'no-final-form':['Goku','Dragon Ball','kakarot saiyan'],
 'ghost-of-the-uchiha':['Madara Uchiha','Naruto',''],
 'rise':['Rimuru Tempest','Tensura','slime'],
 'storm-dragon-unleashed':['Veldora Tempest','Tensura','slime'],
 'besties-till-the-end':['Rimuru Tempest, Milim Nava','Tensura','slime'],
 'void-crown-treasury':['Rimuru Tempest, Gilgamesh','Tensura, Fate','versus vs slime'],
 'every-life-finds-you':['Orihime Inoue','Bleach',''],
 'every-life-finds-you-ichigo-kurosaki':['Ichigo Kurosaki','Bleach',''],
 'who-owns-the-throne':['Yuuki Kagurazaka, Sōsuke Aizen','Tensura, Bleach','versus vs'],
 'no-spell-in-my-blood':['Asta','Black Clover','anti magic'],
 'you-can-t-say-we-dont-belong':['Asta','Black Clover','unbound stars'],
 'quagmire-tempest':['Rudeus Greyrat, Rimuru Tempest','Mushoku Tensei, Tensura','slime'],
 'gold-collapse':['Carrera','Tensura','primordial yellow'],
 'violet-verdict':['Ultima','Tensura','primordial violet'],
 'oath-of-noir':['Diablo','Tensura','primordial black'],
 'the-little-world-queen':['Milim Nava','Tensura',''],
 'primordial-anthem':['Carrera, Ultima, Diablo','Tensura','primordial']
};
Object.assign(aliases,{
 'monarchs-collide':['Rimuru Tempest, Sung Jinwoo','Tensura, Solo Leveling','jin woo shadow monarch'],
 'gods-of-a-broken-world':['Pain, Donquixote Doflamingo','Naruto, One Piece','nagato'],
 'heaven-should-have-feared-us':['Shion, Milim Nava','Tensura',''],
 'no-law-above-the-blade':['Will Serfort, Asta, Ichigo Kurosaki','Wistoria, Black Clover, Bleach',''],
 'shadow-flash':['Souei, Minato Namikaze','Tensura, Naruto','yellow flash souei'],
 'dark-horizon':['Yami Sukehiro, Roronoa Zoro','Black Clover, One Piece',''],
 'stolen-black-crown':['All For One, Diablo','My Hero Academia, Tensura',''],
 'luck-loop-losers':['Subaru Natsuki, Kazuma Satou','Re:Zero, KonoSuba',''],
 'empty-throne-of-heaven':['Feldway, Michael','Tensura',''],
 'broken-chains-of-heaven':['Rudra, Dino','Tensura','']
});
aliases['primordial-anthem'][0]+=', Testarossa';
const extra=globalThis.XotiicCredits||{};
Object.assign(aliases,extra.credits);
const castNames='Monkey D. Luffy|Rimuru Tempest|Ainz Ooal Gown|Makoto Misumi|Cid Kagenou|Goku|Madara Uchiha|Veldora Tempest|Milim Nava|Gilgamesh|Orihime Inoue|Ichigo Kurosaki|Yuuki Kagurazaka|Sōsuke Aizen|Asta|Rudeus Greyrat|Carrera|Ultima|Diablo|Sung Jinwoo|Pain|Donquixote Doflamingo|Shion|Will Serfort|Souei|Minato Namikaze|Yami Sukehiro|Roronoa Zoro|All For One|Subaru Natsuki|Kazuma Satou|Feldway|Michael|Rudra|Dino|Testarossa'.split('|');
const castColors='ff8579 71e1ff d7a4ff 71f4d6 bf94ff ffb86b ff808c 80bcff ff98ca ffdb74 ffbc97 ffa563 76efbc b9a5ff ff7684 99ed88 ffd85a f883ee ff6f83 b493ff ffa362 ff91c5 d7afff 67e8b3 74bbff ffe27a cb9eff 8feb90 ff8795 ffba76 79f0b8 acdaff ff9490 ffd878 c0b2ff ff93ac'.split(' ');
const tiles=new Map();
for(const [name,hex,sheet,tile] of extra.portraits||[]){
 castNames.push(name);
 castColors.push(hex);
 tiles.set(name,sheet*9+tile);
}
for(const [name,sheet,tile] of extra.refreshed||[])tiles.set(name,sheet*9+tile);
const profiles=new Map();
function applyProfiles(items){
 for(const person of items) {
  if(typeof person?.name!=='string'||!/^#[a-f0-9]{6}$/i.test(person.color))continue;
  profiles.set(person.name,person);
  if(person.alias && !['__proto__','constructor','prototype'].includes(person.name))nicknames[person.name]=person.alias;
 }
}
function validPortrait(src){return typeof src==='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(src)}
function hueFor(name){return profiles.get(name)?.color|| '#'+(castColors[castNames.indexOf(name)]||'ffe09d')}
function portrait(name){
 const src=profiles.get(name)?.art;
 if(validPortrait(src))return '<i aria-hidden="true" class="ec-face" style="--face:'+hueFor(name)+';background-size:cover;background-image:url('+src+')"></i>';
 if(name==='Will Serfort' && extra.refreshed)return '<i aria-hidden="true" class="ec-face" style="--face:'+hueFor(name)+';background-size:cover;background-image:var(--cast-will)"></i>';
 const i=tiles.get(name)??castNames.indexOf(name);
 if(i<0)return '<i class="ec-face ec-initial" aria-hidden="true">'+esc(name.slice(0,1))+'</i>';
 const style=extra.tileStyle?.(i)??('background-image:var(--cast'+Math.floor(i/9)+');background-position:'+i%3*50+'% '+Math.floor((i%9)/3)*50+'%');
 return '<i aria-hidden="true" class="ec-face" style="--face:'+hueFor(name)+';'+style+'"></i>';
}
const namesOf=t=>(fields(t)[0]||'').split(',').map(n=>n.trim()).filter(Boolean);
const nicknames={'Monkey D. Luffy':'straw hat','Sung Jinwoo':'sung jin woo shadow monarch','Goku':'kakarot','Pain':'nagato','Rimuru Tempest':'slime','Diablo':'noir','Carrera':'jaune','Ultima':'violet','Testarossa':'blanc','Cid Kagenou':'shadow'};
Object.assign(nicknames,extra.nicknames);
const splitTerms=value=>String(value||'').split(/[,;|、]/).map(s=>s.trim()).filter(Boolean);
const seriesText=name=>norm(name+' '+(extra.series?.[name]||''));
function personMatch(n,q){const full=norm(n+' '+(nicknames[n]||''));return q.split(' ').every(word=>full.includes(word))}
const fields=t=>{
 const [fallback='',franchise='',tags='']=Object.hasOwn(aliases,t.id)?aliases[t.id]:[];
 const names=splitTerms(t.character||fallback);
 const shows=new Set([...splitTerms(franchise||t.franchise),...names.flatMap(n=>splitTerms(profiles.get(n)?.anime))]);
 return [names.join(', '),[...shows].join(', '),tags];
};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function lyricParts(song){
 const cast=namesOf(song),out=[];
 let section='',n=0;
 for(const raw of (song.lyrics||'').split(/\r?\n/)){
  const line=raw.trim();if(!line)continue;
  if(/^\[.*\]$/.test(line)){section=line.slice(1,-1);n=0;continue}
  const key=norm(section),v=Number(key.match(/verse (\d+)/)?.[1]);
  let voice=cast.length===1?cast[0]:cast.find(person=>norm(person).split(' ').some(w=>w.length>2&&key.split(' ').includes(w)));
  if(song.id==='no-world-above-us'){
   if(v)voice=cast[Math.floor(n/4)+(v===2?2:0)];
   if((key==='bridge'&&n<8)||(key==='final refrain'&&n<4)||(key==='breakdown'&&n>=8&&n<12))voice=cast[n%4];
  }else if(!voice&&v){
   if(v<=2||song.id==='dark-horizon')voice=cast[(v-1)%2];
   if(v===3&&['luck-loop-losers','shadow-flash','stolen-black-crown'].includes(song.id))voice=cast[Math.floor(n/4)];
  }
  const part=section.replace(/^(?:Will|Asta|Ichigo|All)\s*-\s*/i,'').replace(/\s*(?: - |: ).*$/,'');
  out.push({line,part,voice:voice||'',start:n===0});n++;
 }
 return out;
}
function sharedCues(song,lines,duration){
 const cues=song?.lyricSync;
 if(!Array.isArray(cues)||!cues.length||lines.length!==cues.length||!cues.every((r,i)=>Array.isArray(r)&&Number.isFinite(r[0])&&r[0]>=0&&r[0]<duration&&(!i||r[0]>cues[i-1][0])&&typeof r[1]==='string'&&(!r[1]||namesOf(song).includes(r[1]))))return null;
 return lines.map((row,i)=>({...row,t:cues[i][0],voice:cues[i][1],end:Number.isFinite(cues[i][2])&&cues[i][2]>cues[i][0]?cues[i][2]:undefined}))
}
function estimateCues(lines,duration){
 let sum=0;
 const pos=lines.map((l,i)=>{
  if(i&&l.start)sum+=.7;
  let at=sum;sum+=(.68+Math.min(l.line.length,62)/60)*(/chorus|refrain/i.test(l.part)?1.11:1);return at
 });
 const intro=Math.min(7,duration*.023);
 return lines.map((l,i)=>({...l,t:intro+pos[i]/sum*(duration-intro-Math.min(6,duration*.022))}))
}
function decodeLRC(text,original,duration){
 const cues=[],offset=Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1]||0)/1000;
 for(const row of text.split(/\r?\n/)){
  const re=/\[(\d{1,3}):([0-5]\d)(?:[.:](\d{1,3}))?\]/g;
  const line=row.replace(re,'').replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim();
  if(!line)continue;
  for(const [,m,s,f] of row.matchAll(re)){
   const t=Math.max(0,Number(m)*60+Number(s)+Number('0.'+(f||'0'))-offset);
   if(t>=duration||line.length>600||cues.length>=2000)throw Error('Check this file against the song length.');
   cues.push({t,line})
  }
 }
 if(!cues.length)throw Error('Choose a timed LRC file with [mm:ss.xx] lines.');
 cues.sort((a,b)=>a.t-b.t);
 let last=-1;const aligned=[];
 for(const cue of cues){
  const matches=l=>norm(l.line)===norm(cue.line);
  let i=original.findIndex((l,i)=>i>last&&matches(l));
  if(i<0)i=original.findIndex(matches);
  if(i>=0)last=i;
  const prev=aligned.at(-1);
  if(prev&&prev.t===cue.t)prev.line+=' / '+cue.line;
  else aligned.push({...original[i],...cue})
 }
 return aligned
}
function lineIndex(rows,t){
 let left=0,right=rows.length;
 while(left<right){const mid=(left+right)>>1;if(rows[mid].t<=t)left=mid+1;else right=mid}
 return left-1
}
function toLRC(rows,shift){
 return rows.map(r=>{const ticks=Math.max(0,Math.round((r.t+shift)*1000));return '['+String(Math.floor(ticks/60000)).padStart(2,'0')+':'+String(Math.floor(ticks/1000)%60).padStart(2,'0')+'.'+String(ticks%1000).padStart(3,'0')+']'+r.line}).join('\n')
}

const by = id => document.getElementById(id);
const admin = window.XotiicAdmin;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const warn = e => admin.showToast(e.message || 'Check this change and try again.','error');
const create = (tag,text) => {const node=document.createElement(tag); node.textContent=text; return node};
const people = () => Array.from(new Set([...castNames,...Object.values(aliases).flatMap(a=>splitTerms(a[0])),...profiles.keys(),...admin.liveSongs().flatMap(namesOf)])).sort((a,b)=>a.localeCompare(b));
function catalog(){
 const list=by('cast-library'), q=norm(by('cast-find').value);
 list.replaceChildren();
 by('cast-suggestions').replaceChildren();
 by('sync-person').replaceChildren();
 for(const name of people()){
  by('cast-suggestions').append(new Option(name,name));
  by('sync-person').append(new Option(name,name));
  if(q&&!personMatch(name,q)&&!norm(profiles.get(name)?.anime).includes(q))continue;
  const button=create('button','');
  button.innerHTML=portrait(name);
  button.append(create('strong',name));
  button.onclick=()=>selectPerson(name);
  list.append(button);
 }
}
let art='', generation=0, original;
function selectPerson(name,scroll=true){
 generation++;
 const person=profiles.get(name);
 original=JSON.stringify(person);
 by('cast-form').reset();
 by('cast-name').readOnly=!!name;
 by('cast-name').value=name;
 by('cast-color').value=hueFor(name);
 by('cast-alias').value=person?.alias ?? (Object.hasOwn(nicknames,name)?nicknames[name]:'');
 by('cast-anime').value=person?.anime||'';
 art=person?.art||'';
 by('cast-face').innerHTML=name?portrait(name):'';
 by('cast-submit').disabled=false;
 if(scroll)by('cast-form').scrollIntoView({block:'nearest'});
}
by('new-person').onclick=()=>selectPerson('');
by('cast-find').oninput=catalog;
by('cast-art').onchange=async event=>{
 const file=event.target.files[0], ticket=++generation;
 if(!file)return;
 by('cast-submit').disabled=true;
 try{
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12000000)throw Error('Select a JPG, PNG or WebP under 12 MB.');
  const bitmap=await createImageBitmap(file), size=Math.min(bitmap.width,bitmap.height);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  canvas.getContext('2d').drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,192,192);
  bitmap.close();
  if(ticket!==generation)return;
  art=canvas.toDataURL('image/webp',.84);
  const img=new Image(96,96);img.src=art;img.alt='New portrait';
  by('cast-face').replaceChildren(img);
 }catch(e){warn(e);event.target.value=''}
 finally{if(ticket===generation)by('cast-submit').disabled=false}
};
by('cast-form').onsubmit=async event=>{
 event.preventDefault();
 const name=by('cast-name').value.trim();
 if(!norm(name)||['prototype','constructor','__proto__'].includes(name)||(!by('cast-name').readOnly&&people().some(n=>norm(n)===norm(name))))return warn(Error('Choose a unique character name.'));
 const person={name,art,color:by('cast-color').value,anime:by('cast-anime').value.trim(),alias:by('cast-alias').value.trim()};
 const expected=original;
 if(!confirm('Publish the portrait, aliases and colour for '+name+' to public GitHub?'))return;
 by('cast-submit').disabled=true;
 try{
  const items=await admin.withAppUpdateSession(async(p,active)=>{
   const head=await p.getHeadContext(), path='sessions/profiles.json';
   const file=await p.request(p.repoPath('/contents/'+path+'?ref='+head.headSha));
   const items=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))));
   const previous=items.find(item=>norm(item.name)===norm(name));
   if(JSON.stringify(previous)!==expected)throw Error('Profile changed on GitHub. Reload before editing.');
   if(previous)Object.assign(previous,person);else items.push(person);
   const data=JSON.stringify(items)+'\n';
   if(new Blob([data]).size>950000)throw Error('Profile file full. Keep current artwork until storage is expanded.');
   if(!active())throw Error('Studio locked.');
   const sha=await p.createBlob(data);
   if(!active())throw Error('Studio locked.');
   await p.finalizeCommit({...head,entries:[{path,sha,mode:'100644',type:'blob'}],message:'Update character profile for '+name});
   return items;
  });
  applyProfiles(items);catalog();selectPerson(name,false);admin.showToast('Profile committed. Pages will update shortly.');
 }catch(e){warn(e)}finally{by('cast-submit').disabled=false}
};
function addName(input,name){
 const value=[...new Set([...input.value.split(',').map(n=>n.trim()).filter(Boolean),name])].join(', ');
 if(value.length>input.maxLength)return warn(Error('Character list is too long.'));
 input.value=value;
 input.dispatchEvent(new Event('input',{bubbles:true}));
}
const add=create('button','Add character');
add.type='button';
const choose=create('select','');
choose.setAttribute('aria-label','Character to add to release');
const slot=create('div','');slot.className='s-actions';
slot.append(choose,add);
by('release-character').parentElement.after(slot);
add.onclick=()=>addName(by('release-character'),choose.value);
const refreshChoices=()=>choose.replaceChildren(...people().map(n=>new Option(n,n)));
catalog();refreshChoices();selectPerson('Carrera',false);
fetch('../sessions/profiles.json',{cache:'no-store'}).then(r=>r.json()).then(items=>{
 applyProfiles(items);catalog();refreshChoices();
 if(generation===1)selectPerson('Carrera',false)
}).catch(()=>{ /* Edits are checked against GitHub again before publishing. */ });

const player=by('sync-player'), lines=by('sync-lines'), picker=by('sync-track'), names=by('sync-names'), words=by('sync-text');
let song, rows=[], cursor=0, history=[], source='', dirty=false;
const wave=by('wave-view'), build=by('wave-build');
let peaks=[];
function plot(){
 if(wave.hidden)return;
 const pen=wave.getContext('2d');
 pen.clearRect(0,0,960,96);
 peaks.forEach((peak,i)=>{
  pen.fillStyle=i/peaks.length<player.currentTime/player.duration?'#ffbf59':'#bf99ff';
  pen.fillRect(i*5,48-peak,3,peak*2)
 })
}
player.addEventListener('timeupdate',plot);
wave.onclick=e=>{if(Number.isFinite(player.duration))player.currentTime=player.duration*e.offsetX/wave.clientWidth};
build.onclick=async()=>{
 const current=song;
 if(!current||!player.src)return;
 build.disabled=true;build.textContent='Reading audio…';
 let context;
 try{
  const response=await fetch(player.src);
  if(!response.ok)throw Error('Audio unavailable');
  context=new AudioContext({sampleRate:12000});
  const buffer=await context.decodeAudioData(await response.arrayBuffer());
  if(current!==song)return;
  const data=buffer.getChannelData(0), stride=Math.ceil(data.length/192);
  peaks=Array.from({length:192},(_,i)=>{
   let peak=0;
   for(let j=i*stride;j<Math.min(data.length,(i+1)*stride);j+=4)peak=Math.max(peak,Math.abs(data[j]));
   return Math.max(2,peak*46);
  });
  wave.hidden=false;build.hidden=true;plot();
 }catch{warn(Error('Waveform unavailable. You can still use the audio controls.'))}
 finally{context?.close();build.disabled=false;build.textContent='Load waveform'}
};
function cast(){return [...new Set(names.value.split(',').map(n=>n.trim()).filter(Boolean))]}
function checkpoint(){
 history.push({rows:structuredClone(rows),cursor,source});
 if(history.length>50)history.shift();
 dirty=true;
}
function display(){
 const target=lines.children[cursor];
 for(const el of lines.children)el.classList.toggle('active',el===target);
 by('sync-note').textContent=rows.length?(target?'Next · '+(cursor+1)+' / '+rows.length+'   '+rows[cursor].line:'End of song · '+rows.length+' lines'):'Add lyrics above, then rebuild lines.';
 if(target)lines.scrollTop=target.offsetTop-lines.clientHeight*.32;
 by('sync-undo').disabled=!history.length;
 by('sync-tap').disabled=!target;
}
function paint(){
 lines.replaceChildren();
 const artists=cast();
 rows.forEach((row,i)=>{
  const el=create('div','');el.className='s-line';
  const jump=create('button',row.t==null?'Set':row.t.toFixed(2)+' s');
  jump.title='Select line and seek';
  jump.onclick=()=>{cursor=i;if(row.t!=null)player.currentTime=row.t;display()};
  const label=create('span',row.line);
  if(row.start&&row.part)label.prepend(create('small',row.part));
  const voice=create('select','');
  voice.setAttribute('aria-label','Voice on line '+(i+1));
  voice.add(new Option('Together',''));
  for(const name of artists)voice.add(new Option(name,name));
  voice.value=row.voice||'';
  label.style.color=hueFor(row.voice);
  voice.onchange=()=>{checkpoint();row.voice=voice.value;label.style.color=hueFor(row.voice);display()};
  const block=create('button','Section');
  block.title='Apply this voice to this section';
  block.onclick=()=>{
   checkpoint();
   let start=i;
   while(start>0&&!rows[start].start)start--;
   for(let j=start;j<rows.length&&(j===start||!rows[j].start);j++)rows[j].voice=voice.value;
   cursor=i;paint();
  };
  el.append(jump,label,voice,block);lines.append(el);
 });
 display();
}
function selectTrack(){
 const selected=admin.liveSongs().find(r=>r.id===picker.value);
 if(!selected)return;
 if(dirty&&!confirm('Discard unsaved lyric changes?')){picker.value=song.id;return}
 wave.hidden=true;build.hidden=false;peaks=[];
 song=selected;cursor=0;history=[];dirty=false;
 player.pause();player.src=admin.releaseAssetUrl(song,song.audio);
 names.value=namesOf(song).join(', ');
 source=words.value=song.lyrics||'';
 const raw=lyricParts(song);
 rows=sharedCues(song,raw,song.duration)||raw;
 paint();
}
picker.onchange=selectTrack;
names.oninput=()=>{dirty=true;paint()};
words.oninput=()=>{dirty=true};
by('sync-add').onclick=()=>addName(names,by('sync-person').value);
by('sync-reset').onclick=()=>{
 if(!song)return;
 if(rows.some(r=>r.t!=null)&&!confirm('Reset all line timings?'))return;
 checkpoint();source=words.value;
 rows=lyricParts({...song,character:names.value,lyrics:source});cursor=0;paint()
};
by('sync-back').onclick=()=>player.currentTime=Math.max(0,player.currentTime-5);
by('sync-next').onclick=()=>player.currentTime=Math.min(player.duration||0,player.currentTime+5);
by('sync-undo').onclick=()=>{
 if(!history.length)return;
 ({rows,cursor,source}=history.pop());words.value=source;paint()
};
by('sync-tap').onclick=()=>{
 if(!rows[cursor])return;
 const t=+player.currentTime.toFixed(3);
 if(t>=song.duration||(cursor&&rows[cursor-1].t!=null&&t<=rows[cursor-1].t))return warn(Error('Seek past the previous line.'));
 checkpoint();rows[cursor].t=t;lines.children[cursor].firstChild.textContent=t.toFixed(2)+' s';cursor++;display()
};
by('sync-file').onchange=async e=>{
 const file=e.target.files[0], original=song;
 if(!file||!song)return;
 e.target.value='';
 try{
  if(file.size>300000)throw Error('Choose a smaller LRC file.');
  const text=await file.text();
  if(song!==original)return;
  const imported=decodeLRC(text,rows,song.duration);
  if(imported.length!==rows.length||imported.some((r,i)=>norm(r.line)!==norm(rows[i].line)))throw Error('LRC lines must match the lyrics. Edit the words and rebuild first.');
  checkpoint();rows.forEach((r,i)=>r.t=imported[i].t);cursor=0;paint();
 }catch(err){warn(err)}
};
function checked(){
 if(!song||!rows.length||words.value!==source)throw Error('Rebuild lines after changing the words.');
 const character=cast().join(', ');
 if(character.length>80)throw Error('Use a shorter character list.');
 const lyricSync=rows.map((r,i)=>[r.t,r.voice||'',...(r.end>r.t&&r.end<(rows[i+1]?.t??song.duration)?[r.end]:[])]);
 const lyrics=source.trim();
 if(!sharedCues({...song,character,lyricSync},rows,song.duration))throw Error('Time every line in order and check the assigned voices.');
 return {character,lyrics,lyricSync};
}
by('sync-export').onclick=()=>{
 try{
  checked();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([toLRC(rows,0)],{type:'text/plain'}));a.download=song.id+'.lrc';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }catch(e){warn(e)}
};
by('sync-save').onclick=async()=>{
 try{
  const data=checked();
  if(!confirm('Publish '+rows.length+' timed lines and the character list for '+song.title+' to public GitHub?'))return;
  const original=song;
  by('sync-save').disabled=true;
  const updated=await admin.saveLyrics(original,data);
  if(song===original){song=updated;dirty=false}
  admin.showToast('Lyrics committed. Your audio and artwork are unchanged.');
 }catch(e){warn(e)}finally{by('sync-save').disabled=false}
};
document.addEventListener('xotiic:adminpanel',e=>{
 const panel=e.detail.panel;
 if(['characters','upload','timing'].includes(panel))catalog();
 if(panel==='upload')refreshChoices();
 if(panel!=='timing'){player.pause();return}
 const live=admin.liveSongs().sort((a,b)=>a.title.localeCompare(b.title));
 picker.replaceChildren(...live.map(s=>new Option(s.title,s.id)));
 if(song&&live.some(t=>t.id===song.id))picker.value=song.id;
 if(!dirty){
  if(!song){const first=live.find(s=>s.lyrics);if(first)picker.value=first.id}
  selectTrack()
 }
});
player.onplay=()=>by('admin-preview-audio')?.pause();
window.addEventListener('xotiic:adminlocked',()=>{
 player.pause();player.removeAttribute('src');player.load();song=null;rows=[];history=[];dirty=false;words.value=source='';lines.replaceChildren();
});
window.XotiicRelease.ready.then(config=>{
 const target=by('app-update-target'), list=by('s-versions');
 function draw(){
  list.replaceChildren();
  for(const option of target.options){
   const button=create('button',option.textContent);
   button.type='button';
   button.setAttribute('aria-pressed',String(option.selected));
   if(option.value===config.activeVersion)button.append(create('small','CURRENT'));
   button.onclick=()=>{if(!target.disabled){target.value=option.value;target.dispatchEvent(new Event('change',{bubbles:true}))}};
   list.append(button)
  }
 }
 target.addEventListener('change',draw);draw();
});
})();
