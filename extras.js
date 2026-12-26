/* Fonctions supplémentaires : filtres, transitions, textes, sons, SRT, image, sauvegarde */
var PRESETS=[['Aucun',''],['Noir et blanc','grayscale(100%)'],['Sépia','sepia(90%)'],['Vintage','sepia(40%) contrast(90%)'],['Froid','hue-rotate(15deg) saturate(80%)'],['Chaud','sepia(25%) saturate(140%)'],['Vif','saturate(170%) contrast(115%)'],['Négatif','invert(100%)'],['Flou','blur(3px)']];
var TRANS=['Coupe franche','Fondu noir','Flash blanc','Glissement','Zoom'];
var SOUNDS=[['Bip','sine',880,880,0.2],['Pop','sine',500,120,0.12],['Laser','sawtooth',1500,200,0.35],['Montée','triangle',200,1200,0.6],['Boum','sine',150,40,0.7]];
function extraRender(c,slider){
 var box=document.getElementById('more'),props=document.getElementById('props');box.innerHTML='';
 function el(tag,text,parent){var e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e;}
 function row(title,parent){if(title)el('h2',title,parent);var r=el('div','',parent);r.className='row';return r;}
 function select(parent,names,val,fn){var s=el('select','',parent);names.forEach(function(n,i){var o=el('option',n,s);o.value=i;});s.value=val;s.onchange=function(){fn(+s.value);Ed.commit();};}
 function button(parent,text,fn){var b=el('button',text,parent);b.onclick=fn;return b;}
 if(c){var r=row('',props);
  select(r,PRESETS.map(function(p){return 'Filtre : '+p[0];}),c.pre||0,function(v){c.pre=v;});
  select(r,TRANS,c.tr||0,function(v){c.tr=v;});
  button(r,'Miroir',function(){c.mir=!c.mir;Ed.commit();});
  button(r,'Appliquer le style à tous',function(){Ed.p.clips.forEach(function(k){['pre','tr','bri','con','sat'].forEach(function(n){k[n]=c[n];});});Ed.commit();});
  c.zoom=c.zoom||1;slider('Zoom',c,'zoom',1,3,0.1);}
 var total=Math.max(1,Ed.total());
 Ed.p.texts.forEach(function(q,i){var d=el('div','',box);el('h2','Réglages : '+q.s,d);
  var n=props.children.length;q.size=q.size||26;slider('Apparition',q,'at',0,total,0.1);slider('Durée',q,'d',0.5,Math.max(10,q.d),0.5);slider('Hauteur',q,'y',0.08,0.96,0.02);slider('Taille',q,'size',14,90,2);
  while(props.children.length>n)d.appendChild(props.children[n]);
  var r=row('',d),col=el('input','',r);col.type='text';col.value=q.col||'#ffffff';col.onchange=function(){q.col=col.value;Ed.commit();};
  select(r,['Sans animation','Fondu','Montée'],q.an||0,function(v){q.an=v;});});
 var st=row('Stickers',box);['😀','😂','😍','🔥','⭐','❤️','👍','🎉'].forEach(function(s){button(st,s,function(){Ed.p.texts.push({s:s,at:Player.time(),d:3,y:0.3,size:60});Ed.commit();});});
 var so=row('Effets sonores',box);Ed.p.sfx=Ed.p.sfx||[];
 SOUNDS.forEach(function(s,i){button(so,s[0],function(){Player.beep(i);Ed.p.sfx.push({n:i,at:Player.time()});Ed.commit();});});
 Ed.p.sfx.forEach(function(e,i){button(so,'Retirer '+SOUNDS[e.n][0]+' ('+e.at.toFixed(1)+' s)',function(){Ed.p.sfx.splice(i,1);Ed.commit();});});
 var o=row('Outils',box);
 button(o,Ed.p.hd?'Qualité : 720p':'Qualité : 360p',function(){Ed.p.hd=!Ed.p.hd;Ed.commit();});
 button(o,'Capturer l’image',function(){var img=document.getElementById('shot')||el('img','',document.body);img.id='shot';img.style.width='100%';img.src=document.getElementById('cv').toDataURL('image/png');img.scrollIntoView();});
 var lab=el('label','Sous-titres SRT',o),inp=el('input','',lab);inp.type='file';inp.accept='.srt';
 inp.onchange=function(){var fr=new FileReader();fr.onload=function(){
  fr.result.replace(/\r/g,'').split(/\n\n+/).forEach(function(b){var m=b.match(/(\d+):(\d+):(\d+)[,.](\d+) --> (\d+):(\d+):(\d+)[,.](\d+).*\n([\s\S]+)/);if(!m)return;
   var a=m[1]*3600+m[2]*60+ +m[3]+m[4]/1000,z=m[5]*3600+m[6]*60+ +m[7]+m[8]/1000;
   Ed.p.texts.push({s:m[9].replace(/\n/g,' ').trim(),at:a,d:z-a,y:0.88,size:22});});Ed.commit();};fr.readAsText(inp.files[0]);};
}
if(!Compat.canFilter&&Compat.canExport)document.getElementById('msg').textContent='Sur ce navigateur, les filtres et réglages de couleur s’affichent à l’aperçu mais ne seront pas dans la vidéo exportée.';
if(Ed.last){extraRender(Ed.p.clips[Ed.sel],function(){});Ed.onchange();}
