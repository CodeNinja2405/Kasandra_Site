(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const journey = $('beginning');
  const stage = journey.querySelector('.stage');
  const chapters = [...journey.querySelectorAll('.chapter')];
  const chapterButtons = [...document.querySelectorAll('[data-seek]')];
  const canvas = $('world');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['Pocket', 'Colour', 'Desktop', 'Everyday', 'Worlds', 'Kasandra'];
  const media = ['MONOCHROME / POCKET EDITION', '16-BIT / COLOUR EDITION', 'DESKTOP / A NEW HOME', 'APPS & WEBSITES / ALWAYS NEAR', 'ANIMATED WORLDS / BEYOND THE FRAME', 'KASANDRA / UNBROKEN STUIOS'];
  const resolutions = ['24 × 24', '48 × 48', 'HELLO, WORLD', 'TAKE A FRIEND ALONG', 'IMAGINATION, IN MOTION', 'FOX · RABBIT · PANDA'];
  const palettes = [
    ['#e9eddc','#293b30','#687a55'], ['#f0ddeb','#423046','#95618b'],
    ['#e2e5ef','#303a59','#6b75a4'], ['#f0e0d3','#563c35','#b86a4d'],
    ['#172535','#fff0dd','#f5b788'], ['#f3ead8','#3e432f','#78854a']
  ];
  // Common anchors keep the fox recognisable while its surrounding screen changes.
  const anchors = [
    [450,352,190], [450,334,230], [452,347,205],
    [475,344,220], [450,365,485], [450,365,410]
  ];
  const images = {};
  const sprites = new Map();
  const spriteSizes = [24,48,72,128,256,1280];
  const layout = {origin:0,span:1,width:900,height:760};
  let lastChapter = -1;
  let queued = false;
  let playing = false;
  let playStart = 0;
  let playOffset = 0;
  let playRequest = 0;
  let imagesReady = false;
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const mix = (a,b,t) => a+(b-a)*t;
  function smooth(a,b,x) { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); }
  function color(a,b,t) {
    const rgb = hex => hex.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16));
    return 'rgb('+rgb(a).map((v,i)=>Math.round(mix(v,rgb(b)[i],t))).join(',')+')';
  }
  function progress() { return clamp((scrollY-layout.origin)/layout.span); }
  function seek(p) { window.scrollTo({top:layout.origin+layout.span*clamp(p),behavior:'instant'}); schedule(); }
  function round(x,y,w,h,r,fill,stroke) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
    if(fill) {ctx.fillStyle=fill;ctx.fill();}
    if(stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function text(value,x,y,size=15,fill='#344d34',align='left',font='monospace') {
    ctx.font=size+'px '+font;ctx.fillStyle=fill;ctx.textAlign=align;ctx.fillText(value,x,y);
  }
  function line(x1,y1,x2,y2,stroke,width=1) {
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function ellipse(x,y,rx,ry,fill) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  function star(x,y,size,fill) {
    ctx.beginPath();ctx.moveTo(x,y-size);ctx.quadraticCurveTo(x+1,y-1,x+size,y);ctx.quadraticCurveTo(x+1,y+1,x,y+size);ctx.quadraticCurveTo(x-1,y+1,x-size,y);ctx.quadraticCurveTo(x-1,y-1,x,y-size);ctx.fillStyle=fill;ctx.fill();
  }
  function layer(alpha,draw) {
    if(alpha<.002)return;
    ctx.save();ctx.globalAlpha=alpha;draw();ctx.restore();
  }
  function imageAt(image,x,y,size,angle=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(image,-size/2,-size/2,size,size);ctx.restore();
  }
  function orbit(phase,shade) {
    ctx.save();ctx.translate(450,350);ctx.rotate(-.19+phase*.1);
    ctx.beginPath();ctx.ellipse(0,0,342,220,0,0,Math.PI*2);ctx.strokeStyle=shade;ctx.lineWidth=1;ctx.setLineDash([3,9]);ctx.stroke();ctx.restore();
  }
  function pocket(local,blend) {
    orbit(local,'#6c805344');
    ellipse(450,657,190,17,'#283e3118');
    ctx.save();ctx.translate(450,360);ctx.rotate(mix(-.055,0,blend));ctx.translate(-450,-360);
    ctx.shadowColor='#34412c25';ctx.shadowBlur=30;ctx.shadowOffsetY=20;
    round(255,74,390,556,[182,182,120,120],'#dadbcc');
    ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    round(264,81,372,538,[175,175,114,114],'#f7f5e7','#bdc1ae');
    ctx.beginPath();ctx.arc(450,114,15,0,Math.PI*2);ctx.fillStyle='#b9bdad';ctx.fill();
    ctx.beginPath();ctx.arc(450,114,9,0,Math.PI*2);ctx.fillStyle='#d9dfc7';ctx.fill();
    text('LITTLE LIFE',450,177,14,'#747d65','center');
    round(299,211,302,281,33,'#81916d');
    round(310,223,280,258,24,'#bbc79d','#637552');
    ctx.globalAlpha*=.12;
    for(let y=230;y<477;y+=5)line(316,y,585,y,'#3e5636');
    ctx.globalAlpha/=.12;
    text('♥ ♥ ♥',328,252,15,'#455e37');
    text('FRIEND 01',570,463,11,'#455e37','right');
    for(let i=0;i<3;i++) {ellipse(383+i*67,544,21,23,'#a9b39a');ellipse(383+i*67,540,19,20,'#d0d8ba');}
    text('UNBROKEN',450,596,9,'#8e977d','center');ctx.restore();
    star(197,257,12,'#6e8353');star(690,435,18,'#839468');
    text('a tiny friend',664,198,13,'#758267');
    line(643,202,610,220,'#758267');
  }
  function colourConsole(local) {
    ellipse(450,650,228,18,'#58346418');
    ctx.save();ctx.shadowColor='#49355024';ctx.shadowBlur=25;ctx.shadowOffsetY=15;
    round(194,126,512,484,49,'#a78aca');ctx.shadowColor='transparent';
    round(202,132,496,470,42,'#c3a6e8','#9375b8');
    round(240,163,420,335,24,'#67527d');round(257,181,386,295,12,'#f9ddb0');
    text('COLOUR CLUB',450,211,15,'#8e6278','center');
    for(let x=270;x<630;x+=21) {round(x,444,18,14,1,(x%2?'#88b573':'#a9c787'));}
    round(274,526,68,22,4,'#6d5886');round(297,503,22,68,4,'#6d5886');
    ellipse(580,535,22,22,'#e983a6');ellipse(628,511,22,22,'#f6c475');
    text('16 BIT · BIG FEELINGS',450,582,10,'#6d527e','center');ctx.restore();
    const hues=['#c9a1e2','#f5b8c9','#b9c697','#efbd7d'];
    for(let i=0;i<8;i++){const x=130+(i%2)*630,y=160+Math.floor(i/2)*130;ctx.save();ctx.translate(x,y);ctx.rotate(local*.5+i);round(-10,-10,20,20,0,hues[i%4]);ctx.restore();}
  }
  function desktop(local) {
    ellipse(450,682,260,15,'#414e711a');
    round(132,90,636,474,16,'#c8cbd7','#a6aabb');round(143,99,614,451,10,'#ecebf2');
    round(165,122,570,397,4,'#263a7e');
    round(174,131,552,379,0,'#a9bbd9');
    // A little landscape lives inside the retro desktop.
    ctx.fillStyle='#9bb88f';ctx.beginPath();ctx.moveTo(174,430);ctx.bezierCurveTo(295,337,430,450,520,398);ctx.bezierCurveTo(620,333,675,359,726,381);ctx.lineTo(726,510);ctx.lineTo(174,510);ctx.fill();
    round(229,174,431,300,0,'#ebe8dd','#38496c');round(234,179,421,30,0,'#4b65a5');
    text('a-little-friend.exe',248,200,12,'#fff2df');round(630,183,19,19,0,'#d8d8d2');text('×',640,197,16,'#31436d','center');
    text('File   Friend   View   Help',248,231,11,'#47576b');line(235,244,653,244,'#aaa9a2');
    text('Status: happy to see you.',253,458,11,'#53666c');
    round(174,489,552,21,0,'#d4d5d1');round(180,492,53,16,0,'#b5bcb6');text('Start',187,504,10,'#334c3f');
    round(405,563,90,45,0,'#c1c5d0');round(331,606,238,17,6,'#dddfe6');
    round(243,644,415,24,5,'#d2d3dc');
    for(let x=258;x<644;x+=23)line(x,650,x+14,650,'#acb0bf',3);
    text('YOU HAVE A NEW FRIEND',450,73,11,'#65708e','center');
    star(95,319,14,'#849ac3');star(813,489,20,'#9cafd0');
  }
  function everywhere(local) {
    ctx.save();ctx.translate(-local*14,0);ctx.rotate(-.035);
    round(70,176,440,335,13,'#fff8ef','#c4ac96');round(70,176,440,32,[13,13,0,0],'#d9cbb9');
    ['#dc9e8c','#e6bf7f','#a8b794'].forEach((c,i)=>ellipse(89+i*16,192,4,4,c));
    text('little-world.home',285,197,10,'#8b7868','center');
    text('Make yourself at home.',103,254,22,'#665047','left','Georgia');
    round(103,276,153,125,16,'#e5d7b5');round(278,276,198,125,16,'#e8d1c1');
    text('A place to play.',103,438,12,'#897366');ctx.restore();
    ellipse(481,658,132,15,'#4e34241c');
    round(329,96,293,545,43,'#5b4c48');round(336,103,279,532,37,'#fff9ee');
    round(345,112,261,514,31,'#eee4ce');round(411,121,128,25,15,'#5b4c48');
    text('9:41',364,134,9,'#69564c');text('●',585,135,9,'#69564c');
    text('Your little world',366,188,17,'#745d50','left','Georgia');text('A familiar face. Wherever you go.',366,208,9,'#a18b7a');
    round(362,226,225,237,22,'#f4d5b4');
    round(362,481,225,49,14,'#d9dfbe');text('Good company, all day.',475,511,11,'#6a754a','center');
    text('⌂        ♡        ✳',475,580,22,'#a18e74','center');
    round(426,609,98,4,2,'#937e68');
    round(660,281,94,94,23,'#b1bd8e');text('♥',707,345,48,'#f8f1dd','center');
    round(655,420,128,52,14,'#fff8ee','#d8bfa9');text('hello again ♡',718,452,13,'#9a7466','center');
  }
  function cinema(local) {
    const glow=ctx.createRadialGradient(455,337,50,455,337,330);
    glow.addColorStop(0,'#efa37945');glow.addColorStop(.7,'#84669c18');glow.addColorStop(1,'#17253500');ctx.fillStyle=glow;ctx.fillRect(0,0,900,760);
    ellipse(455,291,150,150,'#f2c699');
    for(let i=0;i<30;i++) {const x=(i*163+47)%900,y=(i*97+69)%490;star(x,y,2+i%3,'#eccea5');}
    const planes=[['#37475c',.12,460],['#263c4b',.3,540],['#1a303b',.6,625]];
    planes.forEach(([c,s,y])=>{ctx.save();ctx.translate(-local*s*90,0);ctx.beginPath();ctx.moveTo(-100,760);ctx.lineTo(-100,y);ctx.bezierCurveTo(150,y-110,280,y+50,420,y-50);ctx.bezierCurveTo(640,y-170,850,y+10,1100,y-100);ctx.lineTo(1100,760);ctx.fillStyle=c;ctx.fill();ctx.restore();});
    ctx.save();ctx.translate(450,350);ctx.rotate(-.25);ctx.beginPath();ctx.ellipse(0,0,325,210,0,0,Math.PI*2);ctx.strokeStyle='#efbc8555';ctx.lineWidth=1;ctx.stroke();ctx.restore();
    text('A WORLD BEYOND THE WINDOW',450,77,11,'#e7cbb6','center');
  }
  function finale(local) {
    const arrival=smooth(0,.65,local);
    const halo=ctx.createRadialGradient(450,390,60,450,390,310);halo.addColorStop(0,'#fff9d9');halo.addColorStop(1,'#e4d7be00');ctx.fillStyle=halo;ctx.fillRect(0,0,900,760);
    ctx.save();ctx.translate(450,350);ctx.rotate(-.12);ctx.strokeStyle='#8e9d6440';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,365,219,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    text('K A S A N D R A',450,154,44,'#d0c7b2','center','Georgia');
    layer(arrival,()=>{
      ellipse(211,595,107,10,'#473f2915');ellipse(702,595,107,10,'#473f2915');
      imageAt(images.rabbit,mix(55,211,arrival),425,370,-.04*(1-arrival));
      imageAt(images.panda,mix(850,702,arrival),425,370,.06*(1-arrival));
    });
    star(210,196,14,'#87975d');star(733,231,19,'#b18f63');star(754,580,9,'#87975d');
    text('A NEW CHAPTER, TOGETHER.',450,665,12,'#7e8261','center');
  }
  const scenery=[pocket,colourConsole,desktop,everywhere,cinema,finale];
  function drawWorld(value) {
    if(!imagesReady)return;
    const timeline=Math.min(5.999,value*6);
    const index=Math.min(5,Math.floor(timeline));
    const local=timeline-index;
    const next=Math.min(5,index+1);
    const blend=next===index?0:smooth(.7,1,local);
    const cameraWidth=layout.width<480?mix(index===5?900:650,next===5?900:650,blend):900;
    const scale=Math.min(layout.width/cameraWidth,layout.height/760);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    const dpr=canvas.width/layout.width;
    ctx.setTransform(dpr*scale,0,0,dpr*scale,(canvas.width-900*dpr*scale)/2,(canvas.height-760*dpr*scale)/2);
    layer(1-blend,()=>scenery[index](local,blend));
    layer(blend,()=>scenery[next](0,0));
    const a=anchors[index],b=anchors[next];
    const x=mix(a[0],b[0],blend),y=mix(a[1],b[1],blend),size=mix(a[2],b[2],blend);
    const hop=reduced.matches?0:Math.sin(timeline*Math.PI*2)* (index<2?5:3);
    // Prebuilt pixel cels keep scrubbing deterministic and avoid per-frame pixel reads.
    ctx.imageSmoothingEnabled=index>=4;
    layer(1-blend,()=>imageAt(sprites.get(index),x,y+hop,size));
    layer(blend,()=>imageAt(sprites.get(next),x,y+hop,size));
    ctx.imageSmoothingEnabled=true;
    if(index===4) {
      layer(.2,()=>{star(687-local*95,307+local*55,12,'#ffe6bd');star(239+local*67,195,7,'#ffe6bd');});
    }
  }
  function render() {
    queued=false;
    const p=progress(),timeline=Math.min(5.999,p*6),index=Math.floor(timeline),local=timeline-index;
    const visual=reduced.matches?(index+.3)/6:p;
    const blend=index===5?0:smooth(.7,1,local),next=Math.min(5,index+1);
    ['--paper','--ink','--accent'].forEach((name,i)=>document.documentElement.style.setProperty(name,color(palettes[index][i],palettes[next][i],reduced.matches?0:blend)));
    document.documentElement.style.setProperty('--line',index===4?'#f7e5cf38':'#293b3038');
    if(index!==lastChapter) {
      lastChapter=index;
      chapters.forEach((chapter,i)=>{chapter.classList.toggle('active',i===index);chapter.setAttribute('aria-hidden',String(i!==index));chapter.inert=i!==index;});
      chapterButtons.forEach(button=>{if(Number(button.dataset.seek)===index)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
      $('chapterNumber').textContent=String(index+1).padStart(2,'0');
      $('medium').textContent=media[index];$('resolution').textContent=resolutions[index];
      canvas.setAttribute('aria-label',media[index]+'. '+(index===5?'The fox, rabbit and panda appear together.':'The same fox character evolves through the story.'));
    }
    const fade=reduced.matches?1:(index===0?1:smooth(0,.11,local))*(index===5?1:1-smooth(.86,1,local));
    chapters[index].style.opacity=fade;
    chapters[index].style.transform='translateY('+(reduced.matches?0:(1-fade)*12)+'px)';
    $('percent').textContent=String(Math.round(p*100)).padStart(2,'0')+'%';
    $('scrub').value=Math.round(p*1000);$('scrub').style.setProperty('--progress',p*100+'%');
    $('scrub').setAttribute('aria-valuetext',Math.round(p*100)+' percent, '+names[index]);
    drawWorld(visual);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function measure() {
    const bounds=canvas.getBoundingClientRect();layout.width=Math.max(1,bounds.width);layout.height=Math.max(1,bounds.height);
    const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(bounds.width*dpr);canvas.height=Math.round(bounds.height*dpr);
    layout.origin=journey.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top);
    layout.span=Math.max(1,journey.offsetHeight-stage.offsetHeight);schedule();
  }
  function stop() {
    playing=false;cancelAnimationFrame(playRequest);$('playIcon').textContent='▶';$('playLabel').textContent='Play story';$('play').setAttribute('aria-label','Play the story');
  }
  function advance(now) {
    if(!playing)return;
    const next=Math.min(1,playOffset+(now-playStart)/48000);seek(next);
    if(next>=1)stop();else playRequest=requestAnimationFrame(advance);
  }
  $('play').addEventListener('click',()=>{
    if(playing){stop();return;}
    playOffset=progress()>.995?0:progress();playStart=performance.now();playing=true;
    $('playIcon').textContent='Ⅱ';$('playLabel').textContent='Pause story';$('play').setAttribute('aria-label','Pause the story');playRequest=requestAnimationFrame(advance);
  });
  $('scrub').addEventListener('input',event=>{stop();seek(Number(event.target.value)/1000);});
  chapterButtons.forEach(button=>button.addEventListener('click',()=>{stop();seek((Number(button.dataset.seek)+(Number(button.dataset.seek)===5?.75:.35))/6);}));
  document.querySelectorAll('a[href="#beginning"]').forEach(link=>link.addEventListener('click',()=>stop()));
  ['wheel','touchstart','pointerdown','keydown'].forEach(name=>window.addEventListener(name,event=>{if(playing&&!$('play').contains(event.target))stop();},{passive:true}));
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);window.addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();stopWave();}});
  reduced.addEventListener('change',()=>{stop();stopWave();setWavePreference();schedule();});
  document.documentElement.classList.add('enhanced');measure();
  Promise.all(['fox','rabbit','panda'].map(name=>new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>{images[name]=image;resolve();};image.onerror=reject;image.src='assets/'+name+'.png';
  }))).then(()=>{
    spriteSizes.forEach((size,index)=>{
      const cel=document.createElement('canvas');cel.width=size;cel.height=size;const pen=cel.getContext('2d');pen.drawImage(images.fox,0,0,size,size);
      if(index===0) {
        const data=pen.getImageData(0,0,size,size);
        for(let i=0;i<data.data.length;i+=4) {
          const light=data.data[i]*.299+data.data[i+1]*.587+data.data[i+2]*.114;
          const shade=light>178?[179,192,151]:light>90?[111,140,82]:[40,63,33];
          data.data[i]=shade[0];data.data[i+1]=shade[1];data.data[i+2]=shade[2];data.data[i+3]=data.data[i+3]>110?255:0;
        }
        pen.putImageData(data,0,0);
      }
      sprites.set(index,cel);
    });
    imagesReady=true;schedule();
  }).catch(()=>{
    $('medium').textContent='Character art could not load. Please reload.';
  });

  const joints=[['head',-41,-49,-8,285,255],['tail',53,-7,9,340,344],['torso',-6,6,0,290,300],['neararm',41,2,14,326,279],['nearleg',-41,30,6,266,353],['rearleg',29,32,-8,329,351],['fararm',-55,0,12,257,282]];
  let wavePlaying=false,waveRequest=0,waveStarted=0,bonesVisible=false;
  function rig(frame=0) {
    const spread=Number($('rigControl').value)/100;
    const movement=reduced.matches?0:Math.sin(frame)*14;
    joints.forEach(([name,x,y,angle,px,py])=>$(name).setAttribute('transform','translate('+x*spread+' '+y*spread+') rotate('+(angle*spread+(name==='neararm'?movement:name==='tail'?-movement*.35:0))+' '+px+' '+py+')'));
    $('wrist').setAttribute('transform','rotate('+movement*.75+' 379 250)');
    $('skeleton').setAttribute('opacity',bonesVisible?1:0);$('puppet').setAttribute('opacity',bonesVisible?.55:1);
    $('cel-bg').setAttribute('opacity',1-spread*.85);$('blueprint').setAttribute('opacity',Math.max(spread*.3,bonesVisible?.8:0));
    $('guides').setAttribute('opacity',spread);$('partNames').setAttribute('opacity',spread);
    $('rigControl').style.setProperty('--progress',spread*100+'%');
  }
  function stopWave(){wavePlaying=false;cancelAnimationFrame(waveRequest);$('wave').setAttribute('aria-pressed','false');$('wave').textContent='Preview wave';rig();}
  function waveTick(now){if(!wavePlaying)return;rig((now-waveStarted)/400);waveRequest=requestAnimationFrame(waveTick);}
  $('rigControl').addEventListener('input',()=>{stopWave();rig();});
  $('bones').addEventListener('click',()=>{stopWave();bonesVisible=!bonesVisible;$('bones').setAttribute('aria-pressed',String(bonesVisible));$('bones').textContent=bonesVisible?'Hide skeleton':'Show skeleton';rig();});
  $('wave').addEventListener('click',()=>{
    if(wavePlaying){stopWave();return;}
    $('rigControl').value=0;bonesVisible=false;$('bones').setAttribute('aria-pressed','false');$('bones').textContent='Show skeleton';
    if(reduced.matches){rig();return;}
    wavePlaying=true;waveStarted=performance.now();$('wave').setAttribute('aria-pressed','true');$('wave').textContent='Pause wave';waveRequest=requestAnimationFrame(waveTick);
  });
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stopWave();}).observe($('workbench'));
  function setWavePreference() {
    $('wave').disabled=reduced.matches;
    $('wave').textContent=reduced.matches?'Reduced motion enabled':'Preview wave';
  }
  setWavePreference();
  rig();
})();
