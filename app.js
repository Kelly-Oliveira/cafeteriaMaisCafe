(() => {
  const video = document.querySelector('.filme-video');
  const filme = document.querySelector('.filme');
  const chamadas = [...document.querySelectorAll('.filme-chamada')];
  const duracaoVideo = () => {
    const carregada = video?.duration;
    const fallback = Number(video?.dataset.duration) || 0;
    return Number.isFinite(carregada) && carregada > 0 ? carregada : fallback;
  };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alvo = 0;
  let atual = 0;
  let quadroPendente = false;

  function progresso() {
    const rect = filme.getBoundingClientRect();
    return Math.max(0, Math.min(1, -rect.top / Math.max(1, filme.offsetHeight - innerHeight)));
  }

  function pintar() {
    quadroPendente = false;
    const p = prefersReduced ? 0 : progresso();
    alvo = p;
    atual += (alvo - atual) * (prefersReduced ? 1 : .16);
    if (Math.abs(alvo - atual) < .001) atual = alvo;
    const duracao = duracaoVideo();
    if (video && duracao > 0) {
      const tempo = Math.max(0, Math.min(duracao - .04, atual * duracao));
      if (!video.seeking && Math.abs(video.currentTime - tempo) > .06) {
        try { video.currentTime = tempo; } catch (_) { /* metadata ainda pode estar carregando */ }
      }
    }
    const trecho = atual < .34 ? 0 : atual < .69 ? 1 : 2;
    chamadas.forEach((el, i) => el.classList.toggle('ativo', i === trecho));
    if (Math.abs(alvo - atual) > .001) agendar();
  }

  function agendar() {
    if (!quadroPendente) {
      quadroPendente = true;
      requestAnimationFrame(pintar);
    }
  }
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar);
  video?.addEventListener('loadedmetadata', agendar);
  video?.addEventListener('durationchange', agendar);
  video?.addEventListener('canplay', agendar);
  video?.addEventListener('seeked', agendar);
  agendar();

  const topo = document.querySelector('.topo');
  const whatsapp = document.querySelector('.whats-flutuante');
  const atualizarTopo = () => {
    topo.classList.toggle('rolou', scrollY > 40);
    whatsapp.classList.toggle('visivel', scrollY > innerHeight * .7);
  };
  addEventListener('scroll', atualizarTopo, { passive: true });
  atualizarTopo();

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.topo nav');
  toggle.addEventListener('click', () => {
    const abriu = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(abriu));
    toggle.setAttribute('aria-label', abriu ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('aberto', abriu);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('aberto');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  }));
  document.querySelector('[data-ano]').textContent = new Date().getFullYear();

  const cafes = {
    espresso: { nome: 'Espresso', imagem: 'assets/menu/espresso.jpg', alt: 'Espresso em xícara de cerâmica sobre superfície escura' },
    cappuccino: { nome: 'Cappuccino', imagem: 'assets/menu/cappuccino.jpg', alt: 'Cappuccino com latte art em xícara de cerâmica' },
    'flat-white': { nome: 'Flat white', imagem: 'assets/menu/flat-white.jpg', alt: 'Flat white em xícara baixa de cerâmica' },
    mocha: { nome: 'Mocha', imagem: 'assets/menu/mocha.jpg', alt: 'Mocha quente com chocolate e leite vaporizado' },
    'coado-v60': { nome: 'Coado V60', imagem: 'assets/menu/coado-v60.jpg', alt: 'Café coado servido em jarra de vidro com filtro V60' },
    'iced-latte': { nome: 'Iced latte', imagem: 'assets/menu/iced-latte.jpg', alt: 'Iced latte em copo de vidro com gelo' },
    'cold-brew': { nome: 'Cold brew', imagem: 'assets/menu/cold-brew.jpg', alt: 'Cold brew escuro servido em copo com gelo' },
    'espresso-tonica': { nome: 'Espresso tônica', imagem: 'assets/menu/espresso-tonica.jpg', alt: 'Espresso tônica com gelo e cítrico em copo alto' },
    'iced-mocha': { nome: 'Iced mocha', imagem: 'assets/menu/iced-mocha.jpg', alt: 'Iced mocha com chocolate em copo de vidro' },
    affogato: { nome: 'Affogato', imagem: 'assets/menu/affogato.jpg', alt: 'Affogato de sorvete de baunilha com espresso' },
  };
  const menuPalco = document.querySelector('.menu-palco');
  const menuFoto = document.querySelector('.menu-foto');
  const menuBotoes = [...document.querySelectorAll('.menu-item')];
  const menuTitulo = document.querySelector('.menu-detalhe h3');
  const exibirCafe = (id) => {
    const cafe = cafes[id];
    const botao = menuBotoes.find((item) => item.dataset.cafe === id);
    if (!cafe || !botao) return;
    menuBotoes.forEach((item) => {
      const ativo = item === botao;
      item.classList.toggle('ativo', ativo);
      item.setAttribute('aria-pressed', String(ativo));
    });
    menuTitulo.textContent = cafe.nome;
    menuFoto.alt = cafe.alt;
    if (menuFoto.getAttribute('src') !== cafe.imagem) {
      menuPalco.classList.remove('tem-foto');
      menuFoto.src = cafe.imagem;
    } else if (menuFoto.complete && menuFoto.naturalWidth) {
      menuPalco.classList.add('tem-foto');
    }
  };
  menuFoto?.addEventListener('load', () => menuPalco.classList.add('tem-foto'));
  menuFoto?.addEventListener('error', () => menuPalco.classList.remove('tem-foto'));
  if (menuFoto?.complete && menuFoto.naturalWidth) menuPalco.classList.add('tem-foto');
  menuBotoes.forEach((botao) => {
    botao.addEventListener('pointerenter', () => exibirCafe(botao.dataset.cafe));
    botao.addEventListener('focus', () => exibirCafe(botao.dataset.cafe));
    botao.addEventListener('click', () => exibirCafe(botao.dataset.cafe));
  });

  const form = document.querySelector('.form-contato');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.elements._honey.value) return;
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button');
    const data = Object.fromEntries(new FormData(form));
    delete data._honey;
    button.disabled = true;
    status.textContent = 'Enviando…';
    try {
      const response = await fetch('https://formsubmit.co/ajax/contato@maiscafe.com.br', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'Mensagem pelo site Mais Café', _template: 'table', _captcha: 'false', ...data })
      });
      const result = await response.json();
      if (!response.ok || result.success === false || result.success === 'false') throw new Error('Falha no envio');
      form.reset();
      status.textContent = 'Mensagem enviada. Em breve falamos com você.';
    } catch {
      status.textContent = 'Não foi possível enviar agora. Escreva para contato@maiscafe.com.br.';
    } finally {
      button.disabled = false;
    }
  });
})();
