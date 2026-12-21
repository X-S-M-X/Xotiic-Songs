// Shared by Music and Studio. All artwork comes from this fixed palette and path library.
(() => {
'use strict';
const palette={
 pulse:['Pulse','#c2ff39','#9071ff','#080b09','#edff9b','#8bfa00'],
 eclipse:['Eclipse','#c097ff','#ffc465','#100a17','#f6b5ff','#8e39ff'],
 tempest:['Tempest','#59e8ff','#477dff','#05101b','#ffffff','#00cfff'],
 holo:['Holo','#80ffec','#ff7bdb','#0c0e1d','#fff1fd','#8871ff'],
 hollow:['Hollow','#ff776d','#ed163a','#130a0d','#ffffff','#c9c7d1'],
 fire:['Fire','#ff9956','#ff3925','#190d0a','#fff58c','#ff421d'],
 sky:['Sky','#87f6dc','#72a3ff','#071521','#ffffff','#59e8da'],
 iron:['Iron','#c4d1e3','#dd774b','#101219','#ffffff','#778ba6'],
 lightning:['Lightning','#ffe665','#c46aff','#15101e','#fffcdc','#ffbe08'],
 ice:['Ice','#b5ecff','#438aff','#071226','#ffffff','#64a5ff'],
 shadow:['Shadow','#ca96ff','#8c48ff','#0d0919','#f4dcff','#834bff']
};
const slayers=Object.keys(palette).slice(5);
const extra=Object.fromEntries(Object.entries(palette).slice(3).map(([k,[n,p,s]])=>[k,[n,p,s,'anime','custom']]));
const match=s=>s.accent==='custom' && Object.keys(extra).find(k=>extra[k][1]===s.primary&&extra[k][2]===s.secondary)||null;
const safe=k=>Object.hasOwn(palette,k)?k:'pulse';
const path=(d,c,attr='')=>'<path fill="'+c+'" fill-rule="evenodd" d="'+d+'" '+attr+'/>';
let seq=0;
function ramp(id,colors,x='0%',y='100%'){
 return '<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
}
const letters={
 XM:'M75 69 91 26H108L112 46 131 26H149L133 69H116L124 49 104 68 100 49 92 69Z',
 XS:'M76 69 82 56H119L121 53H91L85 46 91 33 102 26H150L144 39H107L105 42H135L141 49 135 62 124 69Z',
 XD:'M75 69 91 26H140L148 35 139 59 125 69ZM98 56H119L124 52 128 41 126 39H104Z'
};
function mark(family,key){
 key=safe(key);
 const [,a,b,,hi,lo]=palette[key],id='xmInk'+(++seq),ink='url(#'+id+')';
 const holo=key==='holo', wing=key==='tempest', mask=key==='hollow';
 const colors=holo?['#fff7ff','#fe8ce5','#95aaff','#71ffeb','#fff1bb']:[hi,a,lo];
 const adds={
  pulse:'M45 73H75L52 76Z',
  eclipse:'M65 15A48 48 0 0 1 124 88C153 56 132 -2 65 15Z',
  tempest:'M78 23 157 3 128 21ZM112 23 147 17 138 23ZM40 77 129 72 100 80Z',
  holo:'M119 2 122 11 132 14 122 17 119 25 116 17 106 14 116 11ZM136 14 138 18 143 19 138 21 136 25 134 21 130 19 134 18ZM30 75 110 72 79 78Z',
  hollow:'M42 29Q24 26 25 2L62 31ZM111 27 151 3Q147 23 132 28ZM47 71H55L50 80ZM59 71H66L61 84ZM70 71H77L71 81Z',
  fire:'M83 27C113 14 94 9 123 2Q110 13 119 16L138 7 129 18 156 12 136 29ZM28 78Q48 61 77 74Q46 71 41 84L43 76Z',
  sky:'M89 25Q125 21 150 3Q142 21 114 22Q147 21 156 13Q151 24 141 24ZM24 80Q44 66 88 74Q47 71 24 84Z',
  iron:'M92 23 108 14H150L142 23H132L137 18H132L127 23H116L121 18H116L111 23ZM40 77 48 72H128L122 77Z',
  lightning:'M71 27 119 4 108 17 159 6 119 25H101L105 21ZM48 75 107 71 99 77 132 73 78 89 87 79Z',
  ice:'M85 26 115 5 110 24 133 1 127 24 151 12 137 29ZM53 72H99L72 85 77 75 56 82Z',
  shadow:'M79 23Q135 22 150 3L139 19 154 14 143 24ZM31 82Q51 67 133 73C86 75 81 93 47 82Q68 83 76 77Z'
 };
 let svg='<svg xmlns="http://www.w3.org/2000/svg" class="ec-logo" viewBox="0 0 160 92" aria-hidden="true"><defs>'+ramp(id,mask?[hi,lo,'#fff']:colors,holo?'95%':'10%')+'</defs>';
 svg+=path(adds[key],key==='eclipse'?'#ffd36c':mask?'#ff3343':wing?'#5cffff':ink);
 svg+=path('M20 26H47L56 37 70 26H90L63 49 76 69H53L45 59 4 85 39 48Z',wing?'#eefbff':ink);
 svg+=path(letters[family]||letters.XM,wing?'#68f6ff':ink);
 svg+=path('M16 75 51 45 43 46 105 16 58 48 64 45Z','#050810');
 svg+=path('M4 85 54 43 42 45 112 14 54 53 61 45Z',mask?'#ff2345':key==='eclipse'?'#ffdf84':wing?'#68ffff':ink);
 if(mask)svg+=path('M88 69 127 24 99 69ZM105 69 134 32 114 69Z','#ea2335');
 return svg+'</svg>';
}
// The same motif is used on the banner, playback surface, and style previews.
function crest(key){
 key=safe(key);
 const [,a,b,,hi,lo]=palette[key],id='crest'+(++seq),fill='url(#'+id+')';
 const trim={
 fire:'M29 168C-7 98 90 95 57 30Q100 52 91 88Q100 45 163 3Q126 55 158 78Q185 68 183 38Q249 119 186 185L118 133Z',
 sky:'M112 164Q32 144 0 38Q44 83 104 74L178 84Q220 63 238 23Q235 99 170 130Q222 112 232 87Q212 149 112 164M1 95Q28 129 57 134L90 171Q22 150 1 95',
 iron:'M19 85 142 6 224 61 204 182 95 227 13 157ZM28 90 142 20 212 67 192 173 95 213 24 150Z M8 92 44 100 70 177 12 147ZM192 45 226 3 213 70Z',
 lightning:'M5 143 104 16 96 59 153 2 131 75 234 12 158 130 185 124 87 234 106 175 9 212 60 128Z',
 ice:'M58 185 3 85 53 109 30 15 92 84 124 1 153 82 223 12 196 107 238 67 194 174 122 232Z',
 shadow:'M41 187Q-1 137 60 69L45 72Q92 21 144 8L98 53Q222 34 235 4Q214 50 180 70Q240 67 239 103L209 92Q223 175 111 233Q134 188 41 187Z'
 };
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs>'+ramp(id,[hi,a,lo],'40%')+'</defs>';
 svg+='<circle cx="120" cy="120" r="97" stroke="'+a+'" stroke-opacity=".48" stroke-width="1.5" fill="none" stroke-dasharray="110 8 4 8 14 8"/>';
 if(slayers.includes(key)){
  svg+=path(trim[key],b,'opacity=".88"');
  svg+=path('M55 206Q82 140 156 141L111 118 77 143 63 140 30 99 54 99 85 76 82 63 121 61 200 21 164 74 214 58 188 105 208 98 188 154 197 148Q177 195 94 216L123 187Z','#0d0c18');
  svg+=path('M68 191Q92 139 161 150Q152 120 114 110L77 134 59 120 74 123 83 113 70 114 63 108 47 106 91 83 90 71 120 70 180 41 139 84 195 70 168 110 196 108 167 150 184 147Q165 182 117 200L146 172ZM91 94 133 81 116 99 100 101Z',fill);
  svg+=path('M98 95 121 88 111 96ZM74 140 108 123 126 131 106 132 94 142Z',hi);
  svg+=path('M145 92 173 85 137 109 158 108 162 131 183 117 164 121 158 100Z','#141020');
 }else if(key==='hollow'){
  svg+=path('M120 31 184 52 229 5 207 93 186 121 176 174 139 211 120 221 101 211 64 174 54 121 33 93 11 5 56 52Z',fill);
  svg+=path('M122 32 164 45 140 90 175 69 145 104 120 111 138 62ZM126 142 179 122 159 163 149 149 138 168ZM46 84 78 117 88 156 70 142Z',b);
  svg+=path('M51 83 112 114 108 127 79 122ZM189 83 128 114 132 127 161 122ZM120 128 111 153H129ZM74 156 120 180 166 156 148 186 120 198 92 186Z','#09070c');
  svg+=path('M78 106 102 114 87 115ZM162 106 138 114 153 115Z','#ffca33');
  for(let x=95;x<151;x+=10)svg+=path('M'+x+' '+(171-Math.abs(x-120)*.5)+'l7 3 -3 15Z',hi);
 }else if(key==='holo'){
  svg+=path('M120 10 222 73 183 193 120 230 57 193 18 73ZM120 28 38 81 70 180 120 211 170 180 202 81Z',fill);
  svg+=path('M120 29 173 104 120 209 67 104Z',b);
  svg+=path('M120 29 67 104 120 83 173 104 120 209 120 113 67 104Z',fill);
 }else svg+=mark('XS',key).replace('viewBox="0 0 160 92"','x="10" y="55" width="220" height="130" viewBox="0 0 160 92"');
 return svg+'</svg>';
}
const url=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
function paint(root,key){
 key=safe(key);
 const [,a,b,bg]=palette[key];
 root.dataset.edition=extra[key]?key:'base';
 root.dataset.clan=slayers.includes(key)?'dragon':key;
 for(const [name,v] of Object.entries({'--xm-a':a,'--xm-b':b,'--xm-bg':bg,'--xm-crest':url(crest(key))}))root.style.setProperty(name,v);
}
function studio(){
 const select=document.getElementById('xs-look');
 if(!select)return;
 const root=document.documentElement,shared=!!window.XotiicAdminAppearance;
 for(const [k,[name]] of Object.entries(palette)){
  const option=new Option((slayers.includes(k)?'Dragon Slayer · ':'')+name,k);
  select.add(option);
 }
 let pref;
 try{pref=localStorage.getItem('xotiic.studio.style')}catch{}
 select.value=shared&&!Object.hasOwn(palette,pref)?'auto':safe(pref);
 function draw(){
  const auto=select.value==='auto',key=auto?safe(root.dataset.look):safe(select.value);
  const logo=auto?safe(root.dataset.playerLogo):key;
  const [,a,b]=palette[key];
  root.dataset.xs=auto?'auto':'fixed';
  paint(root,key);
  root.style.setProperty('--studio-mark',url(mark('XS',logo)));
  root.style.setProperty('--xs-rgb',a.slice(1).match(/../g).map(v=>parseInt(v,16)).join(','));
  document.querySelectorAll('[data-xs-icon]').forEach(el=>el.innerHTML=mark('XS',logo));
  select.title='Studio design · '+palette[key][0];
 }
 select.onchange=()=>{try{localStorage.setItem('xotiic.studio.style',select.value)}catch{}draw()};
 document.addEventListener('xotiic:release-ready',draw);
 window.addEventListener('pageshow',draw);
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['data-look','data-player-logo']});
 draw();
}
const api={palette,slayers,extra,match,mark,crest,url,paint};
if(typeof window!=='undefined'){window.XMIdentity=api;document.addEventListener('DOMContentLoaded',studio)}
else if(typeof module!=='undefined')module.exports=api;
})();
