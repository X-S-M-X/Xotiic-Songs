const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html'), base='https://x-s-m-x.github.io/Xotiic-Songs/';
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function setup({output=true,native=false}={}){
  class Element extends EventTarget {
    constructor(){
      super();
      this.classList={add(){},toggle(){}};
      this.lastChild={};this.span={};this.dataset={};
    }
    fire(name){this.dispatchEvent(new Event(name))}
    replaceChildren(...items){this.items=items}
    querySelector(){return this.span}
    click(){if(!this.disabled)this.fire('click')}
  }
  const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,new Element()]));
  const document=new Element(),scripts=[],calls=[],notes=[],ticks=new Set();
  Object.assign(document,{baseURI:base,head:{append:el=>scripts.push(el)},createElement:()=>new Element(),
    getElementById:id=>nodes[id],querySelector:s=>s==='.device-link-actions'?document:nodes[s.slice(1)]});
  const first={id:'one',title:'No World Above Us',artist:'XotiicDuck',audio:'./music/no-world-above-us.mp3?v=1',
    cover:'./covers/no-world-above-us.webp?v=1',duration:378};
  const audio=Object.assign(nodes.audio,{
    src:base+first.audio.slice(2),currentTime:93,paused:false,ended:false,duration:378,volume:0.53,
    load(){this.fire('loadstart')},pause(){this.paused=true;this.fire('pause')},
    async play(){this.paused=false;this.fire('play')},sinkId:'',
    async setSinkId(id){this.sinkId=id}
  });
  if(native) audio.remote=Object.assign(new Element(),{state:'disconnected',async prompt(){this.picked=true}});
  const devices=new Element();
  if(output)devices.selectAudioOutput=async()=>({deviceId:'speaker',label:'Paired speaker'});
  const player={song:first,showToast:t=>notes.push(t),getCurrentTrack(){return this.song}};
  const session={
    getCastDevice:()=>({friendlyName:'Lounge TV'}),getVolume:()=>0.4,
    async setVolume(value){this.level=value},
    async loadMedia(req){
      calls.push(req);
      this.item={
        media:req.media, time:req.currentTime,playerState:req.autoplay?'PLAYING':'PAUSED',
        getEstimatedTime(){return this.time},
        addUpdateListener(fn){this.notify=fn},removeUpdateListener(){this.notify=null},
        play(data,ok){this.playerState='PLAYING';ok()},
        pause(data,ok){this.playerState='PAUSED';ok()},
        seek(data,ok){this.time=data.currentTime;ok()}
      };
    },
    getMediaSession(){return this.item}
  };
  const context={listeners:{},setOptions(o){this.options=o},
    getCastState(){return 'AVAILABLE'},getCurrentSession(){return this.selected},
    async requestSession(){this.selected=session},
    endCurrentSession(stop){this.stopped=stop;this.selected=null},
    addEventListener(key,fn){this.listeners[key]=fn}};
  const sdk={MediaInfo:class{constructor(id,type){this.contentId=id;this.contentType=type}},
    LoadRequest:class{constructor(media){this.media=media}},SeekRequest:class{},MusicTrackMediaMetadata:class{},
    StreamType:{BUFFERED:'BUFFERED'},DEFAULT_MEDIA_RECEIVER_APP_ID:'default'};
  const ctx={document,Option:class{constructor(label,id){this.label=label;this.value=id}},navigator:{mediaDevices:devices,userAgent:'Android'},location:new URL(base),URL,EventTarget,Event,
    setTimeout,clearTimeout,queueMicrotask, setInterval:f=>{ticks.add(f);return f},clearInterval:f=>ticks.delete(f),
    XotiicPlayer:player,isSecureContext:true,addEventListener(){}};
  ctx.window=ctx;
  vm.runInNewContext(read('device-output.js'),ctx);
  vm.runInNewContext(read('connected-devices.js'),ctx);
  function ready(){
    document.fire('xotiic:devicesopen');
    ctx.chrome={cast:{media:sdk,Image:class{constructor(url){this.url=url}},AutoJoinPolicy:{PAGE_SCOPED:'page'}}};
    ctx.cast={framework:{CastContext:{getInstance:()=>context},CastContextEventType:{SESSION_STATE_CHANGED:'session',CAST_STATE_CHANGED:'state'},
      SessionState:{SESSION_STARTED:'started',SESSION_ENDED:'ended'},CastState:{NO_DEVICES_AVAILABLE:'none'}}};
    ctx.__onGCastApiAvailable(true);
  }
  const out=ctx.XotiicOutput;
  return {ctx,out,media:out.media,document,scripts,nodes,player,audio,devices,context,session,ready,calls,notes,ticks};
}

