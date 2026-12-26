/* Aperçu : une seule vidéo chargée à la fois, dessinée sur un canvas */
var Player=(function(){
var v=document.getElementById('vid'),m=document.getElementById('mus'),cv=document.getElementById('cv'),x=cv.getContext('2d');
var urls={},cur=null,t=0,playing=false,ac=null,gv,gm,dest=null,onEnd=null;
var raf=window.requestAnimationFrame||window.webkitRequestAnimationFrame;
function url(id,cb){if(urls[id])return cb(urls[id]);Store.get(id,function(f){if(f){urls[id]=URL.createObjectURL(f);cb(urls[id]);}});}
/* Fichiers préchargés en URL pour que play() reste dans le geste tactile */
function prepare(){Ed.p.clips.forEach(function(c){url(c.media,function(){if(!cur)seek(t);});});
 if(Ed.p.music)url(Ed.p.music,function(u){if(m.getAttribute('src')!==u)m.src=u;});else m.removeAttribute('src');}
function audio(){if(!Compat.AC)return;if(!ac){ac=new Compat.AC();gv=ac.createGain();gm=ac.createGain();
 ac.createMediaElementSource(v).connect(gv);ac.createMediaElementSource(m).connect(gm);gv.connect(ac.destination);gm.connect(ac.destination);}
 if(ac.state==='suspended')ac.resume();}
function load(c){var u=urls[c.media];if(!u)return;var want=c['in']+(t-Ed.at(t).start)*c.speed;
 function go(){v.currentTime=want;v.playbackRate=c.speed;}
 if(v.getAttribute('src')!==u){v.src=u;v.onloadedmetadata=go;v.load();}else go();
 cur=c;if(playing)v.play();}
function seek(s){t=Math.max(0,Math.min(s,Ed.total()));var h=Ed.at(t);
 if(!h){cur=null;v.pause();v.removeAttribute('src');return;}load(h.c);
 if(m.getAttribute('src')&&m.readyState)m.currentTime=Math.min(t,m.duration||0);}
function play(){if(!Ed.p.clips.length)return;audio();if(t>=Ed.total()-0.05)t=0;playing=true;seek(t);
 if(m.getAttribute('src'))m.play();}
function pause(){playing=false;v.pause();m.pause();}
function draw(){var c=cur,W=cv.width,H=cv.height;x.fillStyle='#000';x.fillRect(0,0,W,H);
 if(c&&v.readyState>1){var r=c.rot%180,w=r?v.videoHeight:v.videoWidth,h=r?v.videoWidth:v.videoHeight;
  var k=(c.fit?Math.max:Math.min)(W/w,H/h),local=(v.currentTime-c['in'])/c.speed;
  var f='brightness('+c.bri+'%) contrast('+c.con+'%) saturate('+c.sat+'%)';
  if(Compat.canFilter)x.filter=f;else cv.style.webkitFilter=f;
  x.save();x.globalAlpha=c.fade?Math.max(0,Math.min(1,local/0.5)):1;x.translate(W/2,H/2);x.rotate(c.rot*Math.PI/180);
  x.drawImage(v,-v.videoWidth*k/2,-v.videoHeight*k/2,v.videoWidth*k,v.videoHeight*k);x.restore();
  if(Compat.canFilter)x.filter='none';}
 x.font='bold 26px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=4;
 Ed.p.texts.forEach(function(q){if(t>=q.at&&t<q.at+q.d){x.strokeText(q.s,W/2,H*q.y,W-20);x.fillText(q.s,W/2,H*q.y,W-20);}});}
function tick(){
 if(playing&&cur&&!v.seeking&&v.readyState>1){var h=Ed.at(t);
  t=h.start+Math.max(0,v.currentTime-cur['in'])/cur.speed;
  if(v.currentTime>=cur.out-0.04||v.ended){t=h.start+Ed.dur(cur);
   if(h.i>=Ed.p.clips.length-1){pause();t=Ed.total();if(onEnd){var f=onEnd;onEnd=null;f();}}
   else{t+=0.001;load(Ed.p.clips[h.i+1]);}}}
 if(cur){var fade=Math.max(0,Math.min(1,(Ed.total()-t)/2));
  if(gv){gv.gain.value=cur.vol;gm.gain.value=Ed.p.mvol*fade;}}
 draw();document.getElementById('time').textContent=t.toFixed(1)+' / '+Ed.total().toFixed(1)+' s';
 document.getElementById('play').textContent=playing?'Pause':'Lecture';raf(tick);}
function size(){var s={'9:16':[360,640],'16:9':[640,360],'1:1':[480,480]}[Ed.p.fmt];if(cv.width!==s[0]||cv.height!==s[1]){cv.width=s[0];cv.height=s[1];}}
/* flux audio + image pour l'export */
function stream(){audio();if(!dest){dest=ac.createMediaStreamDestination();gv.connect(dest);gm.connect(dest);}
 var s=cv.captureStream(25);dest.stream.getAudioTracks().forEach(function(a){s.addTrack(a);});return s;}
raf(tick);
return {play:play,pause:pause,seek:seek,prepare:prepare,size:size,stream:stream,time:function(){return t;},playing:function(){return playing;},end:function(f){onEnd=f;}};
})();
