/* Selettore colori RAL delle porte laccate: ricolora la foto della porta nel browser. */
(function(){
  var box=document.getElementById('prova');if(!box)return;
  var $=function(s){return box.querySelector(s)},$$=function(s){return [].slice.call(box.querySelectorAll(s))};
  var cv=$('canvas'),stage=$('.rp-stage'),cache={},job=0;
  function s2l(c){c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
  function l2s(c){c=c<0?0:c>1?1:c;return(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055)*255}
  function y2L(Y){return Y>.008856?116*Math.cbrt(Y)-16:903.3*Y}
  function L2y(L){return L>8?Math.pow((L+16)/116,3):L/903.3}
  function img(u){return new Promise(function(ok,ko){var i=new Image();i.onload=function(){ok(i)};i.onerror=ko;i.src=u})}
  function px(i){var c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)}
  function prep(m){
    if(cache[m])return cache[m];
    var b='/assets/porte/ral/base-'+m;
    cache[m]=Promise.all([img(b+'.webp'),img(b+'_metal.png')]).then(function(r){
      var a=px(r[0]),k=px(r[1]),n=a.width*a.height,d=new Float32Array(n),h=new Uint32Array(1001),c=0,i,L;
      for(i=0;i<n;i++){L=y2L(.2126*s2l(a.data[i*4])+.7152*s2l(a.data[i*4+1])+.0722*s2l(a.data[i*4+2]));d[i]=L;if(a.data[i*4+3]>128){h[Math.max(0,Math.min(1000,Math.round(L*10)))]++;c++}}
      var t=0,ref=90;for(i=0;i<=1000;i++){t+=h[i];if(t>=c*.7){ref=i/10;break}}
      for(i=0;i<n;i++)d[i]=Math.max(-100,Math.min(100,d[i]-ref));
      return{w:a.width,h:a.height,a:a.data,k:k.data,d:d};
    });
    cache[m].catch(function(){delete cache[m]});
    return cache[m];
  }
  function paint(m,hex){
    var id=++job;
    prep(m).then(function(D){
      if(id!==job)return;
      var t=[1,3,5].map(function(i){return s2l(parseInt(hex.substr(i,2),16))}),Y=Math.max(.2126*t[0]+.7152*t[1]+.0722*t[2],1e-4),T=y2L(Y),g=1+(1-T/100)*.5,lut=new Uint8ClampedArray(6003);
      for(var q=0;q<=2000;q++){var d=q/10-100,L=(d>=0||T>45)?T+g*d:T*(1+Math.max(d,-60)/75);L=Math.max(0,Math.min(100,L));var f=L2y(L)/Y,e=T<32?.016*(32-T)/32*Math.max(0,Math.min(1.25,1+d/28)):0;for(var c=0;c<3;c++)lut[q*3+c]=l2s(t[c]*f+e)}
      cv.width=D.w;cv.height=D.h;var x=cv.getContext('2d'),o=x.createImageData(D.w,D.h),n=D.w*D.h;
      for(var i=0,j=0;i<n;i++,j+=4){var al=D.a[j+3];o.data[j+3]=al;if(!al)continue;var b=Math.round((D.d[i]+100)*10)*3,k=D.k[j]/255;for(c=0;c<3;c++)o.data[j+c]=lut[b+c]*(1-k)+D.a[j+c]*k}
      x.putImageData(o,0,0);stage.classList.add('on');
    }).catch(function(){});
  }
  var st={r:'7016',m:'2-bugne',w:'#f4f1ea'},sw=$$('.rp-sw');
  function find(r){return sw.filter(function(b){return b.dataset.r===r})[0]}
  function upd(push){
    var b=find(st.r),mb=$('.rp-m[data-m="'+st.m+'"]'),ds=box.dataset,txt=ds.msg?ds.msg.replace('{r}',st.r).replace('{m}',mb.textContent)+' ':'Vorrei un preventivo per porte laccate RAL '+st.r+' ('+b.dataset.n+'), modello '+mb.textContent+'. Numero di porte e misure: ';
    sw.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    $$('.rp-m').forEach(function(x){x.setAttribute('aria-pressed',x===mb)});
    $$('.rp-w').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.w===st.w)});
    stage.style.setProperty('--wall',st.w);
    $('.rp-code').textContent='RAL '+st.r;$('.rp-name').textContent=b.dataset.n;$('.rp-chip').style.background=b.dataset.h;
    $('.rp-price').textContent=ds.price?ds.price.replace('{p}',mb.dataset.p):'Da '+mb.dataset.p+' € + IVA, montata in Veneto, Friuli e Lombardia';
    $('.rp-wa').href='https://wa.me/393884706887?text='+encodeURIComponent(txt);$('.rp-pv').href=ds.pv?ds.pv+(ds.pm?'?m='+encodeURIComponent(txt):''):'/preventivo/?m='+encodeURIComponent(txt);
    cv.setAttribute('aria-label',mb.textContent+' RAL '+st.r+' '+b.dataset.n);
    paint(st.m,b.dataset.h);
    if(push)try{var u=new URL(location.href);u.searchParams.set('ral',st.r);history.replaceState(null,'',u)}catch(e){}
  }
  sw.forEach(function(b){b.addEventListener('click',function(){st.r=b.dataset.r;upd(true)})});
  $$('.rp-m').forEach(function(b){b.addEventListener('click',function(){st.m=b.dataset.m;upd()})});
  $$('.rp-w').forEach(function(b){b.addEventListener('click',function(){st.w=b.dataset.w;upd()})});
  [].forEach.call(document.querySelectorAll('.rp-go'),function(a){a.addEventListener('click',function(){st.r=a.dataset.r;upd(true)})});
  var q=$('.rp-q'),fam='';
  function filt(){
    var v=q.value.toLowerCase().replace(/ral/g,'').trim(),n=0;
    sw.forEach(function(b){var on=v?(b.dataset.r+' '+b.dataset.n.toLowerCase()).indexOf(v)>=0:(!fam||b.dataset.r[0]===fam);b.hidden=!on;if(on)n++});
    $('.rp-none').hidden=n>0;
    if(/^\d{4}$/.test(v)&&find(v)&&st.r!==v){st.r=v;upd(true)}
  }
  q.addEventListener('input',filt);
  $$('.rp-f').forEach(function(b){b.addEventListener('click',function(){fam=b.dataset.f;q.value='';$$('.rp-f').forEach(function(x){x.setAttribute('aria-pressed',x===b)});filt()})});
  var p=new URLSearchParams(location.search).get('ral');if(p&&find(p))st.r=p;
  upd();
})();
