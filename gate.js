(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function safe(fn){try{fn();}catch(error){console.error('Message effect failed:',error);}}
/* personalisation: ?to=Contoso */
var to=null;try{to=new URLSearchParams(location.search).get('to');}catch(e){}
if(to){to=to.slice(0,40);$('giftTitle').innerHTML='';$('giftTitle').appendChild(document.createTextNode('A thank-you for '));var em=document.createElement('em');em.textContent=to;$('giftTitle').appendChild(em);}

/* canvases */
var sky=$('sky'),sx=sky.getContext('2d'),fc=$('fx'),fx=fc.getContext('2d'),W=0,H=0,DPR=Math.min(2,window.devicePixelRatio||1);
function size(){W=window.innerWidth;H=window.innerHeight;[sky,fc].forEach(function(c){c.width=W*DPR;c.height=H*DPR;c.getContext('2d').setTransform(DPR,0,0,DPR,0,0);});}
size();window.addEventListener('resize',size);

/* stars + rising lights (season of light) */
var stars=[],motes=[],NS=reduce?60:160,NM=reduce?18:60;
for(var i=0;i<NS;i++)stars.push({x:Math.random(),y:Math.random()*0.8,r:Math.random()*1.1+0.2,p:Math.random()*6.28,s:Math.random()*0.02+0.005});
function mote(init){return {x:Math.random()*W,y:init?Math.random()*H:H+20,r:Math.random()*2.6+0.8,vy:-(Math.random()*0.35+0.12),a:Math.random()*6.28,w:Math.random()*0.6+0.2,h:Math.random()<0.75?44:200};}
for(var j=0;j<NM;j++)motes.push(mote(true));
var boost=0;
function drawSky(){sx.clearRect(0,0,W,H);
  for(var i=0;i<stars.length;i++){var s=stars[i];s.p+=s.s;var o=0.35+0.45*Math.sin(s.p);sx.fillStyle='rgba(255,255,255,'+Math.max(0.05,o)+')';sx.beginPath();sx.arc(s.x*W,s.y*H,s.r,0,6.283);sx.fill();}
  sx.globalCompositeOperation='lighter';
  for(var k=0;k<motes.length;k++){var m=motes[k];m.a+=0.01;m.y+=m.vy*(1+boost*4);m.x+=Math.sin(m.a)*m.w*0.4;if(m.y<-30)motes[k]=mote(false);
    var g=sx.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r*6);var c=m.h===44?'255,214,140':'180,190,255';
    g.addColorStop(0,'rgba('+c+',0.85)');g.addColorStop(0.25,'rgba('+c+',0.25)');g.addColorStop(1,'rgba('+c+',0)');
    sx.fillStyle=g;sx.beginPath();sx.arc(m.x,m.y,m.r*6,0,6.283);sx.fill();}
  sx.globalCompositeOperation='source-over';boost*=0.985;requestAnimationFrame(drawSky);}
drawSky();

/* golden particle effects */
var parts=[];
function sparkle(x,y,n,spd){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=Math.random()*(spd||4)+0.8;
  parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:1,d:Math.random()*0.012+0.008,r:Math.random()*2+0.6,c:Math.random()<0.3?'#ffffff':(Math.random()<0.5?'#ffe3a3':'#e9c97f')});}}
function ribbonRain(n){for(var i=0;i<n;i++)parts.push({x:Math.random()*W,y:-20-Math.random()*H*0.4,vx:(Math.random()-.5)*1.2,vy:Math.random()*2+1.5,life:1,d:0.003,r:0,w:Math.random()*10+6,h:Math.random()*3+2,rot:Math.random()*6,vr:(Math.random()-.5)*0.2,c:['#e9c97f','#fff3d6','#c99a45','#b9c2ff'][i%4],t:1});}
function fxLoop(){fx.clearRect(0,0,W,H);
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.life-=p.d;if(p.life<=0||p.y>H+40){parts.splice(i,1);continue;}
    if(p.t){p.vx+=Math.sin(p.rot)*0.02;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;fx.save();fx.globalAlpha=Math.min(1,p.life*1.5);fx.translate(p.x,p.y);fx.rotate(p.rot);fx.fillStyle=p.c;fx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.rot*1.7)));fx.restore();}
    else{p.vx*=0.97;p.vy=p.vy*0.97-0.015;p.x+=p.vx;p.y+=p.vy;fx.globalCompositeOperation='lighter';fx.globalAlpha=Math.max(0,p.life);fx.fillStyle=p.c;fx.beginPath();fx.arc(p.x,p.y,p.r,0,6.283);fx.fill();fx.globalCompositeOperation='source-over';}}
  fx.globalAlpha=1;requestAnimationFrame(fxLoop);}
