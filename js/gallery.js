/* Mosaik-Galerie mit Großansicht: Pfeile, Tastatur, Wischen */
(function(){
  var galleries=document.querySelectorAll('[data-gallery]');
  if(!galleries.length)return;
  var icon={
    prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M15 4l-8 8 8 8"/></svg>',
    next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9 4l8 8-8 8"/></svg>',
    close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 5l14 14M19 5L5 19"/></svg>'};
  var lb=document.createElement('div');
  lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Großansicht');
  lb.innerHTML='<div class="top"></div><div class="stage"><img alt=""></div>'+
    '<button class="lb-btn close" type="button" aria-label="Schließen">'+icon.close+'</button>'+
    '<button class="lb-btn prev" type="button" aria-label="Vorheriges Bild">'+icon.prev+'</button>'+
    '<button class="lb-btn next" type="button" aria-label="Nächstes Bild">'+icon.next+'</button>'+
    '<div class="bar"><span class="num"></span><span class="cap"></span></div>';
  document.body.appendChild(lb);
  var img=lb.querySelector('.stage img'),cap=lb.querySelector('.cap'),num=lb.querySelector('.num'),top=lb.querySelector('.top');
  var items=[],i=0,opener=null;
  function show(n){
    i=(n+items.length)%items.length;var it=items[i];
    img.classList.add('loading');
    var pre=new Image();pre.onload=function(){img.src=it.src;img.alt=it.alt;img.classList.remove('loading');};pre.src=it.src;
    cap.textContent=it.alt;num.textContent=(i+1)+' / '+items.length;
    [1,-1].forEach(function(d){var p=items[(i+d+items.length)%items.length];if(p){new Image().src=p.src;}});
  }
  function open(list,n,title,btn){items=list;opener=btn;top.textContent=title||'';lb.classList.add('open');document.body.classList.add('lb-lock');show(n);lb.querySelector('.close').focus();}
  function close(){lb.classList.remove('open');document.body.classList.remove('lb-lock');img.removeAttribute('src');if(opener)opener.focus();}
  lb.querySelector('.prev').addEventListener('click',function(){show(i-1);});
  lb.querySelector('.next').addEventListener('click',function(){show(i+1);});
  lb.querySelector('.close').addEventListener('click',close);
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('stage'))close();});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open'))return;
    if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1);else if(e.key==='Escape')close();
    else if(e.key==='Tab'){var f=lb.querySelectorAll('button'),a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
  });
  /* Wischen */
  var x0=null,y0=null,t0=0;
  lb.addEventListener('touchstart',function(e){if(e.touches.length!==1){x0=null;return;}x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();},{passive:true});
  lb.addEventListener('touchmove',function(e){if(x0===null)return;var dx=e.touches[0].clientX-x0;img.style.transform='translateX('+dx*.35+'px)';},{passive:true});
  lb.addEventListener('touchend',function(e){
    img.style.transform='';if(x0===null)return;
    var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){show(dx<0?i+1:i-1);}
    else if(dy>110&&Math.abs(dy)>Math.abs(dx)*1.5&&Date.now()-t0<600){close();}
  });
  galleries.forEach(function(g){
    var btns=[].slice.call(g.querySelectorAll('button[data-full]'));
    var list=btns.map(function(b){return{src:b.getAttribute('data-full'),alt:b.querySelector('img').alt};});
    btns.forEach(function(b,n){b.addEventListener('click',function(){open(list,n,g.getAttribute('data-gallery'),b);});});
  });
})();
