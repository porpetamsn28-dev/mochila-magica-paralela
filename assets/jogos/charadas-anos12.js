// Charadas redigidas para a Mochila Mágica. Primeira opção = gabarito.
const ler = texto => texto.trim().split("\n").map(linha => {
  const [pergunta, correta, alternativa1, alternativa2] = linha.split("|");
  return { texto: pergunta, opcoes: [correta, alternativa1, alternativa2], correta: 0 };
});

export const charadasAno1 = ler(`
Mio, tenho bigodes e gosto de cochilar. Que animal sou?|Gato|Cavalo|Peixe
Tenho penas, bico e digo cocoricó. Quem sou?|Galo|Gato|Sapo
Carrego minha casa nas costas e ando bem devagar. Quem sou?|Caracol|Borboleta|Coelho
Nado na lagoa e faço quá-quá. Quem sou?|Pato|Leão|Gato
Tenho tromba comprida e orelhas grandes. Quem sou?|Elefante|Formiga|Pintinho
Sou amarelo, pequeno e saio do ovo da galinha. Quem sou?|Pintinho|Cachorro|Borboleta
Tenho oito braços e vivo no mar. Quem sou?|Polvo|Pato|Gato
Sou um inseto que visita flores e produz mel. Quem sou?|Abelha|Joaninha|Formiga
Voo à noite e durmo pendurado de cabeça para baixo. Quem sou?|Morcego|Peixe|Cavalo
Sou verde, pulo e posso coaxar na lagoa. Quem sou?|Sapo|Galinha|Gato
Tenho pescoço comprido e alcanço folhas bem altas. Quem sou?|Girafa|Porco|Sapo
Sou preto e branco, pareço um cavalo de listras. Quem sou?|Zebra|Panda|Jacaré
Tenho crina e posso relinchar. Quem sou?|Cavalo|Galinha|Peixe
Sou uma ave colorida que pode imitar algumas palavras. Quem sou?|Papagaio|Tatu|Borboleta
Tenho uma bolsa na barriga e salto com meus filhotes. Quem sou?|Canguru|Elefante|Pinguim
Ilumino o céu durante o dia e aqueço a Terra. Quem sou?|Sol|Lua|Estrela-do-mar
Posso aparecer de dia ou à noite e pareço mudar de forma ao longo do mês. Quem sou?|Lua|Sol|Nuvem
Caio das nuvens em gotinhas e molho o chão. Quem sou?|Chuva|Areia|Fumaça
Tenho sete cores que podem aparecer no céu depois da chuva. Quem sou?|Arco-íris|Relâmpago|Sol
Sou feito de ar em movimento e posso balançar as folhas. Quem sou?|Vento|Chão|Pedra
Cresço na árvore, posso ser vermelha ou verde e tenho sementes. Quem sou?|Maçã|Cenoura|Batata
Sou uma fruta amarela, comprida e tenho casca. Quem sou?|Banana|Morango|Uva
Sou pequena, vermelha e tenho sementinhas por fora. Que fruta sou?|Morango|Banana|Melancia
Sou uma fruta redonda, verde por fora e vermelha por dentro, com sementes. Quem sou?|Melancia|Limão|Pera
Cresço debaixo da terra, sou alaranjada e o coelho dos desenhos gosta de mim. Quem sou?|Cenoura|Alface|Banana
Tenho folhas verdes e posso fazer parte de uma salada. Quem sou?|Alface|Arroz|Ovo
Posso ter casca branca ou marrom, sou posto pela galinha e posso virar omelete. Quem sou?|Ovo|Milho|Pão
Sou um grão amarelo que pode virar pipoca. Quem sou?|Milho|Feijão|Arroz
Moro dentro da casca, sou laranja por dentro e posso virar suco. Que fruta sou?|Laranja|Banana|Uva
Sou uma fruta roxa ou verde que cresce em cachos. Quem sou?|Uva|Melancia|Maçã
Tenho páginas e guardo histórias para ler. Quem sou?|Livro|Travesseiro|Sapato
Sou usado para escrever e tenho uma ponta de grafite. Quem sou?|Lápis|Colher|Pente
Apago a marca do lápis no papel. Quem sou?|Borracha|Tesoura|Cola
Corto papel com duas lâminas e preciso de cuidado. Quem sou?|Tesoura|Régua|Borracha
Tenho folhas e linhas para escrever na escola. Quem sou?|Caderno|Prato|Sapato
Guardo lápis e borracha dentro da mochila. Quem sou?|Estojo|Panela|Almofada
Ajudo a medir e a traçar uma linha reta. Quem sou?|Régua|Bola|Colher
Tenho tinta e pincel para criar desenhos coloridos. Que atividade faço?|Pintura|Corrida|Natação
Quando você me abre, posso guardar os materiais escolares nas costas. Quem sou?|Mochila|Geladeira|Bicicleta
Escrevo com tinta e tenho tampa ou botão. Quem sou?|Caneta|Travesseiro|Prato
Tenho dentes, mas ajudo a arrumar o cabelo. Quem sou?|Pente|Sapato|Sabonete
Faço espuma e ajudo a lavar as mãos. Quem sou?|Sabonete|Lápis|Papel
Ajudo a secar o corpo depois do banho. Quem sou?|Toalha|Panela|Colher
Tenho cerdas e ajudo a limpar os dentes. Quem sou?|Escova de dentes|Pente|Régua
Sou colocado nos pés antes dos sapatos e venho em pares. Quem sou?|Meia|Boné|Luva
Protejo a cabeça do sol e tenho aba. Quem sou?|Boné|Meia|Cinto
Você me veste quando chove para ficar mais seco. Quem sou?|Capa de chuva|Pijama|Fantasia de papel
Abro sobre sua cabeça para ajudar a proteger da chuva. Quem sou?|Guarda-chuva|Chinelo|Caderno
Sou macio e apoio sua cabeça na hora de dormir. Quem sou?|Travesseiro|Garfo|Régua
Tenho ponteiros ou números e ajudo a saber as horas. Quem sou?|Relógio|Espelho|Copo
Refleto sua imagem quando você olha para mim. Quem sou?|Espelho|Almofada|Caderno
Tenho quatro pernas e um assento para uma pessoa sentar. Quem sou?|Cadeira|Prato|Janela
Sou usada para abrir uma porta que está trancada. Quem sou?|Chave|Colher|Bola
Tenho duas rodas, pedais e guidão. Quem sou?|Bicicleta|Barco|Trem
Deslizo sobre trilhos e posso levar passageiros em vagões. Quem sou?|Trem|Navio|Bicicleta
Navego sobre a água e posso levar pessoas. Quem sou?|Barco|Ônibus|Trem
Tenho asas e levo pessoas voando de uma cidade a outra. Quem sou?|Avião|Bicicleta|Barco
Sou redonda e posso ser chutada numa brincadeira. Quem sou?|Bola|Régua|Cadeira
Tenho linha e posso voar com o vento. Quem sou?|Pipa|Bola de gude|Livro
Sou montado com peças que se encaixam para formar uma figura. Quem sou?|Quebra-cabeça|Bola|Corda
Sou usado para pular, girando minhas pontas com as mãos. Quem sou?|Corda|Prato|Travesseiro
Sou feito para desenhar no quadro e deixo um traço colorido. Quem sou?|Giz|Pente|Sabonete
Tenho folhas, tronco e raízes. Quem sou?|Árvore|Pedra|Nuvem
Fico debaixo da terra e ajudo a planta a beber água. Que parte sou?|Raiz|Flor|Folha
Posso ter pétalas coloridas e receber a visita de abelhas. Quem sou?|Flor|Pedra|Janela
Fico no céu, posso ser branca ou cinza e pareço algodão. Quem sou?|Nuvem|Montanha|Rio
Sou água correndo entre margens, em direção a outro lugar. Quem sou?|Rio|Estrada|Deserto
Sou feito de muitos grãos e formo praias e dunas. Quem sou?|Areia|Nuvem|Folha
Brilho no céu à noite e o Sol também é uma de mim. Quem sou?|Estrela|Lua|Nuvem
Ajudo você a enxergar uma flor. Que parte do corpo sou?|Olhos|Cotovelos|Joelhos
Ajudo você a ouvir música. Que parte do corpo sou?|Ouvidos|Dedos dos pés|Cabelos
Ajudo você a sentir o cheiro de uma flor. Que parte do corpo sou?|Nariz|Joelho|Cotovelo
Ajudo você a sentir o gosto da comida. Que parte do corpo sou?|Língua|Orelha|Cabelo
Posso segurar um lápis e tenho cinco dedos. Quem sou?|Mão|Joelho|Nariz
Uso meus pés para me levar de um lugar a outro. Que ação faço?|Caminhar|Cheirar|Escutar
Tenho rodas e levo muitas pessoas pela cidade, parando em pontos. Quem sou?|Ônibus|Canoa|Bicicleta
Ajudo a iluminar um quarto quando está escuro. Quem sou?|Lâmpada|Sabonete|Caderno
Fico na parede e posso ser aberta para entrar ar e luz. Quem sou?|Janela|Tapete|Travesseiro
Estou na parede e abro passagem para entrar em um quarto. Quem sou?|Porta|Mesa|Toalha
Sou o lugar onde colocamos comida para comer com garfo. Quem sou?|Prato|Sapato|Estojo
Ajudo a levar sopa à boca sem derramar tanto. Quem sou?|Colher|Pente|Lápis
Tenho dentes ou pontas e ajudo a levar alimentos sólidos à boca. Quem sou?|Garfo|Copo|Travesseiro
Guardo água para você beber e posso ser enchido outra vez. Quem sou?|Copo|Sapato|Caderno
Sou uma roupa confortável usada para dormir. Quem sou?|Pijama|Capa de chuva|Uniforme de futebol
Quando o semáforo fica vermelho para os carros, o que eles devem fazer?|Parar|Acelerar|Voar
Para atravessar a rua com segurança, onde procuramos passar?|Na faixa de pedestres|No meio dos carros|Atrás de um ônibus em movimento
Depois de brincar, onde podemos guardar os brinquedos?|Em uma caixa de brinquedos|No meio da rua|Dentro do fogão
Para cuidar de uma planta, o que ela costuma precisar?|Água e luz|Refrigerante e tinta|Areia dentro das folhas
O que usamos para lavar as mãos antes de comer?|Água e sabão|Cola e papel|Areia e tinta
Quando um amigo está falando, o que ajuda a entendê-lo?|Ouvir com atenção|Gritar mais alto|Tapar os ouvidos
Se encontro lixo no chão, onde posso colocá-lo?|Na lixeira|No rio|Na rua
Qual destes animais nasce de ovo?|Galinha|Cachorro|Gato
Qual destes animais vive na água e respira por brânquias?|Peixe|Cachorro|Galinha
Qual destes objetos tem forma de roda?|Moeda|Livro|Régua
O que vem depois da manhã?|Tarde|Ontem|Madrugada anterior
Se eu tenho uma mão aberta, quantos dedos mostro?|Cinco|Dois|Dez
Qual destes objetos usamos para desenhar um círculo no chão brincando?|Um giz|Um travesseiro|Uma colher de sopa
O que uma semente pode se tornar quando recebe condições para crescer?|Uma planta|Um sapato|Uma pedra
Qual destes sons costuma ser feito por um cachorro?|Au-au|Miau|Cocoricó
Depois de usar o banheiro, o que devemos lavar com água e sabão?|As mãos|O caderno|Os sapatos
`);

