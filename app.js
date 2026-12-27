const pt = document.documentElement.lang.startsWith('pt');
const $ = id => document.getElementById(id);
const local = pt ? 'pt-PT' : 'en-GB';
const num = (n, casas = 0, max = casas) => n.toLocaleString(local, { minimumFractionDigits: casas, maximumFractionDigits: max });
const euros = n => pt ? num(n, 2) + ' €' : '€' + num(n, 2);
const criar = (tag, ...filhos) => { const e = document.createElement(tag); e.append(...filhos); return e; };

// 1. Margem: (valor − custo) ÷ valor, com os números da obra fictícia da página do IMPERIUM
const causas = [...document.querySelectorAll('.causas input')];
function margem() {
  const soma = c => causas.filter(i => i.checked).reduce((t, i) => t + Number(i.dataset[c] || 0), 0);
  const valor = 24500 + soma('valor'), custo = 20825 + soma('custo');
  const m = Math.round((valor - custo) / valor * 1000) / 10, dif = Math.round((m - 15) * 10) / 10;
  $('margem').textContent = num(m, 1) + (pt ? ' %' : '%');
  $('casa').style.transform = `translateX(${Math.min(10, Math.max(0, Math.round(dif) + 5)) * 100}%)`;
  $('frase').textContent = dif === 0 ? (pt ? 'No objetivo de 15 %.' : 'On the 15% target.')
    : pt ? `${num(Math.abs(dif), 1)} pontos ${dif < 0 ? 'abaixo' : 'acima'} do objetivo de 15 %.`
    : `${num(Math.abs(dif), 1)} points ${dif < 0 ? 'below' : 'above'} the 15% target.`;
}
causas.forEach(c => c.addEventListener('change', margem));
margem();

// 2. Cada parte da mensagem é uma linha do orçamento
const partes = [...document.querySelectorAll('.mensagem button')];
function orcamento() {
  const ligadas = partes.filter(b => b.getAttribute('aria-pressed') === 'true');
  const lista = $('linhas');
  partes.forEach((b, i) => {
    const existe = lista.querySelector(`[data-i="${i}"]`);
    if (!ligadas.includes(b)) return existe?.remove();
    if (existe) return;
    const li = criar('li', criar('span', b.dataset.linha), criar('b', euros(Number(b.dataset.preco))));
    li.dataset.i = i;
    lista.insertBefore(li, [...lista.children].find(o => Number(o.dataset.i) > i) ?? null);
  });
  $('total').textContent = euros(ligadas.reduce((t, b) => t + Number(b.dataset.preco), 0));
}
partes.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); orcamento(); }));
orcamento();

// 3. O que está ocupado na agenda não aparece à cliente
const horas = [...document.querySelectorAll('.agenda button')];
function agenda() {
  const livres = horas.filter(b => {
    const ocupada = b.getAttribute('aria-pressed') === 'true';
    b.lastElementChild.textContent = ocupada ? (pt ? 'Ocupada' : 'Busy') : (pt ? 'Livre' : 'Free');
    return !ocupada;
  }).map(b => b.dataset.hora);
  const lista = $('livres');
  [...lista.children].forEach(li => { if (!livres.includes(li.textContent)) li.remove(); });
  livres.forEach((h, i) => { if (lista.children[i]?.textContent !== h) lista.insertBefore(criar('li', h), lista.children[i] ?? null); });
  $('vagas').textContent = !livres.length ? (pt ? 'Quinta-feira está cheia.' : 'Thursday is full.')
    : pt ? `${livres.length} ${livres.length === 1 ? 'hora livre' : 'horas livres'} na quinta-feira.` : `${livres.length} free ${livres.length === 1 ? 'slot' : 'slots'} on Thursday.`;
}
horas.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); agenda(); }));
agenda();

// 4. Barra de 20 kg: primeiro os discos mais pesados, iguais dos dois lados
const DISCOS = [[25, '--vermelho', 100, 15], [20, '--azul', 100, 14], [15, '--ouro', 100, 12], [10, '--verde', 84, 11], [5, '--branco', 62, 9], [2.5, '--vermelho', 48, 7], [1.25, '--aco', 38, 6]];
function barra() {
  const peso = Number($('peso').value), lado = [];
  let falta = (peso - 20) / 2;
  for (const d of DISCOS) while (falta >= d[0]) { lado.push(d); falta -= d[0]; }
  const svg = $('discos-svg'), ret = (x, l, a, cor) => {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for (const [k, v] of Object.entries({ x, y: 55 - a / 2, width: l, height: a, rx: 2 })) r.setAttribute(k, v);
    r.style.fill = `var(${cor})`; return r;
  };
  svg.replaceChildren();
  let x = 170;
  for (const [, cor, altura, largura] of lado) { svg.append(ret(x - largura, largura, altura, cor), ret(600 - x, largura, altura, cor)); x -= largura + 2; }
  const nomes = [...new Set(lado.map(d => d[0]))].map(p => { const n = lado.filter(d => d[0] === p).length; return (n > 1 ? n + ' × ' : '') + num(p, 0, 2); });
  $('peso-texto').textContent = num(peso, 0, 1) + ' kg';
  $('peso').setAttribute('aria-valuetext', num(peso, 0, 1) + ' kg');
  $('discos').textContent = nomes.length ? (pt ? 'De cada lado: ' : 'Each side: ') + nomes.join(' + ') : pt ? 'Só a barra.' : 'Just the bar.';
}
$('peso').addEventListener('input', barra);
barra();
