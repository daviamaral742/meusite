/* Hamburgueria RW · prévia v5 · comportamento compartilhado (index.html e cardapio.html).
   Todos os nomes, preços, horários e links vêm de dados.js (window.NEGOCIO). */
(function(){
  'use strict';
  var PG=document.body.getAttribute('data-pg');
  var mov=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(mov) document.documentElement.classList.add('mov');
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}

  function falhou(e){
    if(e&&window.console) console.error(e);
    document.title='Página não carregou';
    $$('.topo,.barra,#rodape,main').forEach(function(x){x.remove()});
    document.body.style.paddingBottom='0';
    document.body.insertAdjacentHTML('beforeend','<section class="erro"><h1>A página não carregou</h1><p>Confira sua internet e tente de novo, ou peça direto pelo WhatsApp.</p><div class="par" style="justify-content:center"><a class="bt pr" href="https://wa.me/5531990139547">Pedir agora</a><a class="bt se" href="">Carregar de novo</a></div></section>');
  }
  try{ montar(window.NEGOCIO) }catch(e){ document.documentElement.classList.remove('mov'); falhou(e) }

  function montar(N){
  var DIAS=['dom','seg','ter','qua','qui','sex','sab'];
  var NOMES={dom:'Domingo',seg:'Segunda',ter:'Terça',qua:'Quarta',qui:'Quinta',sex:'Sexta',sab:'Sábado'};
  var LONGOS={dom:'domingo',seg:'segunda',ter:'terça',qua:'quarta',qui:'quinta',sex:'sexta',sab:'sábado'};
  var HHMM=/^([01]?\d|2[0-3]):[0-5]\d$/;
  var ASPAS='<svg class="asp ic" viewBox="0 0 44 38" aria-hidden="true"><path pathLength="1" d="M17 3C8 5 3 11 3 20v13h13V19H9c0-5 3-9 8-10z"/><path pathLength="1" d="M40 3C31 5 26 11 26 20v13h13V19h-7c0-5 3-9 8-10z"/></svg>';
  var PLMAIS='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="v" d="M12 5v14"/><path d="M5 12h14"/></svg>';
  var SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var MAIS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var MENOS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function txt(v){
    if(typeof v==='number') return isFinite(v)?String(v):'';
    if(typeof v!=='string') return '';
    var t=v.trim(); return t.toLowerCase()==='a confirmar'?'':t;
  }
  function numero(v){var t=txt(v); if(!t) return null; var n=Number(t.replace(',','.')); return isFinite(n)&&n>0?n:null}
  function fmt(n){return n.toFixed(2).replace('.',',')}
  function brl(n){return 'R$\u00a0'+fmt(n)}          // na tela: espaço que não quebra
  function brlz(n){return 'R$ '+fmt(n)}             // no WhatsApp: espaço comum
  function min(h){var p=h.split(':');return p[0]*60+ +p[1]}
  function hh(h){var p=h.split(':');return +p[0]+'h'+(p[1]==='00'?'':p[1])}
  function faixa(f){return Array.isArray(f)&&f.length===2&&typeof f[0]==='string'&&typeof f[1]==='string'&&HHMM.test(f[0])&&HHMM.test(f[1])}
  function lista(v){return Array.isArray(v)?v.filter(function(x){return x&&typeof x==='object'}):[]}
  function https(v){v=txt(v);return /^https:\/\/\S+$/i.test(v)?v:''}

  if(!N||typeof N!=='object'||!txt(N.nome)) return falhou();
  var nome=txt(N.nome), tipo=txt(N.tipo);
  var ap=N.aprovadoPor;
  var real=N.estado==='confirmado'&&!!ap&&typeof ap==='object'&&!!txt(ap.nome)&&!!txt(ap.data);
  document.title=(PG==='cardapio'?'Cardápio completo | ':'')+nome+(real?(tipo?' | '+tipo:''):' (prévia)');
  if(real){var av=$('#aviso');if(av) av.hidden=true;var rb=$('#robots');if(rb) rb.remove()}

  /* ---------- horário e status ---------- */
  function relogio(fuso){
    var o={};
    new Intl.DateTimeFormat('en-US',{timeZone:fuso,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
      .formatToParts(new Date()).forEach(function(p){o[p.type]=p.value});
    return {d:{Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[o.weekday], m:(o.hour%24)*60+ +o.minute};
  }
  function agora(){
    try{return relogio(txt(N.fuso)||'America/Sao_Paulo')}catch(e){}
    try{return relogio('America/Sao_Paulo')}catch(e){}
    var n=new Date();return {d:n.getDay(),m:n.getHours()*60+n.getMinutes()};
  }
  var H=N.horario&&typeof N.horario==='object'?N.horario:{};
  function turnos(d){
    var v=H[d]; if(v===null) return null;
    if(faixa(v)) v=[v];
    if(!Array.isArray(v)||!v.length||!v.every(faixa)) return undefined;
    return v.slice().sort(function(x,y){return min(x[0])-min(y[0])});
  }
  function situacao(t){
    var hoje=turnos(DIAS[t.d]), ontem=turnos(DIAS[(t.d+6)%7])||[], i, f;
    for(i=0;i<ontem.length;i++){f=ontem[i]; if(min(f[1])<=min(f[0])&&t.m<min(f[1])) return {aberto:true,texto:'Aberto agora · fecha às '+f[1]}}
    if(hoje===undefined) return null;
    if(hoje){
      for(i=0;i<hoje.length;i++){f=hoje[i]; if(t.m>=min(f[0])&&(min(f[1])<=min(f[0])||t.m<min(f[1]))) return {aberto:true,texto:'Aberto agora · fecha às '+f[1]}}
      for(i=0;i<hoje.length;i++) if(t.m<min(hoje[i][0])) return {aberto:false,texto:'Fechado · abre hoje às '+hoje[i][0]};
    }
    for(i=1;i<=7;i++){
      var k=DIAS[(t.d+i)%7]; f=turnos(k);
      if(f===null) continue; if(!f) break;
      return {aberto:false,texto:'Fechado · abre '+(i===1?'amanhã':LONGOS[k])+' às '+f[0][0]};
    }
    return {aberto:false,texto:'Fechado agora'};
  }

  /* ---------- WhatsApp ---------- */
  var zap=txt(N.whatsapp).replace(/\D/g,'').replace(/^0+/,'');
  if(zap.length===10||zap.length===11) zap='55'+zap;
  var zapOk=/^55/.test(zap)?(zap.length===12||zap.length===13):(zap.length>=12&&zap.length<=15);
  var msg=txt(N.mensagem);
  function url(extra){var m=[msg,extra].filter(Boolean).join('\n\n');return zapOk?'https://wa.me/'+zap+(m?'?text='+encodeURIComponent(m):''):null}
  var link=url('');

  /* ---------- dados ---------- */
  var itens=lista(N.itens).filter(function(i){return txt(i.nome)});
  var somar=N.montarPedido===true&&!!link;
  var porNome={};itens.forEach(function(i,k){porNome[txt(i.nome)]=k});
  function destacado(i){return i.destaque===true||(typeof i.destaque==='string'&&!!txt(i.destaque)&&!/^(n[aã]o|false)$/i.test(txt(i.destaque)))}
  function rotulo(i){return typeof i.destaque==='string'&&destacado(i)&&!/^(sim|true)$/i.test(txt(i.destaque))?txt(i.destaque):''}
  var dest=itens.filter(function(i){return rotulo(i)==='Mais pedido'&&numero(i.preco)!==null})[0]||itens.filter(function(i){return destacado(i)&&numero(i.preco)!==null})[0];
  var historia=txt(N.historia);
  var apps=lista(N.delivery).filter(function(l){return txt(l.nome)&&https(l.url)});
  var redes=lista(N.links).filter(function(l){return txt(l.nome)&&https(l.url)});
  var endereco=txt(N.endereco), mapa=https(N.mapa);
  function enderecoBonito(){
    if(!endereco) return '';
    var p=endereco.split(',').map(function(x){return x.trim()});
    if(p.length===7&&/^\d{5}-\d{3}$/.test(p[6])) return esc(p[0]+', '+p[1]+', '+p[2].replace(/^Lj\b/,'Loja'))+' · '+esc(p[3]+', '+p[4])+' · CEP '+esc(p[6]);
    return esc(endereco);
  }
  function precosHtml(i){var p=numero(i.preco),a=numero(i.precoAntes);if(p===null) return '';
    return (a!==null&&a>p?'<s aria-label="de '+brl(a)+'">'+brl(a)+'</s>':'')+(i.aPartirDe===true?'<span class="ap">a partir de</span>':'')+'<b>'+brl(p)+'</b>'}
  function tagsHtml(i,fritas){
    var r=rotulo(i),rl=r.toLowerCase(),seen={},o=[];
    if(r){o.push('<span class="etq">'+esc(r)+'</span>');seen[rl]=1}
    (Array.isArray(i.selos)?i.selos:[]).map(txt).forEach(function(x){if(x&&!seen[x.toLowerCase()]){seen[x.toLowerCase()]=1;o.push('<span>'+esc(x)+'</span>')}});
    if(fritas&&/acompanha[^.]*fritas/i.test(txt(i.desc))) o.push('<span>com fritas</span>');
    return o.length?'<div class="tags">'+o.join('')+'</div>':'';
  }
  var LEVE={'img/destaque/serro.webp':'img/destaque/serro-300.webp','img/destaque/marea.webp':'img/destaque/marea-300.webp'};
  function foto(i){var s=txt(i.foto);if(!s) return '';var w=numero(i.largura)||300,a=numero(i.altura)||300,l=LEVE[s];
    if(l){w=300;a=Math.round(300*(numero(i.altura)||300)/(numero(i.largura)||300))}
    return '<img data-src="'+esc(l||s)+'" alt="'+esc(txt(i.nome))+'" width="'+w+'" height="'+a+'" decoding="async">'}
  function qt(i){return somar&&numero(i.preco)!==null?'<div class="qt" data-nome="'+esc(txt(i.nome))+'"></div>':''}

  /* ---------- sacola (persiste entre as páginas) ---------- */
  var CHAVE='rw-sacola-v5', qtd={};
  function ler(){qtd={};try{var o=JSON.parse(localStorage.getItem(CHAVE)||'{}');if(o&&typeof o==='object') Object.keys(o).forEach(function(k){var q=Math.floor(+o[k]);if(k in porNome&&numero(itens[porNome[k]].preco)!==null&&q>0) qtd[k]=Math.min(99,q)})}catch(e){}}
  function gravar(){try{localStorage.setItem(CHAVE,JSON.stringify(qtd))}catch(e){}}
  if(somar) ler();
  function estado(){var n=0,t=0,apz=false,falta=false,l=[];
    itens.forEach(function(it){var nm=txt(it.nome),q=qtd[nm];if(!q) return;var p=numero(it.preco);n+=q;if(p===null) falta=true;else t+=p*q;if(it.aPartirDe===true) apz=true;
      l.push(q+'x '+nm+(p===null?'':': '+(it.aPartirDe===true?'a partir de ':'')+brlz(p*q)))});
    return {n:n,t:t,ap:apz,tot:falta?'':(apz?'a partir de ':'')+brl(t),totz:falta?'':(apz?'a partir de ':'')+brlz(t),l:l}}

  /* ---------- sacola desenhada ---------- */
  var dentes='';for(var z=0;z<16;z++) dentes+='l.875 -1.6 l.875 1.6 ';
  var SACOLA='<svg viewBox="0 0 48 52" focusable="false"><g class="sc-corpo">'
    +'<path class="sc-boca" d="M8 17 L13.5 11 H42 L36 17 Z" fill="#2b170a"/><path class="sc-boca" d="M13.5 11 H42" stroke="#FF9A66" stroke-width="1"/>'
    +'<g class="sc-it it3"><path d="M31 9 L33.6 2.2" stroke="#F6EDE3" stroke-width="1.5" stroke-linecap="round"/><rect x="26.6" y="9.6" width="7.6" height="11" rx="1.2" fill="#d63a1e"/><rect x="26" y="8.4" width="8.8" height="2.2" rx="1.1" fill="#F6EDE3"/></g>'
    +'<g class="sc-it it2" stroke="#F4C04E" stroke-width="2.1" stroke-linecap="round"><path d="M20.5 9.5 L22.3 19"/><path d="M23.6 7.6 L24.2 19"/><path d="M26.7 8.6 L25.9 19"/><path d="M29.4 10.4 L27.6 19"/></g>'
    +'<g class="sc-it it1"><path d="M10.6 18 C10.6 11.2 14.6 8.6 19 8.6 C23.4 8.6 27.4 11.2 27.4 18 Z" fill="#c8742a"/><path d="M12.6 13.6 C13.4 11.4 15.4 10 17.4 9.7" stroke="#e7a25e" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
    +'<ellipse cx="16" cy="12.6" rx=".95" ry=".55" fill="#F6EDE3"/><ellipse cx="20.4" cy="11.2" rx=".95" ry=".55" fill="#F6EDE3"/><ellipse cx="23.4" cy="13.6" rx=".95" ry=".55" fill="#F6EDE3"/><ellipse cx="19" cy="14.6" rx=".95" ry=".55" fill="#F6EDE3"/></g>'
    +'<path d="M8 17 '+dentes+'V48 Q36 50 34 50 H10 Q8 50 8 48 Z" fill="#FF5500"/>'
    +'<path d="M36 17 L42 11 V44 L36 50 Z" fill="#B83C00"/><path d="M39 14 V47" stroke="#8F3300" stroke-width=".8"/><path d="M8 22 H36" stroke="#E04A00" stroke-width=".8"/>'
    +'<path d="M14.2 39V30.6H18Q20.6 30.6 20.6 33Q20.6 35.4 18 35.4H14.2M18 35.4L20.9 39M22.4 30.6L24.2 39L26.7 33.4L29.2 39L31 30.6" fill="none" stroke="#0F0C0A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
    +'<rect x="16.5" y="41.6" width="11" height="1.6" rx=".8" fill="#0F0C0A"/>'
    +'<g class="sc-aba"><path d="M8 11 H42 V13 L36.4 20 H8 Z" fill="#E64D00"/><path d="M8 20 H36.4 L42 13" stroke="#8F3300" stroke-width="1" fill="none"/><path d="M8 11.6 H42" stroke="#FF9A66" stroke-width=".8"/></g>'
    +'</g></svg><b class="sc-n"></b>';

  /* ---------- cabeçalho: links e sacola ---------- */
  if(!somar){$$('.bolsa').forEach(function(b){b.remove()})}
  $$('.sacola').forEach(function(s){s.innerHTML=SACOLA});
  if(!link){$$('.zap').forEach(function(a){a.remove()})}

  /* ---------- Página inicial ---------- */
  var fotosLentas=[];
  if(PG==='home'){
    // Hero: cartão "Mais pedido"
    var mini=$('.mini');
    if(dest&&mini){
      $('#miniRot').textContent=rotulo(dest)||'Destaque';
      $('#miniNome').textContent=txt(dest.nome);
      var pd=numero(dest.preco),ad=numero(dest.precoAntes);
      $('#miniPreco').innerHTML=ad!==null&&ad>pd?'de <s>'+brl(ad)+'</s> por <b class="nb" style="font-weight:500">'+brl(pd)+'</b>':'<b class="nb" style="font-weight:500">'+brl(pd)+'</b>';
      var mq=$('.qt',mini);mq.setAttribute('data-nome',txt(dest.nome));if(!somar) mq.remove();
    }else if(mini) mini.remove();

    // A casa: números
    var nums=[], ano=historia.match(/\b(19|20)\d{2}\b/), lug=historia.match(/nasceu na cidade d[oa] ([A-ZÀ-Ú][\wÀ-ú]+)/);
    if(ano&&lug) nums.push([ano[0],'nasceu no '+lug[1]]);
    var nh=itens.filter(function(i){return txt(i.categoria)==='Hambúrgueres'}).length;
    if(nh) nums.push([String(nh),'hambúrgueres no cardápio']);
    if(DIAS.every(function(d){var f=turnos(d);return f&&f.length})) nums.push(['7 dias','de portas abertas por semana']);
    if(txt(N.precoPorPessoa)) nums.push([txt(N.precoPorPessoa),'por pessoa, segundo clientes no Google']);
    var nd=$('#nums');
    if(nums.length) nd.innerHTML=nums.map(function(n){return '<div><dt>'+esc(n[0])+'</dt><dd>'+esc(n[1])+'</dd></div>'}).join('');
    else nd.remove();

    // Cardápio: só os hambúrgueres
    var ORDEM=['Serro Burguer','Marea Burguer','Del Rey Burguer','Dodge Charger Burguer'];
    var hb=ORDEM.map(function(n){return itens[porNome[n]]}).filter(function(i){return i&&txt(i.categoria)==='Hambúrgueres'});
    var cd=$('#cards');
    if(hb.length){
      cd.innerHTML=hb.map(function(i){var f=foto(i),l=txt(i.linha)||txt(i.desc);
        return '<article class="cd"><div class="ft">'+f+'</div><div class="tx">'+(rotulo(i)==='Mais pedido'?'<div class="tags"><span class="etq">Mais pedido</span></div>':'')+'<h3>'+esc(txt(i.nome))+'</h3>'+(l?'<p>'+esc(l)+'</p>':'')
          +'<div class="pe"><div class="pc">'+precosHtml(i)+'</div>'+qt(i)+'</div></div></article>'}).join('');
    }else $('#cardapio').remove();

    // Faixa A: frase acende com a rolagem
    var fr=$('#frase'), bt=$('#pedirSerro');
    if(bt){
      if(dest&&somar&&numero(dest.preco)!==null){bt.insertAdjacentHTML('afterbegin','');bt.firstChild.textContent='Pedir o '+txt(dest.nome)+' · '+brl(numero(dest.preco))+' ';bt.setAttribute('data-nome',txt(dest.nome))}
      else bt.remove();
    }
    if(fr){
      (function wrap(no){[].slice.call(no.childNodes).forEach(function(c){
        if(c.nodeType===3){var fg=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t) return;
          if(/^\s+$/.test(t)) fg.appendChild(document.createTextNode(' '));else{var s=document.createElement('span');s.className='p';s.textContent=t;fg.appendChild(s)}});no.replaceChild(fg,c)}
        else if(c.nodeType===1) wrap(c)})})(fr);
      var ps=$$('.p',fr),fx=$('#faixa'),pend=false,vendo=false;
      if(!mov) fr.classList.add('tudo');
      else{
        var acender=function(){var r=fx.getBoundingClientRect(),vh=innerHeight,k=Math.round(Math.max(0,Math.min(1,(vh*.9-r.top)/(r.height*.45)))*ps.length);
          ps.forEach(function(p,j){var on=j<k;if(p._on!==on){p._on=on;p.classList.toggle('on',on)}})};
        var onRol=function(){if(!vendo||pend) return;pend=true;requestAnimationFrame(function(){pend=false;acender()})};
        if('IntersectionObserver' in window){
          new IntersectionObserver(function(es){vendo=es[0].isIntersecting;if(vendo) acender()},{rootMargin:'100px 0px'}).observe(fx);
          addEventListener('scroll',onRol,{passive:true});
        }else fr.classList.add('tudo');
      }
    }

    // Avaliações: citações exatas do Google
    var avals=lista(N.avaliacoes).filter(function(a){return txt(a.nome)&&txt(a.texto)}).slice(0,3), avLink=https(N.avaliacoesLink);
    if(avals.length){
      $('#avs').innerHTML=avals.map(function(a){return '<figure class="av">'+ASPAS+'<blockquote>'+esc(txt(a.texto))+'</blockquote><footer><cite>'+esc(txt(a.nome))+'</cite><small>Google</small></footer></figure>'}).join('');
      if(avLink){var al=$('#avLink');al.href=avLink;al.hidden=false}
    }else $('#avaliacoes').remove();

    // Onde estamos
    var onde=$('#onde');
    var semana=['seg','ter','qua','qui','sex','sab','dom'], alm=[], blocos=[];
    semana.forEach(function(d){var f=turnos(d)||[],t=f.filter(function(x){return min(x[0])<720})[0];if(t) alm.push({d:d,r:t})});
    alm.forEach(function(a){var b=blocos[blocos.length-1];if(b&&b.r[0]===a.r[0]&&b.r[1]===a.r[1]&&semana.indexOf(a.d)===semana.indexOf(b.fim)+1) b.fim=a.d;else blocos.push({ini:a.d,fim:a.d,r:a.r})});
    var falaAlmoco=/almo[cç]o/i.test(historia)||lista(N.duvidas).some(function(d){return /almo[cç]o/i.test(txt(d.pergunta)+' '+txt(d.resposta))});
    var ta=$('#tagAlm');
    if(falaAlmoco&&blocos.length===1){var b=blocos[0];
      ta.textContent='Almoço '+(b.ini===b.fim?'de '+LONGOS[b.ini]:'de '+LONGOS[b.ini]+' a '+LONGOS[b.fim])+' · '+hh(b.r[0]).replace(/h$/,'h')+' às '+hh(b.r[1])+' · no salão ou no delivery';ta.hidden=false}
    else ta.remove();
    if(endereco) $('#end').innerHTML=enderecoBonito();else $('#end').remove();
    var bo=[];
    if(mapa) bo.push('<a class="bt pr sm" href="'+esc(mapa)+'" target="_blank" rel="noopener">Como chegar <i>'+SETA+'</i></a>');
    if(endereco) bo.push('<button type="button" class="bt se sm" id="verMapa">Ver o mapa <i>'+SETA+'</i></button>');
    $('#botsOnde').innerHTML=bo.join('');
    var bo2=apps.map(function(l){return '<a class="bt se sm" href="'+esc(https(l.url))+'" target="_blank" rel="noopener">Pedir pelo '+esc(txt(l.nome))+' <i>'+SETA+'</i></a>'}).join('');
    if(bo2) $('#botsOnde').insertAdjacentHTML('afterend','<div class="par">'+bo2+'</div>');
    var vm=$('#verMapa');
    if(vm) vm.addEventListener('click',function(){var m=$('#mapa'),f=document.createElement('iframe');
      f.title='Mapa: '+endereco;f.setAttribute('referrerpolicy','no-referrer-when-downgrade');f.loading='lazy';f.src='https://www.google.com/maps?q='+encodeURIComponent(endereco)+'&output=embed';m.appendChild(f);m.hidden=false;vm.remove();f.focus()});
    $('#horas').innerHTML=DIAS.slice(1).concat('dom').map(function(d){var f=turnos(d);if(f===undefined) return '';
      return '<tr data-dia="'+d+'"><th scope="row">'+NOMES[d]+'</th><td>'+(f?f.map(function(x){return '<span class="nb">'+hh(x[0])+'–'+hh(x[1])+'</span>'}).join(''):'Fechado')+'</td></tr>'}).join('');

    // Dúvidas
    var duv=lista(N.duvidas).filter(function(d){return txt(d.pergunta)&&txt(d.resposta)});
    if(duv.length) $('#duv').innerHTML=duv.map(function(d){return '<details><summary>'+esc(txt(d.pergunta))+'<span class="pl">'+PLMAIS+'</span></summary><p>'+esc(txt(d.resposta))+'</p></details>'}).join('');
    else $('#duvidas').remove();

    // Faixa final
    var af=$('#appsFim');
    if(apps.length) af.innerHTML=apps.map(function(l){return '<a class="bt se sm" href="'+esc(https(l.url))+'" target="_blank" rel="noopener">'+esc(txt(l.nome))+' <i>'+SETA+'</i></a>'}).join('');
    else af.remove();
    if(!link){var ca=$('.cartao .zap');if(ca) ca.remove()}

    $$('picture img[data-src]').forEach(function(i){fotosLentas.push(i)});
  }

  /* ---------- Cardápio completo ---------- */
  if(PG==='cardapio'){
    var cats=[],por=Object.create(null);
    itens.forEach(function(i){var c=txt(i.categoria)||'Outros';if(!por[c]){por[c]=[];cats.push(c)}por[c].push(i)});
    $('#cats').innerHTML=cats.map(function(c,k){
      return '<section class="cat" id="cat'+k+'" aria-labelledby="h'+k+'"><h2 id="h'+k+'">'+esc(c)+'<small>'+por[c].length+(por[c].length===1?' item':' itens')+'</small></h2>'
        +(c==='Bebidas'?'<p class="nota-cat">Bebidas alcoólicas apenas para maiores de 18 anos.</p>':'')
        +'<div class="rows">'+por[c].map(function(i){var f=foto(i),d=txt(i.desc);
          return '<article class="rw'+(f?'':' sem')+'">'+(f?'<div class="ft">'+f+'</div>':'')+'<div class="tx"><div class="nm">'+tagsHtml(i,false)+'<h3>'+esc(txt(i.nome))+'</h3>'+(d?'<p>'+esc(d)+'</p>':'')+'</div>'
            +'<div class="pe"><div class="pc">'+precosHtml(i)+'</div></div>'+qt(i)+'</div></article>'}).join('')+'</div></section>'}).join('');
    var ch=$('#chips');
    ch.insertAdjacentHTML('afterbegin',cats.map(function(c,k){return '<a href="#cat'+k+'">'+esc(c)+'</a>'}).join(''));
    var cl=$$('a',ch), ind=$('.ind',ch), secs=cl.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}), atual=-1;
    var marcar=function(k){if(k===atual) return;atual=k;cl.forEach(function(a,j){a.classList.toggle('on',j===k);if(j===k) a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
      var a=cl[k];ind.style.transform='translateX('+a.offsetLeft+'px) scaleX('+(a.offsetWidth/100)+')';
      var x=a.offsetLeft-(ch.clientWidth-a.offsetWidth)/2;if(ch.scrollTo) ch.scrollTo({left:Math.max(0,x),behavior:mov?'smooth':'auto'});else ch.scrollLeft=x};
    var espiar=function(){var lim=ch.getBoundingClientRect().bottom+24,k=0;secs.forEach(function(s,j){if(s&&s.getBoundingClientRect().top<=lim) k=j});marcar(k)};
    var ag=false;addEventListener('scroll',function(){if(ag) return;ag=true;requestAnimationFrame(function(){ag=false;espiar()})},{passive:true});
    addEventListener('resize',function(){var k=atual;atual=-1;marcar(k<0?0:k)});
    espiar();requestAnimationFrame(function(){ind.classList.add('pronto')});
    ch.addEventListener('click',function(e){var a=e.target.closest('a');if(!a) return;e.preventDefault();var k=cl.indexOf(a);secs[k].scrollIntoView({behavior:mov?'smooth':'auto',block:'start'});marcar(k)});
  }

  /* ---------- Rodapé (as duas páginas) ---------- */
  (function(){
    var rw=nome.split(/\s+/).pop(); if(rw.length>3) rw=nome.split(/\s+/).map(function(p){return p.charAt(0)}).join('').toUpperCase();
    var fatos=[], ano=historia.match(/\b(19|20)\d{2}\b/), lugar=historia.match(/nasceu na cidade d[oa] ([A-ZÀ-Ú][\wÀ-ú]+)/);
    var linhaFato=(ano&&lugar?'Nasceu no '+lugar[1]+' em '+ano[0]:'')+(tipo?(ano&&lugar?' · ':'')+tipo:'');
    var col=function(t,ls){return '<div><p class="h4">'+t+'</p>'+ls+'</div>'};
    var li=function(h,t,ext){return '<li><a href="'+esc(h)+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+t+'</a></li>'};
    var contato='<ul>'+(link?li(link,'WhatsApp '+esc(txt(N.whatsapp)),1).replace('<a ','<a class="zap-txt" '):'')+'</ul>'+(endereco?'<address>'+enderecoBonito()+'</address>':'');
    var redesL='<ul>'+redes.map(function(l){return li(https(l.url),esc(txt(l.nome)),1)}).join('')+'</ul>';
    var h='<footer class="rodape"><div class="w"><div class="cols">'
      +col('Cardápio','<ul>'+li('index.html#cardapio','Hambúrgueres')+li('cardapio.html','Cardápio completo')+'</ul>')
      +col('A casa','<ul>'+li('index.html#casa','Sobre')+li('index.html#avaliacoes','Avaliações')+li('index.html#onde','Onde estamos')+'</ul>')
      +(link||endereco?col('Contato',contato):'')
      +(redes.length?col('Redes',redesL):'')+'</div>'
      +'<div class="fino">'+(linhaFato?'<p>'+esc(linhaFato)+'</p>':'')+(txt(N.rodape)?'<p>'+esc(txt(N.rodape))+'</p>':'')+(real?'':'<p>Prévia de demonstração, não publicada. Dados ainda não aprovados pela loja.</p>')+'</div>'
      +'<span class="giga" aria-hidden="true">'+esc(rw)+'</span></div></footer>';
    $('#rodape').outerHTML=h;
  })();

  /* ---------- barra do celular ---------- */
  var barra=null;
  if(link){
    document.body.insertAdjacentHTML('beforeend','<div class="barra vazia" id="barra"><div class="w">'+(somar?'<span class="sacola" aria-hidden="true">'+SACOLA+'</span><div class="info"><span class="l1"></span><span class="l2"></span></div>':'')
      +'<a class="bt pr zap" href="'+esc(link)+'" target="_blank" rel="noopener"><span class="lb">Pedir agora</span> <i>'+SETA+'</i></a></div></div>');
    barra=$('#barra');
  }else document.body.style.paddingBottom='0';

  /* ---------- fotos: só baixam perto da tela ---------- */
  fotosLentas=fotosLentas.concat($$('img[data-src]'));
  function soltar(im){var p=im.parentNode;if(p&&p.tagName==='PICTURE') $$('source[data-srcset]',p).forEach(function(s){s.srcset=s.getAttribute('data-srcset');s.removeAttribute('data-srcset')});
    im.src=im.getAttribute('data-src');im.removeAttribute('data-src')}
  var lentas=$$('img[data-src]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){io.unobserve(en.target);soltar(en.target)}})},{rootMargin:'300px 0px'});
    lentas.forEach(function(im){io.observe(im)});
  }else lentas.forEach(soltar);
  document.addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG') return;var ft=i.closest('.ft');
    if(ft){var it=ft.closest('.rw');if(it) it.classList.add('sem');ft.remove();return}
    if(i.closest('picture')) i.closest('picture').remove()},true);

  /* ---------- status e dia de hoje (atualiza a cada minuto) ---------- */
  function atualizar(){
    var t=agora(), s=situacao(t);
    $$('[data-st]').forEach(function(p){p.style.display=s?'':'none';if(!s) return;
      p.classList.toggle('aberto',s.aberto);p.classList.toggle('fechado',!s.aberto);
      var x=$('span',p);if(x.textContent!==s.texto) x.textContent=s.texto});
    $$('tr[data-dia]').forEach(function(tr){var d=tr.getAttribute('data-dia'),eh=d===DIAS[t.d];tr.classList.toggle('hoje',eh);
      tr.firstChild.textContent=NOMES[d]+(eh?' · hoje':'');if(eh) tr.setAttribute('aria-current','date');else tr.removeAttribute('aria-current')});
  }
  atualizar();
  (function tique(){setTimeout(function(){atualizar();tique()},60000-Date.now()%60000+50)})();
  document.addEventListener('visibilitychange',function(){if(!document.hidden) atualizar()});

  /* ---------- hero: parallax bem leve (só transform) ---------- */
  var ph=$('#ph');
  if(ph&&mov){
    var heroEl=$('#inicio'),pp=false;
    addEventListener('scroll',function(){if(pp) return;pp=true;requestAnimationFrame(function(){pp=false;var y=scrollY,hgt=heroEl.offsetHeight;
      if(y<hgt+80) ph.style.transform='translate3d(0,'+(Math.min(y,hgt)*.07).toFixed(1)+'px,0)'})},{passive:true});
  }

  if(!somar) return;

  /* ---------- pedido ---------- */
  var sacolas=$$('.sacola'), saindo=false;
  function pintar(el){var nm=el.getAttribute('data-nome'),n=qtd[nm]||0,e=esc(nm);
    el.innerHTML=(n?'<button type="button" class="mais menos" data-v="-1" aria-label="Tirar '+e+'">'+MENOS+'</button><output>'+n+'</output>':'')+'<button type="button" class="mais" data-v="1" aria-label="Adicionar '+e+(n?', '+n+' no pedido':'')+'">'+MAIS+'</button>'}
  $$('.qt').forEach(pintar);
  var l1=barra&&$('.l1',barra), l2=barra&&$('.l2',barra), info=barra&&$('.info',barra), lb=barra&&$('.lb',barra);
  function visivel(){var b=barra&&$('.sacola',barra);if(b&&!barra.classList.contains('vazia')&&b.offsetParent!==null&&b.getBoundingClientRect().width) return b;
    for(var k=0;k<sacolas.length;k++){var r=sacolas[k].getBoundingClientRect();if(r.width&&sacolas[k].offsetParent!==null) return sacolas[k]}return null}
  function contar(el,v){var de=+el.getAttribute('data-v')||0;el.setAttribute('data-v',v);if(el._raf) cancelAnimationFrame(el._raf);
    if(!mov||de===v||!v||!de){el._cur=v;el.textContent=brl(v);return}
    var t0=null,ini=el._cur!=null?el._cur:de,D=300;
    var passo=function(ts){if(t0===null) t0=ts;var p=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-p,3);el._cur=ini+(v-ini)*e;el.textContent=brl(el._cur);if(p<1) el._raf=requestAnimationFrame(passo);else{el._cur=v;el.textContent=brl(v)}};
    el._raf=requestAnimationFrame(passo)}
  function barrinha(s){var n=s.n;barra.classList.toggle('vazia',!n);barra.classList.remove('emp');lb.textContent=n?'Pedir pelo WhatsApp':'Pedir agora';
    if(!n){l2.setAttribute('data-v',0);return}
    l1.textContent=n+(n===1?' item':' itens')+' · '+(s.tot&&s.ap?'a partir de ':'');
    if(l2._raf) cancelAnimationFrame(l2._raf);
    l2.textContent=s.tot?brl(s.t):'valor no WhatsApp';
    if(info.scrollWidth>info.clientWidth+0.5) barra.classList.add('emp');
    if(s.tot){var ant=+l2.getAttribute('data-v')||0;l2.setAttribute('data-v',ant);contar(l2,s.t)}else l2.setAttribute('data-v',0);
  }
  function mostrar(){var s=estado(),n=s.n;
    sacolas.forEach(function(sc){sc.classList.toggle('n1',n>=1);sc.classList.toggle('n2',n>=3);sc.classList.toggle('n3',n>=5);sc.classList.toggle('cheia',n>0);
      var b=$('.sc-n',sc),v=n?String(n):'';if(b.textContent!==v){var antes=b.textContent;b.textContent=v;if(mov&&n&&antes&&b.animate) b.animate([{transform:'scale(1)'},{transform:'scale(1.3)',offset:.4},{transform:'scale(1)'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)'})}});
    if(barra&&!saindo) barrinha(s);
  }
  function links(){var s=estado(),u=url(s.n?s.l.join('\n')+(s.tot?'\n\nSoma dos itens: '+s.totz:''):''),resumo=s.n+(s.n===1?' item':' itens')+(s.tot?', '+s.tot:'');
    $$('.zap,.zap-txt').forEach(function(a){a.href=u;
      if(a.classList.contains('bolsa')) a.setAttribute('aria-label',s.n?'Sacola com '+resumo+'. Pedir pelo WhatsApp':'Sacola vazia');
      else if(a.classList.contains('zap')){if(s.n) a.setAttribute('aria-label','Pedir pelo WhatsApp: '+resumo);else a.removeAttribute('aria-label')}});
    return s}
  function repintar(){$$('.qt').forEach(pintar);links();mostrar()}
  repintar();
  addEventListener('pageshow',function(e){if(e.persisted){ler();repintar()}});
  addEventListener('storage',function(e){if(e.key===CHAVE){ler();repintar()}});
  var tm;addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){if(barra&&!barra.classList.contains('vazia')) barrinha(estado())},150)});

  function amassar(sc){var g=$('.sc-corpo',sc);if(!mov||!g.animate) return;
    var de=getComputedStyle(g).transform;if(g._a) g._a.cancel();
    g._a=g.animate([{transform:de&&de!=='none'?de:'scale(1,1)'},{transform:'scale(1.12,.84)',offset:.26},{transform:'scale(.95,1.06)',offset:.56},{transform:'scale(1.02,.99)',offset:.8},{transform:'scale(1,1)'}],{duration:420,easing:'cubic-bezier(.33,1,.68,1)'})}
  // A miniatura do item cai em arco dentro da sacola (só transform e opacity, ~450 ms).
  function voar(src,r,sc,pronto){
    var a=sc.getBoundingClientRect(),S=56,feito=false;
    if(!document.body.animate){pronto();return}
    var o=document.createElement('div'),y=document.createElement('div');o.className='voo';o.setAttribute('aria-hidden','true');
    if(src&&r&&r.width){var c=new Image();c.alt='';c.src=src;y.appendChild(c)}else{y.className='ponto';r=null}
    o.appendChild(y);document.body.appendChild(o);
    var x0=r?r.left+r.width/2-S/2:a.left-S, y0=r?r.top+r.height/2-S/2:a.top-140,
        x1=a.left+a.width*.46-S/2, y1=a.top+a.height*.24-S/2,
        topo=Math.min(y0,y1)-Math.min(110,40+Math.abs(x1-x0)*.2),
        s0=r?Math.max(.7,Math.min(1.8,r.height/S)):1, D=450;
    o.animate([{transform:'translateX('+x0+'px)'},{transform:'translateX('+x1+'px)'}],{duration:D,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
    var an=y.animate([
      {transform:'translateY('+y0+'px) scale('+s0+')',opacity:1,easing:'cubic-bezier(.33,1,.68,1)'},
      {transform:'translateY('+topo+'px) scale(.78)',opacity:1,offset:.38,easing:'cubic-bezier(.32,0,.67,0)'},
      {transform:'translateY('+(y1-2)+'px) scale(.5)',opacity:1,offset:.86},
      {transform:'translateY('+(y1+10)+'px) scale(.32)',opacity:0}],{duration:D,fill:'forwards'});
    var fim=function(){if(feito) return;feito=true;o.remove();pronto()};
    an.onfinish=fim;an.oncancel=fim;setTimeout(fim,D+250);
  }
  function mudar(nm,v,origem){
    qtd[nm]=Math.min(99,Math.max(0,(qtd[nm]||0)+v));if(!qtd[nm]) delete qtd[nm];gravar();
    var foco=origem&&origem.closest('.qt');
    $$('.qt[data-nome="'+nm.replace(/"/g,'\\"')+'"]').forEach(pintar);
    if(foco){var nv=$('[data-v="'+v+'"]',foco)||$('.mais',foco);if(nv) nv.focus()}
    var s=links();
    $('#voz').textContent=nm+': '+(qtd[nm]||0)+'. Pedido com '+s.n+(s.n===1?' item':' itens')+(s.tot?', '+s.tot:'');
    if(barra&&s.n&&barra.classList.contains('vazia')&&!saindo) barrinha(s);
    var sc=v>0&&mov?visivel():null;
    if(sc){
      var cx=origem&&origem.closest('.cd,.rw,.mini,.fx-in'),im=cx&&$('.ft img',cx),src=null,r=null;
      if(!im&&cx&&cx.classList.contains('mini')) im=$('#ph img');
      if(im&&im.complete&&im.naturalWidth){src=im.currentSrc||im.src;r=im.getBoundingClientRect()}
      else if(cx&&cx.classList.contains('fx-in')){var it=itens[porNome[nm]],f=txt(it.foto);if(f){src=LEVE[f]||f;r=origem.getBoundingClientRect();r={left:r.left+r.width/2-28,top:r.top-20,width:56,height:56}}}
      voar(src,r,sc,function(){amassar(sc);mostrar()});
    }else mostrar();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.mais');
    if(b){var q=b.closest('.qt');if(q) mudar(q.getAttribute('data-nome'),+b.getAttribute('data-v'),b);return}
    var pb=e.target.closest('#pedirSerro');
    if(pb){mudar(pb.getAttribute('data-nome'),1,pb)}
  });

  // Pedir pelo WhatsApp com itens: a sacola fecha, sai para entrega, e o WhatsApp abre com a lista.
  document.addEventListener('click',function(e){
    var a=e.target.closest('a.zap');if(!a||!mov||e.button||e.metaKey||e.ctrlKey||e.shiftKey) return;
    var s=estado(),sc=visivel();if(!s.n||!sc||!sc.animate) return;
    e.preventDefault();if(saindo) return;saindo=true;
    var u=a.href,aberto=false;
    var abrir=function(){if(aberto) return;aberto=true;var w=null;try{w=window.open(u,'_blank')}catch(x){}if(w){try{w.opener=null}catch(x){}}else location.href=u};
    setTimeout(abrir,450);
    var naBarra=!!sc.closest('.barra');
    if(naBarra){barra.classList.remove('emp');l1.textContent='Saiu para entrega!';if(l2._raf) cancelAnimationFrame(l2._raf);l2.textContent='';if(info.scrollWidth>info.clientWidth) l1.textContent='Saiu!'}
    sc.classList.add('fechada');
    var sai=null;
    setTimeout(function(){if(!saindo) return;sai=sc.animate(naBarra?[{transform:'none',opacity:1},{transform:'translateX(4px) rotate(3deg)',opacity:1,offset:.2},{transform:'translateX(-90px) rotate(-10deg)',opacity:0}]:[{transform:'none',opacity:1},{transform:'translateY(3px)',opacity:1,offset:.2},{transform:'translateY(-36px) scale(.9)',opacity:0}],{duration:320,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'})},100);
    setTimeout(function(){
      if(sai) sai.cancel();sc.classList.remove('fechada');saindo=false;mostrar();
      sc.animate([{transform:'translateX(-18px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'});
    },1400);
  });
  }
})();
