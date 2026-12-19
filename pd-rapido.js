/* Preventivo rapido porte: rimpicciolisce le foto del telefono prima dell'invio (il server accetta 12 MB in tutto). L'invio lo fa pd-moduli.js */
(function () {
  var f = document.getElementById('pq-foto'); if (!f || !window.DataTransfer || !window.createImageBitmap) return;
  var box = document.getElementById('pq-nomi');
  f.addEventListener('change', function () {
    if (f.dataset.ok) { delete f.dataset.ok; return; }
    var l = [].slice.call(f.files, 0, 4); if (!l.length) { if (box) box.textContent = ''; return; }
    Promise.all(l.map(function (x) {
      if (!/^image\//.test(x.type) || x.size < 9e5) return x;
      return createImageBitmap(x).then(function (b) {
        var k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas');
        c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
        c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
        return new Promise(function (r) { c.toBlob(function (z) { r(z ? new File([z], x.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : x); }, 'image/jpeg', .82); });
      }).catch(function () { return x; });
    })).then(function (o) {
      try { var d = new DataTransfer(); o.forEach(function (x) { d.items.add(x); }); f.files = d.files; } catch (e) {}
      if (box) box.textContent = o.map(function (x) { return x.name; }).join(', ');
    });
  });
})();
