(function(){
function $(i){return document.getElementById(i);}
function say(s){$('msg').textContent=s;}
function el(tag,text,parent){var e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e;}
function save(){Store.put('project',JSON.stringify(Ed.p),function(ok){$('saved').textContent=ok?'Projet sauvegardé':'Non sauvegardé';});}
function render(){
 var tl=$('tl'),c=Ed.p.clips[Ed.sel];tl.innerHTML='';
 if(!Ed.p.clips.length)el('span','Touchez « Vidéos » pour commencer.',tl);
 Ed.p.clips.forEach(function(k,i){var d=el('div',(i+1)+' · '+Ed.dur(k).toFixed(1)+' s',tl);d.className='clip'+(i===Ed.sel?' sel':'');d.style.width=Math.max(64,Ed.dur(k)*14)+'px';d.setAttribute('data-i',i);
  d.onclick=function(){Ed.sel=i;var s=0,j;for(j=0;j<i;j++)s+=Ed.dur(Ed.p.clips[j]);Player.pause();Player.seek(s+0.001);render();};drag(d,i);});
 var p=$('props');p.innerHTML='';
 function slider(name,o,key,min,max,step){var r=el('div','',p);r.className='prop';el('span',name,r);var s=el('input','',r);s.type='range';s.min=min;s.max=max;s.step=step;s.value=o[key];
  s.onchange=function(){o[key]=+s.value;if(o.out-o['in']<0.2){o['in']=Math.max(0,o.out-0.2);o.out=o['in']+0.2;}Ed.commit();};}
 if(c){slider('Début',c,'in',0,c.len,0.1);slider('Fin',c,'out',0,c.len,0.1);slider('Vitesse',c,'speed',0.5,2,0.25);slider('Volume',c,'vol',0,1,0.1);
  slider('Luminosité',c,'bri',50,150,5);slider('Contraste',c,'con',50,150,5);slider('Saturation',c,'sat',0,200,10);
  slider('Fondu entrée',c,'fade',0,1,1);slider('Recadrer',c,'fit',0,1,1);}
 if(Ed.p.music){slider('Musique',Ed.p,'mvol',0,1,0.1);var rm=el('button','Retirer la musique',p);rm.onclick=function(){Player.pause();Ed.p.music=null;Ed.commit();};}
 var tx=$('texts');tx.innerHTML='';
 Ed.p.texts.forEach(function(q,i){var b=el('button','Retirer « '+q.s+' » ('+q.at.toFixed(1)+' s)',tx);b.onclick=function(){Ed.p.texts.splice(i,1);Ed.commit();};});
 $('fmt').value=Ed.p.fmt;$('undo').disabled=!Ed.past.length;$('redo').disabled=!Ed.next.length;
 if(window.extraRender)extraRender(c,slider);
 ['split','dup','del','left','right','rot'].forEach(function(id){$(id).disabled=!c;});
}
/* appui long puis glisser pour réordonner */
function drag(d,i){var timer,on=false;
 d.addEventListener('touchstart',function(){timer=setTimeout(function(){on=true;d.className+=' drag';},350);});
 d.addEventListener('touchmove',function(e){if(on)e.preventDefault();else clearTimeout(timer);});
 d.addEventListener('touchcancel',function(){clearTimeout(timer);on=false;render();});
 d.addEventListener('touchend',function(e){clearTimeout(timer);if(!on)return;e.preventDefault();on=false;
  var p=e.changedTouches[0],n=document.elementFromPoint(p.clientX,p.clientY),j=n&&n.getAttribute('data-i');
  if(j!==null&&+j!==i)Ed.move(i,+j);else render();});}
Ed.onchange=function(){Player.pause();Player.size();Player.prepare();Player.seek(Player.time());save();render();};
var n=0;function newId(){return 'm'+Date.now()+'_'+(n++);}
$('inV').onchange=function(){var files=Array.prototype.slice.call(this.files);this.value='';
 (function next(){var f=files.shift();if(!f)return;var id=newId(),p=document.createElement('video'),u=URL.createObjectURL(f),done=false;
  function fail(t){say(t);URL.revokeObjectURL(u);next();}
  p.preload='metadata';p.onerror=function(){fail('Format non lisible : '+f.name);};
  p.onloadedmetadata=function(){if(done)return;done=true;var dur=p.duration;if(!isFinite(dur))return fail('Durée inconnue : '+f.name);
   Store.put(id,f,function(ok){if(!ok)say('Espace insuffisant : la vidéo sera perdue à la fermeture.');URL.revokeObjectURL(u);p.removeAttribute('src');Ed.add(id,dur);next();});};
  p.src=u;p.load();})();};
$('inA').onchange=function(){var f=this.files[0];this.value='';if(!f)return;var id=newId();Store.put(id,f,function(){Ed.p.music=id;Ed.commit();});};
$('play').onclick=function(){if(Player.playing())Player.pause();else Player.play();};
$('start').onclick=function(){Player.seek(0);};$('ff').onclick=function(){Player.seek(Player.time()+2);};
$('undo').onclick=function(){Ed.step(Ed.past,Ed.next);};$('redo').onclick=function(){Ed.step(Ed.next,Ed.past);};
$('split').onclick=function(){if(!Ed.split(Player.time()))say('Placez la lecture à l’intérieur d’un clip.');};
$('dup').onclick=function(){Ed.p.clips.splice(Ed.sel+1,0,JSON.parse(JSON.stringify(Ed.p.clips[Ed.sel])));Ed.commit();};
$('del').onclick=function(){Ed.p.clips.splice(Ed.sel,1);Ed.sel=Math.max(0,Ed.sel-1);Ed.commit();};
$('left').onclick=function(){Ed.move(Ed.sel,Ed.sel-1);};$('right').onclick=function(){Ed.move(Ed.sel,Ed.sel+1);};
$('rot').onclick=function(){var c=Ed.p.clips[Ed.sel];c.rot=(c.rot+90)%360;Ed.commit();};
$('addT').onclick=function(){var s=$('txt').value.trim();if(!s)return;Ed.p.texts.push({s:s,at:Player.time(),d:3,y:0.85});$('txt').value='';Ed.commit();};
$('fmt').onchange=function(){Ed.p.fmt=this.value;Ed.commit();};
$('exp').onclick=function(){exportVideo(say,$('bar'));};
$('reset').onclick=function(){if(this.textContent==='Nouveau'){this.textContent='Confirmer l’effacement';return;}Store.clear(function(){location.reload();});};
Store.open(function(){Store.get('project',function(j){if(j)Ed.p=JSON.parse(j);Ed.last=JSON.stringify(Ed.p);Player.size();Player.prepare();render();
 if(!Compat.canExport)say('Sur cet appareil : montage et aperçu seulement, pas d’export vidéo.');});});
})();
