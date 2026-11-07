/* НОВОГОДНЯЯ ТЕМА (ВРЕМЕННАЯ) — гирлянда, сугроб, поздравление.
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
  });
})();
