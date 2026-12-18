/* Selector de país para WhatsApp · Juaquin 365
   Uso: <input type="tel" data-phone> y luego J365Phone.full(input) → "+598 99123456" */
(() => {
  const C = [
    ['uy','Uruguay','598'],['ar','Argentina','54'],['br','Brasil','55'],['cl','Chile','56'],['py','Paraguay','595'],
    ['bo','Bolivia','591'],['pe','Perú','51'],['co','Colombia','57'],['ec','Ecuador','593'],['ve','Venezuela','58'],
    ['mx','México','52'],['us','Estados Unidos','1'],['es','España','34'],
    ['cr','Costa Rica','506'],['pa','Panamá','507'],['do','Rep. Dominicana','1'],['pr','Puerto Rico','1'],['gt','Guatemala','502'],
    ['hn','Honduras','504'],['sv','El Salvador','503'],['ni','Nicaragua','505'],['cu','Cuba','53'],['ca','Canadá','1'],
    ['it','Italia','39'],['fr','Francia','33'],['de','Alemania','49'],['pt','Portugal','351'],['gb','Reino Unido','44'],
    ['ie','Irlanda','353'],['nl','Países Bajos','31'],['ch','Suiza','41'],['il','Israel','972'],['au','Australia','61'],['nz','Nueva Zelanda','64']
  ];
  const TOP = 13; // los primeros se muestran arriba, separados
  const flag = c => `https://flagcdn.com/w40/${c}.png`;
  const css = `
  .ph{position:relative}
  .ph__btn{position:absolute;left:1px;top:1px;bottom:1px;display:flex;align-items:center;gap:7px;padding:var(--ph-pt,0) 14px 0 14px;border:0;background:none;cursor:pointer;font:inherit;font-size:15px;font-weight:600;color:var(--ink,#141414);border-radius:14px 0 0 14px;z-index:2}
  .ph__btn img,.ph__li img{width:22px;height:16px;border-radius:3px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.08);flex:none}
  .ph__btn svg{width:10px;height:10px;opacity:.55;transition:transform .2s}
  .ph.open .ph__btn svg{transform:rotate(180deg)}
  .ph__btn::after{content:"";position:absolute;right:0;top:28%;bottom:28%;width:1px;background:var(--line,#e8e4dc);margin-top:calc(var(--ph-pt,0px)/2)}
  .ph input{padding-left:var(--ph-pl,118px)!important}
  .ph__menu{position:absolute;left:0;top:calc(100% + 6px);width:min(300px,100%);min-width:250px;background:#fff;border:1px solid var(--line,#e8e4dc);border-radius:18px;box-shadow:0 24px 60px -18px rgba(20,20,20,.28);z-index:60;overflow:hidden;display:none}
  .ph.open .ph__menu{display:block;animation:phIn .18s ease}
  @keyframes phIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
  .ph__q{display:block;width:100%;border:0!important;border-bottom:1px solid var(--line,#e8e4dc)!important;border-radius:0!important;padding:13px 14px!important;font:inherit;font-size:14px;outline:none;background:#fff!important;box-shadow:none!important}
  .ph__list{max-height:264px;overflow:auto;padding:6px;margin:0;list-style:none}
  .ph__li{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;cursor:pointer;font-size:14px}
  .ph__li span{flex:1}
  .ph__li b{font-weight:600;color:var(--mute,#8d8980);font-size:13px}
  .ph__li:hover,.ph__li.hi{background:var(--paper,#f6f4f0)}
  .ph__li.sel b{color:var(--brand,#fe750a)}
  .ph__sep{height:1px;background:var(--line,#e8e4dc);margin:6px 4px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function enhance(input) {
    if (input._ph) return;
    const wrap = document.createElement('div'); wrap.className = 'ph';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ph__btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-label', 'Código de país');
    const menu = document.createElement('div'); menu.className = 'ph__menu';
    menu.innerHTML = '<input class="ph__q" type="text" placeholder="Buscar país o código" autocomplete="off" aria-label="Buscar país"><ul class="ph__list" role="listbox"></ul>';
    wrap.insertBefore(btn, input); wrap.appendChild(menu);
    const q = menu.querySelector('.ph__q'), ul = menu.querySelector('.ph__list');
    let cur = C[0], items = [], hi = -1;

    const setBtn = () => { btn.innerHTML = `<img src="${flag(cur[0])}" alt="">+${cur[2]}<svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`; btn.title = cur[1]; input.placeholder = cur[0] === 'uy' ? '99 123 456' : 'Tu número'; fit(); };
    const fit = () => requestAnimationFrame(() => { const w = btn.offsetWidth; if (w) input.style.setProperty('padding-left', (w + 14) + 'px', 'important'); });
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function render() {
      const t = norm(q.value.trim().replace(/^\+/, ''));
      ul.innerHTML = ''; items = []; hi = -1;
      C.forEach((c, i) => {
        if (t && !norm(c[1]).includes(t) && !c[2].startsWith(t)) return;
        if (!t && i === TOP) { const s = document.createElement('li'); s.className = 'ph__sep'; ul.appendChild(s); }
        const li = document.createElement('li'); li.className = 'ph__li' + (c === cur ? ' sel' : ''); li.setAttribute('role', 'option');
        li.innerHTML = `<img src="${flag(c[0])}" alt="" loading="lazy"><span>${c[1]}</span><b>+${c[2]}</b>`;
        li.onclick = () => pick(c); ul.appendChild(li); items.push([li, c]);
      });
    }
    function open() { wrap.classList.add('open'); q.value = ''; render(); setTimeout(() => q.focus(), 0); }
    function close() { wrap.classList.remove('open'); }
    function pick(c) { cur = c; setBtn(); close(); input.focus(); }
    function move(d) { if (!items.length) return; if (hi >= 0) items[hi][0].classList.remove('hi'); hi = (hi + d + items.length) % items.length; items[hi][0].classList.add('hi'); items[hi][0].scrollIntoView({ block: 'nearest' }); }

    btn.onclick = () => wrap.classList.contains('open') ? close() : open();
    q.oninput = render;
    q.onkeydown = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); const it = items[hi >= 0 ? hi : 0]; if (it) pick(it[1]); }
      else if (e.key === 'Escape') { close(); btn.focus(); }
    };
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
    // Si pegan un número con +código, elegir el país solo
    input.addEventListener('input', () => {
      const v = input.value.trim();
      if (!v.startsWith('+')) return;
      const d = v.replace(/\D/g, '');
      const m = C.filter(c => d.startsWith(c[2])).sort((a, b) => b[2].length - a[2].length)[0];
      if (m && m[2] !== '1') { cur = m; setBtn(); input.value = d.slice(m[2].length); }
    });
    input._ph = { get: () => cur };
    setBtn();
    if (document.fonts) document.fonts.ready.then(fit);
    new ResizeObserver(fit).observe(btn);
  }

  window.J365Phone = {
    full(input) {
      const c = input._ph ? input._ph.get() : C[0];
      let d = input.value.replace(/\D/g, '');
      if (input.value.trim().startsWith('+')) return '+' + d;
      if (c[0] !== 'it') d = d.replace(/^0+/, '');
      return d ? `+${c[2]} ${d}` : '';
    },
    digits(input) { return input.value.replace(/\D/g, '').replace(/^0+/, ''); }
  };
  const init = () => document.querySelectorAll('input[data-phone]').forEach(enhance);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
