/* État du montage, historique et opérations */
var Ed={p:{clips:[],texts:[],music:null,fmt:'9:16',mvol:0.6},sel:0,past:[],next:[],last:'',onchange:function(){}};
Ed.dur=function(c){return (c.out-c.in)/c.speed;};
Ed.total=function(){return Ed.p.clips.reduce(function(s,c){return s+Ed.dur(c);},0);};
Ed.at=function(t){var i,s=0,l=Ed.p.clips;for(i=0;i<l.length;i++){var d=Ed.dur(l[i]);if(t<s+d||i===l.length-1)return {i:i,c:l[i],start:s};s+=d;}return null;};
Ed.commit=function(){var j=JSON.stringify(Ed.p);if(j===Ed.last)return;
 if(Ed.last)Ed.past.push(Ed.last);if(Ed.past.length>30)Ed.past.shift();Ed.next=[];Ed.last=j;Ed.onchange();};
Ed.step=function(from,to){if(!from.length)return;to.push(Ed.last);Ed.last=from.pop();Ed.p=JSON.parse(Ed.last);
 Ed.sel=Math.max(0,Math.min(Ed.sel,Ed.p.clips.length-1));Ed.onchange();};
Ed.add=function(media,d){Ed.p.clips.push({media:media,len:d,'in':0,out:d,speed:1,vol:1,rot:0,fit:0,fade:0,bri:100,con:100,sat:100});Ed.commit();};
Ed.split=function(t){var h=Ed.at(t);if(!h)return false;var cut=h.c['in']+(t-h.start)*h.c.speed;
 if(cut-h.c['in']<0.2||h.c.out-cut<0.2)return false;
 var b=JSON.parse(JSON.stringify(h.c));b['in']=cut;h.c.out=cut;Ed.p.clips.splice(h.i+1,0,b);Ed.commit();return true;};
Ed.move=function(a,b){var l=Ed.p.clips;if(b<0||b>=l.length||!l[a])return;l.splice(b,0,l.splice(a,1)[0]);Ed.sel=b;Ed.commit();};
