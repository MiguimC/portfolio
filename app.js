'use strict';
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* Abas acessíveis: setas, Home e End */
function abas(caixa, itens, aoEscolher, inicial = 0) {
  const bs = itens.map((t, i) => {
    const b = el('button', { type: 'button', textContent: t });
    b.setAttribute('role', 'tab');
    b.onclick = () => escolher(i);
    return b;
  });
  function escolher(i, foco) {
    bs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    if (foco) bs[i].focus();
    aoEscolher(i);
  }
  caixa.append(...bs);
  caixa.addEventListener('keydown', e => {
    const a = bs.indexOf(document.activeElement), n = bs.length;
    const v = { ArrowRight: a + 1, ArrowDown: a + 1, ArrowLeft: a - 1, ArrowUp: a - 1, Home: 0, End: n - 1 }[e.key];
    if (a < 0 || v === undefined) return;
    e.preventDefault(); escolher((v + n) % n, true);
  });
  escolher(inicial);
}
function trocarImg(img, src, alt, classe) {
  if (img.getAttribute('src') !== src) img.src = src;
  img.alt = alt; img.classList.remove(classe); void img.offsetWidth; img.classList.add(classe);
}

/* ---------- Arranjo ----------
   i = início e s = tamanho, em % da pista. O tamanho segue a raiz quadrada das linhas de código
   próprias de cada sistema, contadas em 29/12/2026 (o maior tem 20,7 mil; o menor, 1,2 mil). */
const FAIXAS = [
  ['Para empresas', 'ouro', [
    ['CareerMatch', 0, 36, 'cm-exemplo', 'careermatch', 'encontra empresas e prepara a proposta.'],
    ['Casa Cheia', 38, 23, 'casa-salao', 'casa-cheia', 'cuida do salão, da cozinha e do caixa de um bar.'],
    ['Prateleira Cheia', 63, 11.4, 'prat-pc', 'prateleira-cheia', 'controla o estoque por voz.'],
    ['Praça', 77, 22, 'praca', 'praca', 'faz o diagnóstico de mercado de um endereço.']]],
  ['Canais automáticos', 'coral', [
    ['Traduzindo Economês', 5, 27.4, 'te-1', 'traduzindo', 'produz, agenda, publica e mede vídeos de economia.'],
    ['Miguxo', 36, 35.8, 'miguxo', 'miguxo', 'acha a oferta que é oferta mesmo e publica.'],
    ['Painel LinkedIn', 75, 21.7, 'linkedin', 'painel-linkedin', 'leva a ideia até o post publicado.']]],
  ['Dados e economia', 'mar', [
    ['Observatório', 15, 21.9, 'obs', 'observatorio', 'reúne os indicadores do Brasil, com fonte.'],
    ['Contrafactual', 51, 16.1, 'contra', 'contrafactual', 'simula políticas econômicas, estado por estado.']]],
  ['Vida e estudo', 'folha', [
    ['Concurseiro Raiz', 0, 16, 'conc', 'concurseiro-raiz', 'monta o plano de estudo a partir do edital.'],
    ['Ordinho', 41, 19.2, 'ordinho-metas', 'ordinho', 'organiza o dinheiro sem planilha.'],
    ['Sinapse', 76, 18.3, 'sinapse', 'sinapse', 'põe agentes de IA para debater investimentos.']]],
  ['Música', 'lilas', [
    ['Sintonia', 23, 26.1, 'sintonia', 'sintonia', 'é um estúdio de música para Windows, com professor.'],
    ['Fonoteca', 84, 8.8, 'fono', 'fonoteca', 'escuta um disco e mostra tom, ritmo e acordes.']]],
];
const blocos = [];
FAIXAS.forEach(([area, cor, lista], linha) => {
  const pista = el('div', { className: 'pista' });
  lista.forEach(([nome, i, s, img, alvo, frase], k) => {
    const b = el('button', { type: 'button', className: 'bloco' + (s < 17 ? ' fino' : ''), textContent: nome, title: nome });
    b.style.setProperty('--i', i); b.style.setProperty('--s', s); b.style.setProperty('--cor', `var(--${cor})`);
    b.setAttribute('aria-pressed', 'false');
    const o = { b, i, s, linha, k, nome, img: `img/${img}.webp`, alvo, frase };
    b.onclick = () => mostrar(o);
    blocos.push(o); pista.append(b);
  });
  $('#arranjo').append(el('div', { className: 'faixa' }, el('span', { className: 'faixa-nome', textContent: area }), pista));
});
function mostrar(o, animar = true) {
  blocos.forEach(x => x.b.setAttribute('aria-pressed', x === o));
  $('#m-nome').textContent = o.nome; $('#m-frase').textContent = o.frase;
  $('#monitor').href = '#' + o.alvo;
  trocarImg($('#m-img'), o.img, '', animar ? 'troca' : 'parado');
}
mostrar(blocos[1], false);

