/* Private snapshots have their own key and never enter the GitHub publisher. */
(() => {
  'use strict';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const random = () => crypto.getRandomValues(new Uint8Array(12));
  async function derive(password, user, salt) {
    const base = await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode(JSON.stringify(['xotiic-device-v1',user,salt])),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function seal(key, id, data) {
    const iv = random();
    const bytes = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(id)},key,data);
    return {iv,bytes};
  }
  const open = (key,id,record) => crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:enc.encode(id)},key,record.bytes);
  if (typeof module !== 'undefined') module.exports = {derive,seal,open};
  function connect() {
    return new Promise((resolve,reject) => {
      const req = indexedDB.open('xd-studio-device-v1',1);
      req.onupgradeneeded = () => { for(const name of ['index','media']) req.result.createObjectStore(name); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  const run = (db,mode,fn) => new Promise((resolve,reject) => {
    const tx = db.transaction(['index','media'],mode);
    tx.onabort = () => reject(tx.error || Error('Draft transaction cancelled'));
    let req;
    try { req = fn(tx.objectStore('index'),tx.objectStore('media')); }
    catch(error) { tx.abort(); reject(error); return; }
    tx.oncomplete = () => resolve(req?.result);
  });
  globalThis.openDeviceDrafts = async (user,password) => {
    const db = await connect();
    const salt = await new Promise((resolve,reject) => {
      const tx=db.transaction('index','readwrite'), index=tx.objectStore('index'), req=index.get('salt');
      let value;
      req.onsuccess=()=>{ value=req.result || crypto.randomUUID(); if (!req.result) index.put(value,'salt'); };
      tx.oncomplete=()=>resolve(value);
      tx.onabort=()=>reject(tx.error);
    });
    const key=await derive(password,user,salt);
    const read = (id,record) => open(key,id,record).then(bytes=>JSON.parse(dec.decode(bytes)));
    return {
      close:()=>db.close(),
      async list() {
        const rows = await run(db,'readonly',index=>index.getAll());
        const metadata = await Promise.all(rows.filter(r=>r.id).map(r=>read(r.id,r).catch(()=>null)));
        return metadata.filter(Boolean).sort((a,b)=>b.updated-a.updated);
      },
      async save(values,files) {
        const id=crypto.randomUUID(), info={id,updated:Date.now(),values,files:{}}, media={};
        for(const [name,file] of Object.entries(files)) if(file){
          info.files[name]={name:file.name,type:file.type};
          media[name]=await seal(key,id+name,await file.arrayBuffer());
        }
        const header=await seal(key,id,enc.encode(JSON.stringify(info)));
        await run(db,'readwrite',(index,data)=>{index.put({id,...header},id);data.put(media,id);});
      },
      async files(info, only) {
        const media=await run(db,'readonly',(_,data)=>data.get(info.id));
        if(!media) throw Error("This draft is no longer on this device.");
        const files={};
        for(const [name,spec] of Object.entries(info.files)) {
          if (only && only !== name) continue;
          files[name]=new File([await open(key,info.id+name,media[name])],spec.name,{type:spec.type});
        }
        return files;
      },
      remove:id=>run(db,'readwrite',(index,data)=>{index.delete(id);data.delete(id);})
    };
  };
})();
