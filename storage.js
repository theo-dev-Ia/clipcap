/* IndexedDB : médias et projet. Sans IndexedDB, tout reste en mémoire. */
var Store=(function(){
var db=null,mem={};
function open(cb){
 try{var r=indexedDB.open('clipcap',1);
 r.onupgradeneeded=function(){r.result.createObjectStore('kv');};
 r.onsuccess=function(){db=r.result;cb();};r.onerror=function(){cb();};
 }catch(e){cb();}
}
function put(k,v,cb){mem[k]=v;if(!db){cb(false);return;}
 try{var t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);
 t.oncomplete=function(){cb(true);};t.onerror=t.onabort=function(){cb(false);};}catch(e){cb(false);}}
function get(k,cb){if(!db){cb(mem[k]);return;}
 var q=db.transaction('kv').objectStore('kv').get(k);
 q.onsuccess=function(){cb(q.result||mem[k]);};q.onerror=function(){cb(mem[k]);};}
function clear(cb){mem={};if(!db){cb();return;}var t=db.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=cb;}
return {open:open,put:put,get:get,clear:clear};
})();