/* Música: som/arranjo.mp3, feita por ferramentas/musica.py. Só é baixada depois do clique. */
const VOLTA = 8 * 4 * 60 / 84; // 8 compassos a 84 BPM, em segundos
let musica, tocando = false, quadro, t0;
function passo() {
  if (!tocando) return;
  // segue o relógio do áudio; sem áudio, segue o relógio da página
  const s = musica && !musica.falhou ? musica.currentTime : (performance.now() - t0) / 1000, p = Math.min(1, s / VOLTA);
  $('#agulha').style.setProperty('--t', p);
  for (const o of blocos) if (!o.tocou && p > 0 && p * 100 >= o.i) {
    o.tocou = true; mostrar(o);
    o.b.classList.remove('bate'); void o.b.offsetWidth; o.b.classList.add('bate');
  }
  if (p >= 1) return parar(true); // o último acorde continua soando
  quadro = requestAnimationFrame(passo);
}
let sumindo;
function parar(terminou) {
  tocando = false; cancelAnimationFrame(quadro);
  $('#arranjo').classList.remove('tocando');
  $('#tocar').setAttribute('aria-pressed', 'false'); $('#tocar span').textContent = 'Ouvir os projetos';
  if (terminou === true || !musica) return;
  clearInterval(sumindo);
  sumindo = setInterval(() => { musica.volume = Math.max(0, musica.volume - .1); if (!musica.volume) { clearInterval(sumindo); musica.pause(); } }, 40);
}
$('#tocar').onclick = () => {
  if (tocando) return parar();
  clearInterval(sumindo);
  if (!musica) { musica = new Audio('som/arranjo.mp3'); musica.onerror = () => { musica.falhou = true; t0 = performance.now(); }; }
  musica.currentTime = 0; musica.volume = .85; t0 = performance.now();
  musica.play().catch(() => { musica.falhou = true; t0 = performance.now(); });
  blocos.forEach(o => { o.tocou = false; });
  tocando = true;
  $('#arranjo').classList.add('tocando');
  $('#tocar').setAttribute('aria-pressed', 'true'); $('#tocar span').textContent = 'Parar';
  if (innerWidth <= 680) $('#monitor').scrollIntoView({ block: 'start', behavior: calmo.matches ? 'auto' : 'smooth' });
  quadro = requestAnimationFrame(passo);
};
document.addEventListener('visibilitychange', () => { if (document.hidden && tocando) parar(); });