export const charadasAno2 = ler(`
Tenho cidades, rios e estradas desenhados, mas não sou o lugar de verdade. O que sou?|Mapa|Telhado|Travesseiro
Qual destas palavras termina com o mesmo som de CORAÇÃO?|Canção|Janela|Caderno
No céu, pareço mudar de forma durante o mês, mas continuo sendo a mesma. Quem sou?|Lua|Nuvem|Pipa
Sou a sombra de um objeto. O que preciso para aparecer?|Uma fonte de luz|Uma parede molhada|Uma música alta
Quando o Sol ilumina uma árvore, sua sombra aparece em qual lado?|No lado oposto à luz|Sempre embaixo da raiz|Dentro do tronco
Não tenho asas, mas viajo pela água e levo pessoas. Quem sou?|Barco|Avião|Trem
Tenho rodas e pedais, mas não preciso de combustível para andar. Quem sou?|Bicicleta|Automóvel|Avião
Tenho trilhos como caminho e levo passageiros em vagões. Quem sou?|Trem|Navio|Bicicleta
Sou um veículo que atende a emergências de saúde e pode levar uma pessoa ao hospital. Quem sou?|Ambulância|Caminhão de lixo|Trator
Sou um veículo usado para combater incêndios e carrego equipamentos de água. Quem sou?|Caminhão de bombeiros|Ônibus escolar|Barco a vela
Tenho raiz, caule, folhas e flores; fabrico meu alimento com ajuda da luz. Quem sou?|Planta|Pedra|Cogumelo
Sou a parte da planta que absorve água do solo. Quem sou?|Raiz|Pétala|Fruto
Posso guardar sementes e me formar depois da flor. Que parte da planta sou?|Fruto|Raiz|Tronco
Sou a parte colorida de muitas flores que atrai animais polinizadores. Quem sou?|Pétala|Raiz|Casca
Sou um grão pequeno que pode dar origem a uma nova planta. Quem sou?|Semente|Pedrinha|Moeda
Fui lagarta, fiz uma transformação e depois ganhei asas coloridas. Quem sou?|Borboleta|Minhoca|Caracol
Sou um mamífero que voa e geralmente sai à noite. Quem sou?|Morcego|Borboleta|Papagaio
Sou uma ave que não voa, vivo em regiões frias e nado muito bem. Quem sou?|Pinguim|Águia|Papagaio
Sou um inseto com seis patas que pode viver em colônia e carregar folhas. Quem sou?|Formiga|Aranha|Minhoca
Tenho oito patas e faço teias. Quem sou?|Aranha|Abelha|Borboleta
Meu corpo tem pelos e meus filhotes mamam. A que grupo pertenço?|Mamíferos|Aves|Peixes
Tenho penas e bico; algumas de nós voam e outras não. A que grupo pertenço?|Aves|Mamíferos|Peixes
Vivo na água, tenho nadadeiras e respiro por brânquias. Quem sou?|Peixe|Cachorro|Galinha
Minha pele fica úmida, começo a vida como girino e depois posso saltar em terra. Quem sou?|Sapo|Gato|Galinha
Sou um réptil de casco que põe ovos e pode viver por muitos anos. Quem sou?|Tartaruga|Borboleta|Coelho
Sou o material transparente usado em muitas janelas. Quem sou?|Vidro|Madeira|Papelão
Sou atraído por um ímã quando feito de ferro. Qual objeto posso ser?|Um prego de ferro|Uma folha de papel|Uma colher de madeira
Sou usado para escrever, venho da madeira e posso ser reciclado. Quem sou?|Papel|Vidro|Metal
Sou flexível, venho de uma planta e posso virar tecido de camiseta. Quem sou?|Algodão|Pedra|Vidro
Em que estado fica a água dentro de uma forma de gelo no congelador?|Sólido|Líquido|Gasoso
Quando o gelo derrete, em que estado a água fica?|Líquido|Sólido|Madeira
Estou no ar e sou necessário para a respiração. Que gás sou?|Oxigênio|Areia|Açúcar
Caio das nuvens em gotas e ajudo a abastecer rios. Quem sou?|Chuva|Poeira|Fumaça
O que acontece com uma poça quando a água evapora?|A água passa para o ar|A água vira pedra|A água se transforma em terra
Sou um recurso que não deve ser desperdiçado. Para economizar, feche a torneira enquanto escova os dentes. Quem sou?|Água|Areia|Vidro
De dia ilumino a Terra; sou uma estrela. Quem sou?|Sol|Lua|Planeta Terra
A Terra leva aproximadamente um dia para dar uma volta em torno de si mesma. Esse movimento causa o quê?|Dia e noite|As fases da Lua|O crescimento das raízes
Sou o planeta onde vivemos. Quem sou?|Terra|Sol|Lua
Sou um planeta vizinho da Terra conhecido como planeta vermelho. Quem sou?|Marte|Sol|Lua
Se ontem foi terça-feira, que dia é hoje?|Quarta-feira|Segunda-feira|Sexta-feira
Se amanhã será sábado, que dia é hoje?|Sexta-feira|Domingo|Segunda-feira
Qual mês vem logo depois de abril?|Maio|Março|Julho
Qual mês vem logo antes de dezembro?|Novembro|Janeiro|Agosto
Uma semana completa tem quantos dias?|Sete|Cinco|Dez
Qual período vem logo depois da tarde?|Noite|Manhã anterior|Meio-dia anterior
No relógio, um dia inteiro tem quantas horas?|24 horas|12 horas|100 horas
Um aniversário comemorado uma vez por ano acontece novamente depois de quanto tempo?|Um ano|Uma semana|Uma hora
Sou uma sequência de acontecimentos na ordem em que ocorreram. Quem sou?|Linha do tempo|Lista de compras|Mapa do tesouro
Sou um registro de um momento passado feito por uma câmera. Quem sou?|Fotografia|Receita de bolo|Mapa
Tenho linhas e colunas e ajudo a organizar informações. Quem sou?|Tabela|Bola|Canção
Se a bola está dentro da caixa, onde está em relação à caixa?|No interior|Atrás dela|Do lado de fora
Se o livro está em cima da mesa, qual objeto está abaixo do livro?|A mesa|O teto|O céu
O que tem três lados retos e três pontas?|Triângulo|Círculo|Quadrado
O que tem quatro lados iguais e quatro cantos?|Quadrado|Triângulo|Círculo
O que é redondo e não tem cantos?|Círculo|Quadrado|Triângulo
Uma caixa de sapato costuma lembrar qual forma espacial?|Paralelepípedo|Esfera|Cone
Uma bola de futebol lembra qual forma espacial?|Esfera|Cubo|Pirâmide
Qual letra vem logo depois de M no alfabeto?|N|L|P
Que palavra começa com o mesmo som de CASA?|Cavalo|Sapato|Janela
Qual destas palavras rima com PATO?|Gato|Bola|Livro
Qual palavra é o contrário de ALTO?|Baixo|Grande|Largo
Qual palavra é o contrário de CLARO?|Escuro|Brilhante|Limpo
Se uma mochila é leve, qual palavra indica o contrário?|Pesada|Pequena|Vazia
Qual sinal usamos normalmente no final de uma pergunta?|Interrogação|Vírgula|Hífen
Qual palavra nomeia uma ação?|Correr|Azul|Mesa
Como chamamos a palavra que dá nome a pessoas, animais, lugares ou coisas?|Substantivo|Número|Ponto de interrogação
Qual palavra descreve como está a água em «água fria»?|Fria|Água|Em
Qual conjunto forma uma frase completa com as palavras na ordem adequada?|O sapo pulou.|Sapo pulou o.|O pulou sapo.
Qual destas palavras tem duas sílabas?|Casa|Sol|Borboleta
Qual destas palavras tem uma sílaba?|Sol|Bola|Cadeira
Que palavra começa com a mesma sílaba de PATO?|Panela|Gato|Sapato
Que palavra termina com o mesmo som de SAPATO?|Gato|Lápis|Pipa
Qual destas palavras indica mais de um animal?|Gatos|Gato|Gata
Qual nome é usado para quem escreve um livro?|Autor|Leitor|Personagem
Quem é a pessoa que lê uma história?|Leitor|Ilustrador|Personagem
Um livro conta a aventura de uma menina. Como chamamos a menina dentro da história?|Personagem|Capa|Página
Se você quer saber o significado de uma palavra, que livro pode consultar?|Dicionário|Caderno em branco|Livro de contas
Qual destas atitudes ajuda a proteger os rios?|Não jogar lixo na água|Lavar pincéis com tinta no rio|Descartar garrafas no rio
Qual atitude ajuda a economizar energia elétrica?|Apagar a luz de um cômodo vazio|Deixar todas as luzes acesas|Abrir a geladeira sem parar
Qual destes resíduos pode virar adubo em uma composteira?|Casca de fruta|Pilha usada|Pedaço de vidro
Se uma brincadeira machuca alguém, qual é uma boa atitude?|Parar e ajudar|Continuar sem ouvir|Rir e ir embora
Como podemos resolver uma discordância durante um jogo?|Conversando e combinando regras|Tomando o brinquedo à força|Escondendo as peças do colega
Para evitar doenças, quando é bom lavar as mãos?|Antes de comer e depois do banheiro|Só ao acordar|Somente quando estão pintadas
Qual alimento vem de uma planta?|Feijão|Ovo|Leite
Qual destes alimentos precisa ser mantido refrigerado depois de aberto?|Leite|Arroz cru fechado|Feijão seco fechado
Qual profissão cuida da saúde das pessoas em consultas e tratamentos?|Médico|Pedreiro|Motorista
Qual profissão ensina e acompanha a aprendizagem na escola?|Professor|Bombeiro|Padeiro
Quem prepara e vende pães em uma padaria?|Padeiro|Jardineiro|Mergulhador
Quem cultiva alimentos no campo?|Agricultor|Maquinista|Bibliotecário
Qual destes lugares costuma guardar livros para empréstimo e leitura?|Biblioteca|Oficina mecânica|Estacionamento
Qual lugar oferece atendimento quando alguém precisa de cuidados de saúde?|Posto de saúde|Quadra de futebol|Garagem
Se hoje é dia 10 e passam dois dias, que dia do mês será?|Dia 12|Dia 8|Dia 20
Qual número é maior: 48, 84 ou 18?|84|48|18
Uma dezena corresponde a quantas unidades?|10|2|100
Qual número vem imediatamente antes de 50?|49|51|40
Qual número vem imediatamente depois de 99?|100|98|90
Qual é a metade de 10 figurinhas, repartidas igualmente?|5|2|10
Se tenho 12 figurinhas e dou 2, com quantas fico?|10|14|2
Uma caixa tem 3 fileiras de 2 lápis. Quantos lápis há no total?|6|5|8
Se divido 8 bolinhas igualmente entre 2 amigos, quantas recebe cada um?|4|2|6
`);
