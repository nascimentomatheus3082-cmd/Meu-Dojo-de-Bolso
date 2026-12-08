/* Dojô de Bolso — landing page direta com VSL (lp/). Sem quiz: vídeo → por dentro → planos → página de oferta (bumps) → Cakto. */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  // Preços e garantia vêm do config.js (mesmos da Cakto)
  $$('[data-preco]').forEach(e => e.textContent = CONFIG.precos[e.dataset.preco] || '');
  $$('[data-garantia]').forEach(e => e.textContent = CONFIG.garantiaDias);

  /* ── VSL: começa mudo; o toque liga o som e volta para o começo ── */
  const vsl = $('#vsl'), v = $('#vslVideo'), prog = $('#vslProg');
  const marcos = { 25: false, 50: false, 75: false, 95: false };
  let comSom = false;
  function ligarSom() {
    if (comSom) { v.paused ? v.play() : v.pause(); return; }
    comSom = true; vsl.classList.add('com-som');
    v.muted = false; v.currentTime = 0; v.play().catch(() => {});
    track('VslSom', {}, true);
  }
  $('#vslSom').addEventListener('click', ligarSom);
  v.addEventListener('click', ligarSom);
  v.addEventListener('timeupdate', () => {
    if (!v.duration) return;
    const p = (v.currentTime / v.duration) * 100;
    prog.style.width = p + '%';
    if (!comSom) return;
    Object.keys(marcos).forEach(m => { if (!marcos[m] && p >= +m) { marcos[m] = true; track('VslAssistiu' + m, {}, true); } });
  });
  // mudo: fica repetindo como chamariz; com som: para no fim
  v.addEventListener('ended', () => { if (!comSom) { v.currentTime = 0; v.play().catch(() => {}); } else { fixo(true); } });

  /* ── Carrossel das telas ── */
  const telas = $('#telas'), figs = $$('.tela-app'), pontos = $('#telasPontos');
  pontos.innerHTML = figs.map(() => '<span></span>').join('');
  const marcar = () => {
    const c = telas.scrollLeft + telas.clientWidth / 2;
    let i = 0, d = Infinity;
    figs.forEach((f, k) => { const m = f.offsetLeft + f.offsetWidth / 2; if (Math.abs(m - c) < d) { d = Math.abs(m - c); i = k; } });
    [...pontos.children].forEach((p, k) => p.classList.toggle('on', k === i));
    return i;
  };
  telas.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
  const ir = n => { const i = Math.max(0, Math.min(figs.length - 1, marcar() + n)); telas.scrollTo({ left: figs[i].offsetLeft - (telas.clientWidth - figs[i].offsetWidth) / 2, behavior: 'smooth' }); };
  $('#telasAnt').onclick = () => ir(-1); $('#telasProx').onclick = () => ir(1);
  marcar();
  let viuTelas = false;
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !viuTelas) { viuTelas = true; track('ViuPorDentro', {}, true); } }), { threshold: 0.4 }).observe(telas);

  /* ── Essencial: escolha da faixa (vai junto para a oferta e para a Cakto) ── */
  let faixa = new URLSearchParams(location.search).get('faixa');
  if (!FAIXAS.some(f => f.id === faixa)) faixa = 'azul';
  const caixa = $('#faixas');
  const desenhar = () => {
    caixa.innerHTML = FAIXAS.map(f => `<button type="button" role="radio" aria-checked="${f.id === faixa}" data-f="${f.id}"><i style="background:${f.cor}"></i>${f.nome}</button>`).join('');
    $$('[data-faixa-nome]').forEach(e => e.textContent = FAIXAS.find(f => f.id === faixa).nome.toLowerCase());
    links();
  };
  caixa.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { faixa = b.dataset.f; desenhar(); } });

  /* ── Botões dos planos: levam a URL do anúncio (UTMs, fbclid) para a página de oferta ── */
  function links() {
    const q = new URLSearchParams(location.search);
    $$('[data-plano]').forEach(a => {
      const u = new URLSearchParams(q);
      u.set('plano', a.dataset.plano);
      if (a.dataset.plano === 'essencial') u.set('faixa', faixa); else u.delete('faixa');
      a.href = '../oferta/?' + u.toString();
    });
  }
  $$('[data-plano]').forEach(a => a.addEventListener('click', () => track('EscolheuPlano', { plano: a.dataset.plano, origem: 'lp' }, true)));
  $$('[data-cta]').forEach(a => a.addEventListener('click', () => track('CliqueCTA', { onde: a.dataset.cta }, true)));
  desenhar();

  /* ── Botão fixo no celular: aparece depois que o vídeo sai da tela, some nos planos ── */
  const barra = $('#lpFixo');
  function fixo(on) { barra.classList.toggle('on', on); barra.setAttribute('aria-hidden', String(!on)); }
  let passouVideo = false, nosPlanos = false;
  new IntersectionObserver(([e]) => { passouVideo = !e.isIntersecting && e.boundingClientRect.top < 0; fixo(passouVideo && !nosPlanos); }).observe(vsl);
  new IntersectionObserver(([e]) => { nosPlanos = e.isIntersecting; fixo(passouVideo && !nosPlanos); }, { threshold: 0.15 }).observe($('#planos'));

  track('ViewContent', { content_name: 'landing_vsl' });
})();
