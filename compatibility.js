var Compat=(function(){
var AC=window.AudioContext||window.webkitAudioContext;
var c=document.createElement('canvas');
return {AC:AC,
canExport:!!(window.MediaRecorder&&c.captureStream&&AC),
canFilter:'filter' in c.getContext('2d'),
mime:function(){var l=['video/mp4','video/webm;codecs=vp8,opus','video/webm'],i;
for(i=0;i<l.length;i++){if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(l[i]))return l[i];}return '';}};
})();