/* ---------- Diagnóstico ---------- */
const PROBLEMAS = [
  ['Pedido anotado errado e conta que demora', 'Atendimento ligado à cozinha e ao caixa', 'O pedido é digitado uma vez, na mesa, e chega pronto a quem precisa dele. No fim da noite o caixa já está somado.', 'casa-cozinha', 'casa-cheia', 'Casa Cheia'],
  ['Produto que acaba sem ninguém perceber', 'Estoque que avisa antes', 'O sistema aprende o ritmo de saída e o prazo de cada fornecedor, e entrega a lista do pedido com a quantidade.', 'prat-pc', 'prateleira-cheia', 'Prateleira Cheia'],
  ['Falta de cliente novo', 'Lista de empresas e proposta sob medida', 'Filtro empresas por cidade, ramo e porte a partir de dados públicos, e preparo uma proposta que mostra a solução já desenhada.', 'cm-exemplo', 'careermatch', 'CareerMatch'],
  ['Rede social parada', 'Painel que mantém a agenda cheia', 'A ideia vira arte, vídeo e texto. Você aprova, o painel publica no horário e mostra o que funcionou.', 'miguxo', 'resultados', 'Traduzindo Economês'],
  ['Decisão tomada no palpite', 'Estudo do seu mercado', 'Concorrentes, gasto das famílias, bairro, preço e dependência de fornecedor, com a fonte de cada número.', 'praca', 'praca', 'Praça'],
  ['Informação espalhada em planilha', 'Um painel só, sempre atualizado', 'Os dados entram sozinhos e a tela responde às perguntas que você faz toda semana.', 'obs', 'observatorio', 'Observatório'],
];
abas($('#diag-lista'), PROBLEMAS.map(p => p[0]), i => {
  const [, titulo, texto, img, alvo, nome] = PROBLEMAS[i];
  $('#diag-resposta').replaceChildren(
    el('img', { src: `img/${img}.webp`, alt: '', className: 'troca2', loading: 'lazy' }),
    el('div', {}, el('h3', { textContent: titulo }), el('p', { textContent: texto }), el('a', { href: '#' + alvo, textContent: `Ver um exemplo: ${nome}` })));
});

/* ---------- Casa Cheia ---------- */
const PASSOS = [
  ['Mesas', 'casa-salao', 'O salão inteiro em uma tela: quem chegou, quanto já consumiu, quem pediu a conta.'],
  ['Pedido', 'casa-mesa', 'O garçom toca no item e envia. A comanda se escreve ao lado, com o total sempre à vista.'],
  ['Cozinha', 'casa-cozinha', 'Cada pedido chega com o relógio correndo. O atrasado fica vermelho, e a alergia aparece em destaque.'],
  ['Resumo', 'casa-resumo', 'Quanto entrou, por hora e por forma de pagamento, e o que mais saiu na noite.'],
];
let ccPronto = false;
abas($('#cc-passos'), PASSOS.map(p => p[0]), i => {
  trocarImg($('#cc-img'), `img/${PASSOS[i][1]}.webp`, `Tela ${PASSOS[i][0]} do Casa Cheia`, ccPronto ? 'troca2' : 'parado');
  $('#cc-leg').textContent = PASSOS[i][2]; ccPronto = true;
});
let pessoas = 8;
function dividir() {
  const total = 44330, base = Math.floor(total / pessoas), sobra = total % pessoas;
  $('#pessoas').textContent = pessoas + (pessoas === 1 ? ' pessoa' : ' pessoas');
  $('#partes').replaceChildren(...Array.from({ length: pessoas }, (_, i) => el('li', {}, el('span', { textContent: `Pessoa ${i + 1}` }), el('strong', { textContent: reais(base + (i < sobra ? 1 : 0)) }))));
  $('#fecha').textContent = sobra ? `Soma ${reais(total)}. ${sobra === 1 ? 'Uma pessoa paga' : sobra + ' pessoas pagam'} 1 centavo a mais.` : `Soma ${reais(total)}. Divisão exata.`;
  $('#menos').disabled = pessoas === 1; $('#mais').disabled = pessoas === 12;
}
$('#menos').onclick = () => { pessoas--; dividir(); };
$('#mais').onclick = () => { pessoas++; dividir(); };
dividir();