test('Both players use one output module and the versioned listener shell includes it',()=>{
  const worker=read('sw.js');
  assert.ok(html.indexOf('device-output.js')<html.indexOf('sessions/start.js'));
  for(const file of ['device-output.js','connected-devices.js','sessions/player.js','sessions/start.js','app.js']){
    // Artwork releases can rev the listener scripts independently of device output.
    const loader=file==='sessions/player.js'?read('sessions/start.js'):html;
    const url=[...loader.matchAll(/['"](\.\/[^'"]+?\.js\?v=\d+\.\d+\.\d+)['"]/g)]
      .map(match=>match[1]).find(src=>src.startsWith('./'+file+'?v='));
    assert.ok(url,'Missing versioned script '+file);
    assert.ok(worker.includes(JSON.stringify(url)),'Offline cache missing '+url);
    new vm.Script(read(file));
  }
  assert.match(html,/script-src 'self' https:\/\/www\.gstatic\.com\/cv\/js\/sender\//);
  for(const file of ['app.js','sessions/player.js'])assert.match(read(file),/XotiicOutput\?\.media/);
  assert.doesNotMatch(read('device-output.js')+read('connected-devices.js'),/getUserMedia|requestDevice\(|localStorage/);
});
test('No SDK until opening Devices. Blocked SDK leaves local playback and native picker usable',async()=>{
  const p=setup({native:true});
  assert.equal(p.scripts.length,0);
  p.document.fire('xotiic:devicesopen');
  p.document.fire('xotiic:devicesopen');
  assert.equal(p.scripts.length,1);
  assert.equal(p.scripts[0].src,'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1');
  p.scripts[0].onerror();
  assert.equal(p.nodes['cast-action'].disabled,true);
  p.nodes['device-picker-button'].click();assert.ok(p.audio.remote.picked);
  p.media.pause();assert.equal(p.audio.paused,true);
  await p.media.play();assert.equal(p.audio.paused,false);
});
test('Cast handoff preserves playhead, fully qualified artwork, receiver controls and local volume',async()=>{
  const p=setup();p.ready();
  assert.equal(p.context.options.receiverApplicationId,'default');
  p.nodes['cast-action'].click();await settle();
  assert.equal(p.audio.paused,true);assert.equal(p.media.paused,false);
  const req=p.calls[0],meta=req.media.metadata;
  assert.equal(req.autoplay,true);assert.equal(req.currentTime,93);
  assert.equal(req.media.contentType,'audio/mpeg');
  assert.equal(req.media.contentId,base+'music/no-world-above-us.mp3?v=1');
  assert.equal(meta.images[0].url,base+'covers/no-world-above-us.webp?v=1');
  assert.equal(meta.title,p.player.song.title);assert.equal(meta.artist,'XotiicDuck');
  assert.match(p.nodes['cast-title'].textContent,/Lounge TV/);
  assert.ok(p.nodes['output-choose'].disabled);
  p.media.pause();assert.equal(p.media.paused,true);
  p.media.currentTime=151;assert.equal(p.session.item.time,151);
  await p.media.play();assert.equal(p.audio.paused,true);
  p.media.volume=0.23;assert.equal(p.session.level,0.23);
  p.session.item.time=178;p.ticks.forEach(fn=>fn());assert.equal(p.media.currentTime,178);
  p.nodes['cast-action'].click();await settle();
  assert.equal(p.context.stopped,true);assert.equal(p.audio.currentTime,178);
  assert.equal(p.audio.paused,false);assert.equal(p.audio.volume,0.53);
  assert.equal(p.ticks.size,0);assert.equal(p.nodes['output-choose'].disabled,false);
});
test('Picker cancellation or TV media failure leaves playback on the original device',async()=>{
  const p=setup();p.ready();
  p.context.requestSession=async()=>{throw 'cancel'};
  await p.out.connect();assert.equal(p.audio.paused,false);assert.equal(p.calls.length,0);
  p.context.requestSession=async()=>{p.context.selected=p.session};
  p.session.loadMedia=async()=>{throw Error('unreachable')};
  await p.out.connect();assert.equal(p.audio.paused,false);assert.equal(p.context.stopped,true);
  assert.equal(p.out.state().active,false);
});
test('Paused handoff stays paused. External disconnect never unexpectedly plays on phone',async()=>{
  const p=setup();p.audio.pause();p.ready();
  await p.out.connect();assert.equal(p.calls[0].autoplay,false);
  await p.media.play();p.session.item.time=189;
  p.context.listeners.session({sessionState:'ended',session:p.session});
  assert.equal(p.audio.currentTime,189);assert.equal(p.audio.paused,true);assert.equal(p.ticks.size,0);
});
test('Existing queue gets one ended event and sends next track with new metadata',async()=>{
  const p=setup();p.ready();await p.out.connect();
  let ended=0;
  p.media.addEventListener('ended',()=>{
    ended++;
    p.player.song={...p.player.song,title:'Second',audio:'./music/second.mp3',cover:'./covers/two.png'};
    p.media.src=p.player.song.audio;p.media.load();p.media.play();
  });
  Object.assign(p.session.item,{playerState:'IDLE',idleReason:'FINISHED'}).notify(false);
  await settle();
  assert.equal(ended,1);assert.equal(p.calls.length,2);assert.equal(p.calls[1].media.metadata.title,'Second');
  assert.equal(p.calls[1].currentTime,0);assert.equal(p.ticks.size,1);
  p.out.disconnect();assert.equal(p.audio.src,base+'music/second.mp3');
});
test('Native remote playback and Chromecast cannot overlap',async()=>{
  const p=setup({native:true});p.ready();p.audio.remote.state='connected';p.audio.remote.fire('connect');
  assert.equal(p.nodes['cast-action'].disabled,true);await p.out.connect();
  assert.equal(p.calls.length,0);assert.equal(p.nodes['output-choose'].disabled,true);
});
test('Bluetooth/system selection, unavailable sink and reset do not leak audio to another output',async()=>{
  const p=setup();
  p.nodes['output-choose'].click();await settle();
  assert.equal(p.audio.sinkId,'speaker');assert.match(p.nodes['output-copy'].textContent,/Paired speaker/);
  p.devices.enumerateDevices=async()=>[];
  p.devices.fire('devicechange');await settle();
  assert.equal(p.audio.paused,true);assert.match(p.nodes['output-copy'].textContent,/unavailable/);
  p.nodes['output-reset'].click();await settle();assert.equal(p.audio.sinkId,'');
  p.devices.selectAudioOutput=async()=>{throw {name:'NotAllowedError'}};
  p.nodes['output-choose'].click();await settle();
  assert.equal(p.audio.sinkId,'');assert.match(p.nodes['output-copy'].textContent,/unchanged/);
});
test('Android browser without a speaker chooser explains system Media output',()=>{
  const p=setup({output:false});
  assert.equal(p.nodes['output-choose'].hidden,true);
  assert.match(p.nodes['output-copy'].textContent,/Media output/);
  assert.equal(p.nodes['output-card'].hidden,false);
});
test('Browsers with setSinkId only list previously exposed, labelled outputs',async()=>{
  const p=setup({output:false});
  p.devices.enumerateDevices=async()=>[
    {kind:'audioinput',label:'Mic',deviceId:'input'},
    {kind:'audiooutput',label:'',deviceId:'private'},
    {kind:'audiooutput',label:'Buds',deviceId:'buds'}
  ];
  p.ready();await settle();
  const list=p.nodes['output-list'];
  assert.equal(list.hidden,false);assert.equal(list.items.length,2);
  list.value='buds';list.fire('change');await settle();
  assert.equal(p.audio.sinkId,'buds');assert.match(p.nodes['output-copy'].textContent,/Buds/);
});
test('Late response from a previous Cast load cannot replace a newer song',async()=>{
  const p=setup();p.ready();let release;
  const load=p.session.loadMedia.bind(p.session);
  p.session.loadMedia=req=>new Promise(resolve=>{release=resolve});
  const connecting=p.out.connect();await settle();
  p.session.loadMedia=load;
  p.player.song={...p.player.song,audio:'./music/b.mp3',title:'Changed'};
  p.media.src=p.player.song.audio;p.media.load();
  await p.media.play();release();await connecting;
  assert.equal(p.calls[0].media.metadata.title,'Changed');
  assert.equal(p.ticks.size,1);assert.equal(p.media.src,base+'music/b.mp3');
  p.out.disconnect();
});
test('Cast can start after the picker promise resolves, with no autoplay if paused',async()=>{
  const p=setup();p.ready();p.audio.pause();
  p.context.requestSession=async()=>{};
  const connect=p.out.connect();await settle();
  p.context.selected=p.session;p.context.listeners.session({sessionState:'started',session:p.session});
  await connect;assert.equal(p.calls[0].autoplay,false);
  p.out.disconnect();assert.equal(p.audio.paused,true);
});
test('Every released song can supply a direct Cast audio URL and matching cover',async()=>{
  const p=setup();p.ready();
  const source=read('sessions/player.js');
  const env={window:{}};
  vm.runInNewContext(read('catalog.js'),env);
  const build=vm.runInNewContext(source.slice(source.indexOf('const rawCatalog'),source.indexOf('let tracks ='))+'buildPublicTracks',env);
  const published=build(Date.now());
  assert.ok(published.length>0);
  p.player.song=published[0];await p.out.connect();
  for(const song of published){
    p.player.song=song;p.media.src=song.audio;p.media.load();await p.media.play();
    const {media}=p.calls.at(-1);
    assert.equal(media.contentId,new URL(song.audio,base).href);
    assert.ok(media.contentId.startsWith(base+'music/'));
    assert.ok(media.metadata.images[0].url.startsWith(base+'covers/'));
    assert.equal(media.metadata.title,song.title);
    assert.equal(p.ticks.size,1);
  }
  p.out.disconnect();
});
