/* НОВОГОДНЯЯ ТЕМА (ВРЕМЕННАЯ) — снег, гирлянда, сугроб, поздравление.
   Удаляется вместе со строкой подключения в index.html. */
(function(){
  if (window.__nyTheme) return; window.__nyTheme = true;
  var d = document;
  function ready(f){ d.readyState==='loading' ? d.addEventListener('DOMContentLoaded',f) : f(); }

  ready(function(){
    d.body.classList.add('newyear-theme');

    /* гирлянда */
    var g = d.createElement('div'); g.className='ny-garland'; g.setAttribute('aria-hidden','true');
    var n = Math.max(10, Math.round(innerWidth/38)); var h='';
    for (var i=0;i<n;i++) h+='<i></i>';
    g.innerHTML = h; d.body.appendChild(g);

    /* сугроб */
    var s = d.createElement('div'); s.className='ny-drift'; s.setAttribute('aria-hidden','true');
    d.body.appendChild(s);

    /* поздравление над контентом */
    var main = d.getElementById('main-content');
    if (main){
      var gr = d.createElement('div'); gr.className='ny-greeting';
      gr.textContent = '🎄 С наступающим Новым 2027 годом! 🎅';
      main.parentNode.insertBefore(gr, main);
    }

    /* снег */
    var c = d.createElement('canvas'); c.id='ny-snow'; c.setAttribute('aria-hidden','true');
    d.body.appendChild(c);
    var x = c.getContext('2d'), W, H, dpr = Math.min(devicePixelRatio||1, 2), flakes = [];
    function size(){ W=innerWidth; H=innerHeight; c.width=W*dpr; c.height=H*dpr; x.setTransform(dpr,0,0,dpr,0,0); }
    function make(top){
      var z = Math.random();                       // глубина: 0 далеко, 1 близко
      return { x:Math.random()*W, y: top ? -10 : Math.random()*H,
               r: 1 + z*3.2, v: .5 + z*1.6, a: .35 + z*.55,
               p: Math.random()*6.28, w: .4 + Math.random()*.9 };
    }
    function fill(){
      var cnt = Math.round(Math.min(160, Math.max(60, W*H/9000)));
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) cnt = Math.round(cnt/3);
      flakes = []; for (var i=0;i<cnt;i++) flakes.push(make(false));
    }
    size(); fill();
    addEventListener('resize', function(){ size(); fill(); });

    var t = 0;
    (function tick(){
      t += .01; x.clearRect(0,0,W,H);
      for (var i=0;i<flakes.length;i++){
        var f = flakes[i];
        f.y += f.v; f.x += Math.sin(t*f.w + f.p) * .6 + .15;
        if (f.y > H+6 || f.x > W+6){ flakes[i] = make(true); continue; }
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283);
        x.fillStyle = 'rgba(255,255,255,'+f.a+')';
        if (f.r > 2.6){ x.shadowBlur = 6; x.shadowColor = 'rgba(190,230,255,.8)'; } else x.shadowBlur = 0;
        x.fill();
      }
      requestAnimationFrame(tick);
    })();
  });
})();