/* ---------- Prateleira Cheia ---------- */
const estoque = { 'Açúcar': 2, 'Café': 4, 'Feijão carioca': 4, 'Massa de cuscuz': 4 };
function verEstoque() {
  $('#estoque').replaceChildren(...Object.entries(estoque).map(([n, d]) => {
    const i = el('i'); i.style.setProperty('--n', Math.min(1, d / 14)); i.style.setProperty('--c', d < 3 ? '#FF7A59' : d < 6 ? '#F2B632' : '#7BD3A4');
    return el('li', {}, el('span', { textContent: n }), el('span', { className: 'nivel' }, i), el('span', { textContent: d ? `dura ${d} dias` : 'acabou' }));
  }));
}
const balao = (txt, eu) => { const c = $('#baloes'); c.append(el('div', { className: 'balao' + (eu ? ' eu' : ''), textContent: txt })); c.scrollTop = c.scrollHeight; };
const FRASES = [
  ['Acabou o açúcar', () => { estoque['Açúcar'] = 0; return 'Açúcar zerado. Entra no próximo pedido do atacadista, que já está na hora de fazer.'; }],
  ['O que eu preciso pedir?', () => estoque['Café'] > 6 ? 'Nada por agora. O atacadista acabou de entregar.' : 'Do atacadista: açúcar, café, feijão e massa de cuscuz. Ele leva de 2 a 4 dias, então o pedido tem de sair hoje.'],
  ['Chegou o pedido do atacadista', () => { estoque['Açúcar'] = 12; estoque['Café'] = 11; estoque['Feijão carioca'] = 13; estoque['Massa de cuscuz'] = 12; return 'Chegou! Levou 3 dias. Já somei tudo ao estoque.'; }],
  ['Quanto tempo dura o café?', () => `No ritmo de hoje, o café dura mais ${estoque['Café']} dias.`],
];
const bFrases = FRASES.map(([txt, fn]) => {
  const b = el('button', { type: 'button', textContent: txt });
  b.onclick = () => {
    balao(txt, true);
    if (innerWidth <= 680) $('.conversa').scrollIntoView({ block: 'end', behavior: calmo.matches ? 'auto' : 'smooth' });
    bFrases.forEach(x => { x.disabled = true; });
    setTimeout(() => { balao(fn()); verEstoque(); bFrases.forEach(x => { x.disabled = false; }); b.focus({ preventScroll: true }); }, calmo.matches ? 0 : 650);
  };
  return b;
});
$('#frases').append(...bFrases); verEstoque();
balao('Fiz o pedido da distribuidora de bebidas', true);
balao('Pedido anotado: distribuidora de bebidas, hoje às 8h31. Pelo que aprendi, chega amanhã.');
balao('Agora é com você: escolha uma frase e veja o estoque mudar.');

/* ---------- Reels ---------- */
const { reels, anos, destinos, municipios, hhi } = window.DADOS;
const maior = Math.max(...reels.map(r => r[1]));
const barras = reels.map(([, v], k) => { const i = el('i'); i.style.setProperty('--v', v / maior); i.style.setProperty('--k', k); return i; });
$('#reels').append(...barras);
function lerReel(k) {
  barras.forEach((b, i) => b.classList.toggle('on', i === k));
  $('#r-leitura').textContent = `${reels[k][0]}: ${reels[k][1].toLocaleString('pt-BR')} visualizações`;
}
lerReel(reels.findIndex(r => r[1] === maior));
$('#reels').addEventListener('pointermove', e => { const r = $('#reels').getBoundingClientRect(); lerReel(Math.max(0, Math.min(reels.length - 1, Math.floor((e.clientX - r.left) / r.width * reels.length)))); });
new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { $('#reels').classList.add('cresce'); ob.disconnect(); } }, { threshold: .25 }).observe($('#reels'));

