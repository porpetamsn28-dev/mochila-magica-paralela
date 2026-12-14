// Centros das casas 1–40 sobre a arte aprovada v02, medidos em uma
// referência de 1100 × 733 px e normalizados para acompanhar a imagem.
const centrosV02 = [
  [121, 651], [207, 627], [289, 623], [367, 629], [445, 637],
  [521, 647], [595, 645], [667, 639], [737, 628], [800, 614],
  [857, 589], [897, 548], [916, 500], [880, 454], [822, 421],
  [750, 392], [671, 375], [591, 369], [510, 375], [427, 379],
  [343, 379], [261, 368], [190, 346], [127, 315], [104, 268],
  [128, 228], [174, 203], [228, 188], [284, 177], [343, 179],
  [404, 193], [473, 202], [543, 197], [609, 180], [668, 150],
  [720, 120], [775, 96], [838, 84], [899, 80], [959, 75],
];

function posicionarCasa(casa, x, y) {
  casa.style.left = `${x * 100}%`;
  casa.style.top = `${y * 100}%`;
}

export function alinharAoTabuleiro(casas) {
  centrosV02.forEach(([x, y], i) => posicionarCasa(casas[i], x / 1100, y / 733));
}

// Percurso de reserva, usado quando a imagem do tabuleiro fica indisponível.
const inicio = [0.14, 0.065];
const curvas = [
  [0.30, 0.015, 0.81, 0.024, 0.87, 0.122],
  [0.95, 0.259, 0.23, 0.199, 0.14, 0.325],
  [0.035, 0.473, 0.79, 0.395, 0.86, 0.517],
  [0.95, 0.660, 0.23, 0.583, 0.14, 0.706],
  [0.049, 0.841, 0.81, 0.765, 0.86, 0.876],
  [0.902, 0.978, 0.53, 0.964, 0.25, 0.932],
];

function medirCurva(largura, altura, total) {
  const pontos = [[inicio[0], inicio[1], 0]];
  let distancia = 0;
  let [x0, y0] = inicio;
  for (const [x1, y1, x2, y2, x3, y3] of curvas) {
    for (let passo = 1; passo <= 48; passo++) {
      const t = passo / 48;
      const u = 1 - t;
      const x = u ** 3 * x0 + 3 * u ** 2 * t * x1 + 3 * u * t ** 2 * x2 + t ** 3 * x3;
      const y = u ** 3 * y0 + 3 * u ** 2 * t * y1 + 3 * u * t ** 2 * y2 + t ** 3 * y3;
      const [anteriorX, anteriorY] = pontos.at(-1);
      distancia += Math.hypot((x - anteriorX) * largura, (y - anteriorY) * altura);
      pontos.push([x, y, distancia]);
    }
    [x0, y0] = [x3, y3];
  }
  let cursor = 1;
  return Array.from({ length: total }, (_, indice) => {
    const alvo = (distancia * indice) / (total - 1);
    while (cursor < pontos.length - 1 && pontos[cursor][2] < alvo) cursor++;
    const [ax, ay, ad] = pontos[cursor - 1];
    const [bx, by, bd] = pontos[cursor];
    const fracao = (alvo - ad) / (bd - ad);
    return [ax + (bx - ax) * fracao, ay + (by - ay) * fracao];
  });
}

export function ajustarCaminho(cenario, canvas, casas) {
  const { clientWidth, clientHeight } = cenario;
  if (!clientWidth || !clientHeight || casas.length < 2) return;
  const largura = clientWidth;
  const altura = clientHeight;
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  const tamanho = casas[0].offsetWidth;
  canvas.width = Math.round(largura * escala);
  canvas.height = Math.round(altura * escala);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(escala, escala);
    ctx.beginPath();
    ctx.moveTo(inicio[0] * largura, inicio[1] * altura);
    for (const c of curvas) {
      ctx.bezierCurveTo(c[0] * largura, c[1] * altura, c[2] * largura, c[3] * altura, c[4] * largura, c[5] * altura);
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#75482480";
    ctx.lineWidth = tamanho * 0.80;
    ctx.stroke();
    ctx.strokeStyle = "#ffcf56";
    ctx.lineWidth = tamanho * 0.61;
    ctx.stroke();
    ctx.strokeStyle = "#fff2cb";
    ctx.lineWidth = tamanho * 0.4;
    ctx.stroke();
  }

  medirCurva(largura, altura, casas.length).forEach(([x, y], i) => {
    posicionarCasa(casas[i], x, y);
  });
}
