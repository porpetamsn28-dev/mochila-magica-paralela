import { pistasAventura } from "./charadas-aventura.js";
import { acervo } from "./charadas-acervo.js";
import { charadasAno1, charadasAno2 } from "./charadas-anos12.js";
import { bancosR2 } from "./charadas-r2.js";
// Banco anterior conservado para partidas já salvas.
// A resposta é calculada junto com o enunciado para evitar gabaritos divergentes.
export function charadasLegadasDoAno(ano) {
  if (![1, 2, 3, 4, 5].includes(ano)) throw new RangeError("Ano inválido");
  const lista = [];
  for (let i = 0; i < 100; i++) {
    const n = i % 25, tipo = Math.floor(i / 25);
    let texto, resposta;
    if (ano === 1) {
      const a = 1 + n % 5, b = 1 + Math.floor(n / 5);
      if (tipo === 0) { resposta = a + b; texto = `Na mochila havia ${a} estrelas e chegaram mais ${b}. Quantas estrelas há agora?`; }
      if (tipo === 1) { resposta = a; texto = `Uma árvore tinha ${a + b} folhas mágicas e perdeu ${b}. Quantas sobraram?`; }
      if (tipo === 2) { resposta = a + b; texto = `O sapo deu ${a} pulos e depois ${b}. Quantos pulos foram ao todo?`; }
      if (tipo === 3) { resposta = a; texto = `Havia ${a + b} pedras no caminho. O panda guardou ${b}. Quantas ficaram?`; }
    } else if (ano === 2) {
      const a = 10 + n, b = 2 + n % 8;
      if (tipo === 0) { resposta = a + b; texto = `A mochila guardava ${a} sementes e ganhou ${b}. Quantas sementes tem agora?`; }
      if (tipo === 1) { resposta = a - b; texto = `A figueira tinha ${a} frutos e deixou cair ${b}. Quantos ficaram?`; }
      if (tipo === 2) { resposta = a + b; texto = `O coelho percorreu ${a} casas e avançou mais ${b}. Quantas percorreu?`; }
      if (tipo === 3) { resposta = a - b; texto = `De ${a} conchas, o sapo ofereceu ${b}. Com quantas ficou?`; }
    } else if (ano === 3) {
      const a = 2 + n % 5, b = 2 + Math.floor(n / 5);
      if (tipo === 0) { resposta = a * b; texto = `Há ${a} bolsas com ${b} pedras em cada uma. Quantas pedras há ao todo?`; }
      if (tipo === 1) { resposta = b; texto = `${a * b} sementes foram divididas igualmente em ${a} vasos. Quantas ficaram em cada vaso?`; }
      if (tipo === 2) { resposta = a * b; texto = `A mochila tem ${a} pacotes com ${b} estrelas cada. Quantas estrelas são?`; }
      if (tipo === 3) { resposta = a; texto = `${a * b} folhas foram repartidas igualmente entre ${b} exploradores. Quantas folhas cada um recebeu?`; }
    } else if (ano === 4) {
      const a = 11 + n, b = 3 + n % 6;
      if (tipo === 0) { resposta = a * b; texto = `A figueira tem ${a} galhos com ${b} folhas mágicas em cada um. Quantas folhas são?`; }
      if (tipo === 1) { resposta = a; texto = `${a * b} moedas foram distribuídas igualmente em ${b} baús. Quantas moedas há em cada baú?`; }
      if (tipo === 2) { resposta = a * b; texto = `Cada uma de ${b} trilhas tem ${a} pedras. Quantas pedras há nas trilhas?`; }
      if (tipo === 3) { resposta = b; texto = `${a * b} flores foram separadas igualmente em ${a} canteiros. Quantas flores há em cada canteiro?`; }
    } else {
      const total = 40 + n * 4;
      if (tipo === 0) { resposta = total / 4; texto = `Um quarto das ${total} sementes da mochila foi plantado. Quantas sementes foram plantadas?`; }
      if (tipo === 1) { resposta = total / 2; texto = `Metade das ${total} moedas do baú pertence à equipe. Quantas moedas são da equipe?`; }
      if (tipo === 2) { resposta = total * 3 / 4; texto = `De ${total} estrelas, três quartos brilham. Quantas estrelas brilham?`; }
      if (tipo === 3) { resposta = total / 4; texto = `Uma trilha de ${total} metros foi dividida em quatro trechos iguais. Quantos metros tem cada trecho?`; }
    }
    const opcoes = [resposta, resposta + 1, resposta + 2].map(String);
    lista.push({ id: `charada-${ano}-${i + 1}`, texto, opcoes, correta: 0 });
  }
  return lista;
}

// Mantém os IDs, enunciados e gabaritos das partidas salvas na prévia anterior.
export function charadasV2DoAno(ano) {
  if (![1, 2, 3, 4, 5].includes(ano)) throw new RangeError("Ano inválido");
  const itens = ano === 1 ? charadasAno1 : ano === 2 ? charadasAno2 : [...pistasAventura, ...acervo[ano]];
  return itens.map((q, i) => ({ ...q, id: `charada-v2-${ano}-${i + 1}` }));
}

export function charadasDoAno(ano) {
  if (![1, 2, 3, 4, 5].includes(ano)) throw new RangeError("Ano inválido");
  return bancosR2[ano].map(({ id, enunciado, opcoes, correta }) => ({
    id, texto: enunciado, opcoes, correta,
  }));
}
