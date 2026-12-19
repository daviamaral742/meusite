/* Hamburgueria RW · prévia v5 · movimento: revelar ao rolar, esmaecer ao sair, números, hambúrguer desenhado, bolha do cursor.
   Tudo é melhoria progressiva: sem JS (ou com "reduzir movimento") a página fica no estado final. */
(function(){
  'use strict';
  var H=document.documentElement, mov=H.classList.contains('mov');
  var fino=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  var IO='IntersectionObserver' in window;

  /* ---------- bolha que segue o cursor (cardápio da home) ---------- */
  (function(){
    var zona=$('#cardapio'),link=$('#verCard');
    if(!zona||!link||!fino) return;
    var b=document.createElement('div');b.className='seg';b.setAttribute('aria-hidden','true');b.innerHTML='Ver cardápio completo →';document.body.appendChild(b);
    var x=0,y=0,tx=0,ty=0,s=0,ts=0,rodando=false,dentro=false,k=mov?.16:1;
    function alvo(el){
      if(!el||!el.closest) return 1;
      if(el.closest('a,button,.cd,.cab')) return 0;               // sobre cartões, título, + ou links: cursor normal, sem bolha
      if(el.closest('.mais-cardapio')) return 1.25;               // perto do botão: cresce
      return 1;
    }
    function passo(){
      x+=(tx-x)*k;y+=(ty-y)*k;s+=(ts-s)*(mov?.2:1);
      b.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale('+s.toFixed(3)+')';
      if(Math.abs(tx-x)+Math.abs(ty-y)>.3||Math.abs(ts-s)>.004) requestAnimationFrame(passo);else rodando=false;
    }
    function ligar(){if(!rodando){rodando=true;requestAnimationFrame(passo)}}
    function mira(e){tx=e.clientX;ty=e.clientY;ts=alvo(e.target);b.classList.toggle('vis',ts>0);zona.classList.toggle('zona',ts>0)}
    zona.addEventListener('pointerenter',function(e){if(e.pointerType&&e.pointerType!=='mouse') return;dentro=true;x=tx=e.clientX;y=ty=e.clientY;s=0;mira(e);ligar()});
    zona.addEventListener('pointermove',function(e){if(!dentro) return;mira(e);ligar()});
    zona.addEventListener('pointerleave',function(){dentro=false;zona.classList.remove('zona');ts=0;b.classList.remove('vis');ligar()});
    zona.addEventListener('click',function(e){if(dentro&&ts>0&&!e.target.closest('a,button,.cd,.cab')) location.href=link.getAttribute('href')});
    var pe=false;
    addEventListener('scroll',function(){if(!dentro||pe) return;pe=true;requestAnimationFrame(function(){pe=false;if(!dentro) return;var el=document.elementFromPoint(tx,ty);ts=alvo(el);b.classList.toggle('vis',ts>0);zona.classList.toggle('zona',ts>0);ligar()})},{passive:true});
  })();

  if(!mov) return;
  H.classList.add('fx');
  try{

  /* ---------- revelar ao entrar na tela (o atraso vem do grupo que entra junto) ---------- */
  var R=[],MOB=innerWidth<860;
  function rv(l,cls,base){l.forEach(function(e){if(!e) return;e.classList.add('rv');if(cls) e.classList.add(cls);e._b=base||0;R.push(e)})}
  rv([$('#casa .rot'),$('#casa .stm')]);
  $$('#nums>div').forEach(function(e,i){rv([e],'',i*90)});
  rv([$('#cardapio .h2'),$('#cardapio .lede')]);
  rv($$('#cards .cd'),'',120);
  rv([$('#maisCard')],'',200);
  rv($$('.fx-in>*'));
  rv([$('#avaliacoes .h2')]);
  if(MOB) rv([$('#avs')]);else rv($$('#avs .av'),'x',100);   // no celular os cartões vivem num carrossel: o grupo entra inteiro
  rv([$('#avLink')],'',300);
  rv($$('#onde .h2,#onde .tagalm,#onde .endl,#onde .par,#onde .status,#onde table,#onde .mapa'));
  rv([$('#duvidas .h2')]);
  rv($$('#duv details'),'',100);
  rv($$('.fim .cartao>*'));
  rv($$('.cp-cab>*'));
  $$('.cat').forEach(function(c){rv([$('h2',c)]);rv($$('.rw',c),'',80)});
  R=R.filter(function(e){return e.isConnected});
  function ok(e,d){e.style.setProperty('--d',d+'ms');e.classList.add('in');
    setTimeout(function(){e.classList.remove('rv','in','x');e.style.removeProperty('--d')},1700+d)}
  if(IO){
    var io=new IntersectionObserver(function(es){
      var g=es.filter(function(en){return en.isIntersecting}).sort(function(p,q){var a=p.boundingClientRect,b=q.boundingClientRect;return a.top-b.top||a.left-b.left});
      g.forEach(function(en,i){io.unobserve(en.target);ok(en.target,Math.min(i*70,280)+en.target._b)})
    },{threshold:.1,rootMargin:'0px 0px -6% 0px'});
    R.forEach(function(e){io.observe(e)});
  }else R.forEach(function(e){ok(e,0)});

  /* ---------- sinal "visto": linhas, marcador, desenho, números ---------- */
  var sv=$$('.linha-t,.mk,#bd,#onde table,#nums,'+(MOB?'#avs':'.av')+',.endl .ic').filter(function(e){return e.isConnected});
  var nums=$$('#nums dt');
  nums.forEach(function(dt){var f=dt.textContent,p=f.split(/(\d+)/);dt.setAttribute('data-f',f);
    dt.innerHTML='<span class="fin">'+f.replace(/&/g,'&amp;')+'</span><span class="liv" aria-hidden="true">'+p.map(function(t,i){return i%2?'0':t}).join('')+'</span>'});
  if(nums.length) $('#nums').classList.add('cnt');
  function contar(){nums.forEach(function(dt,n){var f=dt.getAttribute('data-f'),p=f.split(/(\d+)/),l=$('.liv',dt),t0=null,D=1200+n*120;
    requestAnimationFrame(function passo(ts){if(t0===null) t0=ts;var u=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-u,3);
      l.textContent=p.map(function(t,i){return i%2?String(Math.round(+t*e)):t}).join('');
      if(u<1) requestAnimationFrame(passo);else{dt.textContent=f}})})}
  function visto(e){e.classList.add('sv');if(e.id==='nums') contar();if(e.id==='avs') $$('.av',e).forEach(function(a){a.classList.add('sv')})}
  if(IO){
    var iv=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){iv.unobserve(en.target);visto(en.target)}})},{threshold:.35});
    sv.forEach(function(e){iv.observe(e)});
  }else sv.forEach(visto);

  /* ---------- esmaecer ao sair pelo topo (só transform e opacity) ---------- */
  var FO=$$('.hero-in,#casa>.w,#cardapio>.w,#avaliacoes>.w,#onde>.w,#duvidas>.w'),pend=false;
  function sai(){pend=false;var vh=innerHeight;
    FO.forEach(function(e){var k=Math.max(0,Math.min(1,e.getBoundingClientRect().bottom/(vh*.45))),q=k.toFixed(2);
      if(e._q===q) return;e._q=q;
      if(k>=1){e.style.opacity='';e.style.transform=''}else{e.style.opacity=(.25+.75*k).toFixed(3);e.style.transform='translate3d(0,'+((k-1)*28).toFixed(1)+'px,0)'}})}
  if(FO.length){addEventListener('scroll',function(){if(!pend){pend=true;requestAnimationFrame(sai)}},{passive:true});addEventListener('resize',function(){if(!pend){pend=true;requestAnimationFrame(sai)}});pend=true;requestAnimationFrame(sai)}

  /* ---------- hambúrguer desenhado: camadas se afastam seguindo o mouse ---------- */
  (function(){
    var bd=$('#bd'),S=$('#casa');if(!bd||!S||!fino) return;
    var ly=$$('.ly',bd).map(function(g){return {g:g,i:+g.style.getPropertyValue('--i')}});
    var p=0,tp=0,x=0,tx=0,on=false;
    function passo(){p+=(tp-p)*.12;x+=(tx-x)*.12;
      ly.forEach(function(l){var d=l.i-2;l.g.style.transform='translate('+(d*x*9).toFixed(2)+'px,'+(d*p*16).toFixed(2)+'px)'});
      if(Math.abs(tp-p)+Math.abs(tx-x)>.003) requestAnimationFrame(passo);else{on=false;if(!tp) ly.forEach(function(l){l.g.style.transform=''})}}
    function ir(){if(!on){on=true;requestAnimationFrame(passo)}}
    S.addEventListener('pointermove',function(e){if(e.pointerType&&e.pointerType!=='mouse') return;var r=bd.getBoundingClientRect(),
      dx=(e.clientX-r.left-r.width/2)/r.width,dy=(e.clientY-r.top-r.height/2)/r.height;
      tp=Math.max(0,1-Math.hypot(dx,dy)/1.6);tx=Math.max(-1,Math.min(1,dx*2));ir()});
    S.addEventListener('pointerleave',function(){tp=0;tx=0;ir()});
  })();
  }catch(err){H.classList.remove('fx');if(window.console) console.error(err)}
})();