fxLoop();
function centerOf(el){var b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2];}

/* gentle sounds (no music) */
var AC=window.AudioContext||window.webkitAudioContext,ctx=null,master=null,muted=false;
function audio(){if(!AC)return false;if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=muted?0:0.6;master.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume();return true;}
function bell(f,t,d,v){var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.76;
  var g2=ctx.createGain();g2.gain.value=0.18;o2.connect(g2).connect(g);o.connect(g);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||0.2,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  g.connect(master);o.start(t);o2.start(t);o.stop(t+d+0.1);o2.stop(t+d+0.1);}
function chime(notes,gap,dur){if(!audio())return;var t=ctx.currentTime+0.03;notes.forEach(function(f,i){bell(f,t+i*gap,dur,0.18);});}
function okSound(){chime([659.25,783.99,987.77,1318.5],0.09,1.6);}
function noSound(){chime([392,349.23],0.14,0.5);}
function openSound(){chime([523.25,659.25,783.99,1046.5,1318.5,1567.98],0.11,2.6);}

var contentKey=null,unlockConfig=null,unlocking=false,opened=false,giftPlayer=null;
function fromBase64(value){var bytes=atob(value),result=new Uint8Array(bytes.length);for(var i=0;i<bytes.length;i++)result[i]=bytes.charCodeAt(i);return result;}
async function getUnlockConfig(){
  if(unlockConfig)return unlockConfig;
  var response=await fetch('unlock.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Unable to load unlock settings ('+response.status+').');
  unlockConfig=await response.json();
  return unlockConfig;
}
async function unlockWithCode(code,config){
  var material=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  for(var entry of config.keys){
    var wrappingKey=await crypto.subtle.deriveKey({name:'PBKDF2',salt:fromBase64(entry.salt),iterations:config.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
    try{
      var rawKey=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(entry.iv)},wrappingKey,fromBase64(entry.wrappedKey));
      return await crypto.subtle.importKey('raw',rawKey,{name:'AES-GCM'},false,['decrypt']);
    }catch(error){
      if(error.name!=='OperationError')throw error;
    }
  }
  return null;
}
async function tryUnlock(e){
  if(e)e.preventDefault();
  if(unlocking||contentKey)return;
  var code=$('pw').value.trim().toUpperCase().replace(/\s+/g,'');
  if(!code){$('msg').textContent='Please enter your secret code.';return;}
  if(!window.isSecureContext||!crypto.subtle){$('msg').textContent='A secure HTTPS connection is required to unlock your message.';return;}
  unlocking=true;$('unlockBtn').disabled=true;$('msg').textContent='Checking your code...';
  safe(audio);
  try{
    contentKey=await unlockWithCode(code,await getUnlockConfig());
    if(!contentKey){
      safe(noSound);$('msg').textContent="That's not quite it. Please try again.";
      var card=$('lockCard');card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
      $('pw').select();return;
    }
    $('pw').value='';safe(okSound);$('msg').textContent='Unlocked';
    var c=centerOf($('lockCard'));sparkle(c[0],c[1],90,5);boost=1;
    setTimeout(function(){
      $('lockStage').classList.add('hidden');$('lockStage').inert=true;
      $('giftStage').hidden=false;$('giftStage').inert=false;
      requestAnimationFrame(function(){$('giftStage').classList.remove('hidden');$('openBtn').focus();});
    },750);
  }catch(error){
    console.error('Message unlock failed:',error);$('msg').textContent='Unable to unlock right now. Please check your connection and try again.';
  }finally{unlocking=false;$('unlockBtn').disabled=false;}
}
async function mountGift(){
  if(giftPlayer)return;
  var response=await fetch('gift.enc',{cache:'no-store'});
  if(!response.ok)throw new Error('Unable to load your message ('+response.status+').');
  var plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(unlockConfig.payloadIv)},contentKey,await response.arrayBuffer());
  var payload=JSON.parse(new TextDecoder().decode(plaintext));
  var audioUrl=URL.createObjectURL(new Blob([fromBase64(payload.audio)],{type:'audio/mpeg'}));
  var moduleUrl=URL.createObjectURL(new Blob([payload.module],{type:'text/javascript'}));
  try{
    var giftModule=await import(moduleUrl);
    $('giftContent').innerHTML=payload.html;
    giftPlayer=giftModule.default({$:$,safe:safe,reduce:reduce,centerOf:centerOf,sparkle:sparkle,audio:audio,ctx:ctx,master:master,muted:muted,audioUrl:audioUrl});
    $('againBtn').addEventListener('click',rewrapGift);
  }catch(error){
    $('giftContent').replaceChildren();URL.revokeObjectURL(audioUrl);throw error;
  }finally{URL.revokeObjectURL(moduleUrl);}
}
function rewrapGift(){
  giftPlayer.stop();opened=false;$('letter').classList.remove('in');$('gift').className='gift';
  $('reveal').classList.add('hidden');$('reveal').inert=true;
  $('giftStage').hidden=false;$('giftStage').inert=false;$('giftStage').classList.remove('hidden');
  $('openBtn').focus();
}
async function openGift(){
  if(!contentKey||opened)return;
  opened=true;safe(audio);$('openBtn').disabled=true;$('openBtn').textContent='Opening...';$('openStatus').textContent='Loading your message...';
  try{
    // Nothing from the gift is fetched or mounted until this explicit open action.
    var ready=mountGift();
    var g=$('gift');g.classList.add('untie');
    setTimeout(function(){g.classList.add('lift');safe(openSound);var c=centerOf(g);sparkle(c[0],c[1]-60,reduce?60:200,7);boost=2;},650);
    setTimeout(function(){ribbonRain(reduce?40:140);},1100);
    setTimeout(function(){g.classList.add('fade');},1500);
    await Promise.all([ready,new Promise(function(resolve){setTimeout(resolve,2700);})]);
    $('giftStage').classList.add('hidden');$('giftStage').inert=true;$('giftStage').hidden=true;
    $('reveal').inert=false;$('reveal').classList.remove('hidden');
    setTimeout(function(){$('letter').classList.add('in');},80);
    $('thanksTitle').setAttribute('tabindex','-1');$('thanksTitle').focus();giftPlayer.play(0);
    $('openStatus').textContent='';
  }catch(error){
    console.error('Message opening failed:',error);$('openStatus').textContent='Your message could not be opened. Please check your connection and try again.';
    // Let pending animation callbacks finish before allowing a retry.
    await new Promise(function(resolve){setTimeout(resolve,2700);});
    opened=false;$('gift').className='gift';
  }finally{$('openBtn').disabled=false;$('openBtn').textContent='Open your thank-you message';}
}
$('unlockBtn').addEventListener('click',tryUnlock);
$('pw').addEventListener('keydown',function(e){if(e.key==='Enter')tryUnlock(e);});
$('openBtn').addEventListener('click',openGift);
$('gift').addEventListener('click',openGift);
$('gift').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openGift();}});
$('muteBtn').addEventListener('click',function(){
  muted=!muted;if(giftPlayer)giftPlayer.setMuted(muted);if(master)master.gain.value=muted?0:0.6;
  this.textContent=muted?'\u{1F507}':'\u{1F50A}';this.setAttribute('aria-label',muted?'Unmute sounds':'Mute sounds');
});
})();