/* ---------- Gráfico do TCC ---------- */
const CORES = ['#F2B632', '#7FB6EA', '#FF8A6B', '#8FD6AE'];
const VISOES = [
  ['Para quem vende', destinos, ['China', 'Estados Unidos', 'Argentina', 'Países Baixos'], 40, 10, v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%', 'A China foi de 0,5% para 28,5% das exportações baianas. Os Estados Unidos caíram de 24,7% para 6,9%.'],
  ['De onde sai', municipios, ['Camaçari', 'São Francisco do Conde', 'Luís Eduardo Magalhães'], 40, 10, v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%', 'A liderança saiu da indústria de Camaçari e foi para o agronegócio de Luís Eduardo Magalhães.'],
  ['Quanto depende de poucos', hhi, ['Produtos', 'Países', 'Municípios'], .2, .05, v => v.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }), 'Índice de concentração HHI: quanto maior, mais dependência. Em produtos, quase quadruplicou desde 1997.'],
];
const X0 = 62, X1 = 985, Y0 = 380, Y1 = 14;
const xis = i => X0 + (X1 - X0) * i / (anos.length - 1);
let visao = 0;
const ns = (t, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); return e; };
function desenhar() {
  const [, series, nomes, topo, passoY, fmt, resumo] = VISOES[visao], g = $('#g'), y = v => Y0 - (Y0 - Y1) * v / topo;
  g.replaceChildren();
  for (let v = 0; v <= topo + 1e-9; v += passoY) {
    g.append(ns('line', { x1: X0, x2: X1, y1: y(v), y2: y(v), class: 'grade' }));
    const t = ns('text', { x: X0 - 10, y: y(v) + 5, 'text-anchor': 'end' }); t.textContent = topo > 1 ? v + '%' : v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); g.append(t);
  }
  [0, 7, 14, 21, 28].forEach(i => { const t = ns('text', { x: xis(i), y: Y0 + 30, 'text-anchor': i === 28 ? 'end' : i ? 'middle' : 'start' }); t.textContent = anos[i]; g.append(t); });
  series.forEach((s, k) => g.append(ns('path', { d: 'M' + s.map((v, i) => `${xis(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L'), stroke: CORES[k] })));
  g.append(ns('line', { class: 'cursor', y1: Y1, y2: Y0 }));
  series.forEach((s, k) => g.append(ns('circle', { r: 7, fill: CORES[k], class: 'ponto' })));
  $('#g-resumo').textContent = resumo;
  marcar(+$('#g-range').value);
}
function marcar(i) {
  const [, series, nomes, topo, , fmt] = VISOES[visao], c = $('#g .cursor');
  $('#g-range').value = i; $('#g-range').setAttribute('aria-valuetext', anos[i]);
  c.setAttribute('x1', xis(i)); c.setAttribute('x2', xis(i));
  document.querySelectorAll('#g .ponto').forEach((p, k) => { p.setAttribute('cx', xis(i)); p.setAttribute('cy', Y0 - (Y0 - Y1) * series[k][i] / topo); });
  $('#g-ano').textContent = anos[i];
  $('#g-valores').replaceChildren(...nomes.map((n, k) => { const m = el('i'); m.style.setProperty('--c', CORES[k]); return el('li', {}, m, el('span', { textContent: n }), el('strong', { textContent: fmt(series[k][i]) })); }));
}
abas($('#g-abas'), VISOES.map(v => v[0]), i => { visao = i; desenhar(); });
$('#g-range').oninput = e => marcar(+e.target.value);
$('#g').addEventListener('pointermove', e => { const r = $('#g').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000; marcar(Math.max(0, Math.min(28, Math.round((x - X0) / (X1 - X0) * 28)))); });

/* ---------- Ordinho ---------- */
const ESTILOS = [['Agenda', 'ordinho-agenda'], ['Caixinhas', 'ordinho-metas'], ['Zen', 'ordinho-zen']];
let ordPronto = false;
abas($('#ord-abas'), ESTILOS.map(e => e[0]), i => { trocarImg($('#ord-img'), `img/${ESTILOS[i][1]}.webp`, `Ordinho no estilo ${ESTILOS[i][0]}`, ordPronto ? 'troca2' : 'parado'); ordPronto = true; });
