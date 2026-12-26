/* Export réel uniquement : enregistrement en temps réel du canvas */
function exportVideo(say,bar){
 if(!Ed.p.clips.length){say('Importez d’abord une vidéo.');return;}
 if(!Compat.canExport){say('Export impossible sur ce navigateur (MediaRecorder ou capture du canvas absent, cas d’iOS 12). Le projet reste sauvegardé, mais aucune vidéo n’est créée.');return;}
 try{Player.pause();Player.seek(0);
  var type=Compat.mime(),data=[],rec=new MediaRecorder(Player.stream(),type?{mimeType:type,videoBitsPerSecond:1500000}:{});
  var timer=setInterval(function(){bar.value=Player.time()/Ed.total();if(!Player.playing()||document.hidden){if(bar.value<0.99)stop(false);}},300);
  var ok=false;
  function stop(done){ok=done;clearInterval(timer);Player.end(null);Player.pause();if(rec.state!=='inactive')rec.stop();}
  rec.ondataavailable=function(e){if(e.data.size)data.push(e.data);};
  rec.onstop=function(){var b=new Blob(data,{type:rec.mimeType||type});
   if(!ok||!b.size){say('Export interrompu : aucun fichier créé. Gardez la page au premier plan.');return;}
   bar.value=1;var ext=b.type.indexOf('mp4')>-1?'mp4':'webm';
   say('Vidéo créée ('+(b.size/1048576).toFixed(1)+' Mo). ');
   var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='clipcap.'+ext;a.textContent='Télécharger le '+ext.toUpperCase();document.getElementById('msg').appendChild(a);};
  Player.end(function(){stop(true);});say('Export en cours, gardez la page ouverte…');rec.start(1000);Player.play();
 }catch(e){Player.pause();say('Échec de l’export : '+e.message);}
}
