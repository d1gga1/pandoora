/* Pan.door.a — "Dal vero": lavori realizzati nelle schede porta dello shop. Dati: /shop/data/lavori.json (generato da _seo-tools/lavori/build_lavori.py) */
(function(){
  var id=document.body.dataset.id||(document.querySelector('main.pdp')||{dataset:{}}).dataset.id,hero=document.getElementById('pdp-cfg');
  if(!id||!hero||document.getElementById('dal-vero'))return;
  var m=location.pathname.match(/^\/([a-z]{2})\//),lg=m?m[1]:'it';
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  fetch('/shop/data/lavori.json').then(function(r){return r.json()}).then(function(D){
    var line=D.lines[id],t=D.t[lg],W=D.w[lg];if(!line||!t||!W)return;
    var ex=D.works.filter(function(w){return w.models.indexOf(id)>=0&&W[w.id]}),same=ex.length>0;
    var L=(same?ex:D.works.filter(function(w){return w.line===line&&W[w.id]})).slice(0,3);if(!L.length)return;
    var h=same?t[1]:t[3],s=same?t[2]:t[4];
    function th(x){return D.base+x+'-480.webp'}
    function cards(){return L.map(function(w){var i=W[w.id];return '<a class="pdp-real-c" href="'+esc(i[2])+'"><div class="pdp-real-ph"><span><img src="'+D.base+w.imgs[0]+'-900.webp" alt="'+esc(i[0]+' – '+i[1])+'" loading="lazy" decoding="async" width="675" height="900"></span>'+w.imgs.slice(1,3).map(function(x){return '<span><img src="'+th(x)+'" alt="" loading="lazy" decoding="async" width="480" height="640"></span>'}).join('')+'</div><div class="pdp-real-tx"><small>'+esc(i[1])+'</small><b>'+esc(i[0])+'</b><em>'+esc(t[5])+' ('+w.imgs.length+') →</em></div></a>'}).join('')}
    var sec=document.createElement('section');sec.className='s-wrap pdp-sec pdp-real';sec.id='dal-vero';sec.setAttribute('aria-labelledby','dal-vero-h');
    sec.innerHTML='<div class="pdp-h"><span class="pdp-k">'+esc(t[0])+'</span><h2 id="dal-vero-h">'+esc(h)+'</h2><p>'+esc(s)+(lg==='it'?' <a href="/i-nostri-lavori/">Tutti i lavori sulla mappa</a>':'')+'</p></div><div class="pdp-real-g">'+cards()+'</div>';
    hero.after(sec);
    function jump(e){e.preventDefault();sec.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
    var pr=document.querySelector('.pdp-buy .sp-price');
    if(pr){var a=document.createElement('a');a.className='pdp-realchip';a.href='#dal-vero';a.innerHTML='<span>'+L.reduce(function(o,w){return o.concat(w.imgs.slice(0,2))},[]).slice(0,3).map(function(x){return '<img src="'+th(x)+'" alt="" width="44" height="44">'}).join('')+'</span><span>'+esc(h)+'</span><i aria-hidden="true">↓</i>';a.onclick=jump;pr.after(a)}
    var tb=document.querySelector('.pdp-tabs .s-wrap');if(tb){var l=document.createElement('a');l.href='#dal-vero';l.textContent=t[0];l.onclick=jump;tb.prepend(l)}
    var n=0;(function thumb(){var box=document.getElementById('pdp-thumbs');if(!box)return;if(!box.children.length){if(n++<20)setTimeout(thumb,250);return}
      var b=document.createElement('button');b.type='button';b.className='pdp-realth';b.innerHTML='<span><img src="'+th(L[0].imgs[0])+'" alt=""></span>'+esc(t[0]);b.onclick=jump;box.appendChild(b)})();
  }).catch(function(){});
})();
