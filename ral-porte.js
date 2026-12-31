/* Selettore colori RAL delle porte laccate: ricolora la foto della porta nel browser. */
(function(){
  var box=document.getElementById('prova');if(!box)return;
  var $=function(s){return box.querySelector(s)},$$=function(s){return [].slice.call(box.querySelectorAll(s))};
  var cv=$('canvas'),stage=$('.rp-stage'),cache={},job=0;
  function s2l(c){c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
  function l2s(c){c=c<0?0:c>1?1:c;return(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055)*255}
  function y2L(Y){return Y>.008856?116*Math.cbrt(Y)-16:903.3*Y}
  function L2y(L){return L>8?Math.pow((L+16)/116,3):L/903.3}
  /* tabelle: potenze e radici si calcolano una volta sola, non per ogni punto della foto (31/12/2026: sul telefono da 900 a meno di 100 ms) */
  var S=new Float32Array(256),T=new Float32Array(4098),z;for(z=0;z<256;z++)S[z]=s2l(z);for(z=0;z<4098;z++)T[z]=y2L(z*z/16777216);
  function img(u){return new Promise(function(ok,ko){var i=new Image();i.onload=function(){ok(i)};i.onerror=ko;i.src=u})}
  function px(i){var c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)}
  function prep(m){
    if(cache[m])return cache[m];
    var b='/assets/porte/ral/base-'+m;
    cache[m]=Promise.all([img(b+'.webp'),img(b+'_metal.png')]).then(function(r){
      var a=px(r[0]),k=px(r[1]),n=a.width*a.height,p=a.data,d=new Float32Array(n),h=new Uint32Array(1001),v=new Uint16Array(n),c=0,i,j,L;
      for(i=j=0;i<n;i++,j+=4){if(!p[j+3])continue;L=T[Math.sqrt(.2126*S[p[j]]+.7152*S[p[j+1]]+.0722*S[p[j+2]])*4096+.5|0];d[i]=L;if(p[j+3]>128){h[L*10+.5|0]++;c++}}
      var t=0,ref=90;for(i=0;i<=1000;i++){t+=h[i];if(t>=c*.7){ref=i/10;break}}
      for(i=0;i<n;i++)v[i]=Math.max(0,Math.min(2000,(d[i]-ref+100)*10+.5|0));
      return{w:a.width,h:a.height,a:p,k:k.data,v:v};
    });
    cache[m].catch(function(){delete cache[m]});
    return cache[m];
  }
  function paint(m,hex){
    var id=++job;
    // prima si vede il pulsante premuto, poi si ricolora la porta
    new Promise(function(ok){requestAnimationFrame(function(){setTimeout(ok,0)})}).then(function(){return id===job?prep(m):null}).then(function(D){
      if(!D||id!==job)return;
      var t=[1,3,5].map(function(i){return s2l(parseInt(hex.substr(i,2),16))}),Y=Math.max(.2126*t[0]+.7152*t[1]+.0722*t[2],1e-4),T=y2L(Y),g=1+(1-T/100)*.5,lut=new Uint8ClampedArray(6003),pieno=new Uint32Array(2001);
      for(var q=0;q<=2000;q++){var d=q/10-100,L=(d>=0||T>45)?T+g*d:T*(1+Math.max(d,-60)/75);L=Math.max(0,Math.min(100,L));var f=L2y(L)/Y,e=T<32?.016*(32-T)/32*Math.max(0,Math.min(1.25,1+d/28)):0;for(var c=0;c<3;c++)lut[q*3+c]=l2s(t[c]*f+e);pieno[q]=(255<<24|lut[q*3+2]<<16|lut[q*3+1]<<8|lut[q*3])>>>0}
      cv.width=D.w;cv.height=D.h;var x=cv.getContext('2d'),o=x.createImageData(D.w,D.h),od=o.data,o32=new Uint32Array(od.buffer),n=D.w*D.h;
      for(var i=0,j=0;i<n;i++,j+=4){var al=D.a[j+3];if(!al)continue;var b=D.v[i],k=D.k[j]/255;if(al===255&&!k){o32[i]=pieno[b];continue}b*=3;od[j+3]=al;for(c=0;c<3;c++)od[j+c]=lut[b+c]*(1-k)+D.a[j+c]*k}
      x.putImageData(o,0,0);stage.classList.add('on');
    }).catch(function(){});
  }
  var st={r:'7016',m:'2-bugne',w:'#f4f1ea'},sw=$$('.rp-sw');
  function find(r){return sw.filter(function(b){return b.dataset.r===r})[0]}
  function segna(l,b){l.forEach(function(x){var v=String(x===b);if(x.getAttribute('aria-pressed')!==v)x.setAttribute('aria-pressed',v)})}
  function upd(push){
    var b=find(st.r),mb=$('.rp-m[data-m="'+st.m+'"]'),ds=box.dataset,txt=ds.msg?ds.msg.replace('{r}',st.r).replace('{m}',mb.textContent)+' ':'Vorrei un preventivo per porte laccate RAL '+st.r+' ('+b.dataset.n+'), modello '+mb.textContent+'. Numero di porte e misure: ';
    segna(sw,b);
    segna($$('.rp-m'),mb);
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
