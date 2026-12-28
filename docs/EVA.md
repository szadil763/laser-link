# Painel de EVA

Figuras para murais e painéis escolares cortadas em EVA, uma cor por peça.

## Banco de figuras

| Categoria | Figuras |
|---|---|
| Céu e clima | sol, nuvem, estrela, lua |
| Animais | abelha, capivara |
| Comidas | sorvete |
| Fundo do mar | peixe, polvo, caranguejo, baleia, golfinho, estrela-do-mar, cavalo-marinho, tartaruga, água-viva, concha, alga |
| Crianças | menino, menina |
| Escola | lápis, livro, mochila, maçã, relógio, ursinha e ursinho de mochila (`eva/ursinhos.ts`, para painel de volta às aulas) |
| Fazenda | vaca, porco, galinha, ovelha, pintinho |
| Selva | leão, macaco, elefante, girafa, zebra |
| Espaço | astronauta, foguete, planeta (anel em duas peças: atrás e na frente), alienígena, disco voador |
| Emojis | feliz, apaixonado, risada, piscadinha, surpreso, triste, bravo, legal (de óculos) |
| Festa junina | bandeirinhas, balão junino, fogueira, chapéu de palha, milho, pipoca, menino caipira, menina caipira |
| Páscoa | coelho, ovo decorado, ovo de chocolate, cenoura, cesta de ovos |
| Natal | Papai Noel, árvore de Natal, boneco de neve, rena, presente, sino, bengala doce, gorro |
| Dia das Mães | coração com laço, tulipa, vaso de flores, mamãe e filho, envelope com coração, borboleta |
| Dia dos Pais | gravata, camisa com gravata, papai e filho, troféu, caneca, bigode e óculos |
| Aniversário | bolo com velas, balões, chapéu de festa, cupcake, pirulito |
| Halloween | abóbora, fantasminha, morcego, gato preto, chapéu de bruxa, caldeirão, bala (tudo fofinho, nada assustador) |
| Profissões | médica, bombeiro, policial, professora, cozinheiro, construtor |
| Frutas e legumes | morango, melancia, abacaxi, banana, caju, uva, laranja, pera, tomate, brócolis, berinjela, pimentão (maçã, cenoura, milho e abóbora estão em outras categorias) |
| Instrumentos musicais | violão, tambor, teclado, xilofone, pandeiro, maracas |
| Esportes | bola de futebol, bola de basquete, bola de vôlei, raquete e bolinha, medalha, skate |
| Dinossauros | tiranossauro, tricerátops, pescoçudo, estegossauro, pterossauro, filhote no ovo |
| Insetos e jardim | joaninha, formiga, lagarta, caracol, libélula, vaga-lume (abelha e borboleta estão em outras categorias) |
| Corpo humano | olho, orelha, nariz, boca, mão, pé, dente com escova |
| Sentimentos | rostinhos de crianças: feliz, triste, bravo, com medo, surpreso, envergonhado, calmo (a cor não indica o sentimento; quem diz é a expressão) |
| Higiene | sabonete, pasta de dente, toalha, chuveiro, xampu, pente |
| Meios de comunicação | celular, telefone, rádio, televisão, computador, jornal (genéricos, sem marca) |
| Casa e móveis | casinha, cama, sofá, mesa e cadeira, abajur, geladeira |
| Estações do ano | a mesma árvore na primavera, no verão, no outono e no inverno (para o painel lado a lado), guarda-chuva, guarda-sol |
| Alfabeto | um cartão por letra (A a Z): letra gorducha para colar, uma figura do banco que começa com a letra e a palavra gravada (ABELHA, BANANA, CAPIVARA...). Para H, K, Q, W e Y há figurinhas próprias: hambúrguer, kiwi, queijo, waffle e yakisoba |
| Números | um cartão por número (0 a 9): número gorducho, a quantidade de figurinhas para contar e o nome gravado (o zero tem uma cestinha vazia) |
| Formas geométricas | círculo, quadrado, triângulo, retângulo, losango, oval, hexágono, pentágono, com rostinho e o nome gravado |
| Cores | um cartão por cor (vermelho, laranja, amarelo, verde, azul, roxo, rosa, marrom, preto, branco, cinza): mancha de tinta fofinha na cor, uma figura do banco da mesma cor e o nome gravado |
| Super-heróis | super-heroína e super-herói mirins, originais (capa, máscara e emblema próprio de coração e de sol; nada de personagem de quadrinho ou filme) |
| Transportes | carro, ônibus escolar, avião, barco, trem, bicicleta |
| Folclore | Saci (sem cachimbo, para escola), Curupira, Iara, Boto-cor-de-rosa, Boitatá, Mula sem cabeça, Lobisomem |

Estilo: olhos grandes com dois brilhos, bochechas rosadas, sorriso pequeno, formas arredondadas e textura gravada (ventosas, escamas, linhas da concha, nervura da alga). Fundo do mar em `eva/mar.ts`, escola em `eva/escola.ts`, fazenda em `eva/fazenda.ts`, selva em `eva/selva.ts`, espaço em `eva/espaco.ts`, emojis em `eva/emojis.ts`, festa junina em `eva/junina.ts`, Páscoa em `eva/pascoa.ts`, Natal em `eva/natal.ts`, Dia das Mães em `eva/maes.ts`, aniversário em `eva/aniversario.ts`, Dia dos Pais em `eva/pais.ts`, Halloween em `eva/halloween.ts`, folclore em `eva/folclore.ts`, profissões em `eva/profissoes.ts`, transportes em `eva/transportes.ts`, frutas e legumes em `eva/frutas.ts`, instrumentos em `eva/musica.ts`, esportes em `eva/esportes.ts`, dinossauros em `eva/dinos.ts`, insetos em `eva/insetos.ts`, corpo humano em `eva/corpo.ts`, sentimentos em `eva/sentimentos.ts`, higiene em `eva/higiene.ts`, comunicação em `eva/comunicacao.ts`, casa em `eva/casa.ts`, estações em `eva/estacoes.ts`, formas em `eva/formas.ts`, cores em `eva/cores.ts`, super-heróis em `eva/herois.ts`, alfabeto e números em `eva/alfabeto.ts` (a letra gorducha é a fonte de traço único do app engrossada, sem fonte de terceiros; a palavra gravada sai sem acento, porque essa fonte só tem maiúsculas sem acento), as outras em `eva/figures.ts`; olhos, bochechas e cílios em `eva/kit.ts`.

## Como funciona

- Cada figura do banco (`packages/gcode/src/eva/figures.ts`) é feita de **partes**. Cada parte tem nome, cor de EVA e **ordem de colagem** (0 embaixo). As partes de baixo passam um pouco por baixo das de cima.
- **Detalhes** (olhos, boca, linhas da casquinha) pertencem a uma parte e são **gravados** no EVA dela: `line` grava a linha e `fill` grava preenchido (fica escuro, como pupila).
- Na janela **EVA** a pessoa escolhe figuras, tamanho (lado maior) e quantidade, e pode trocar a cor de uma parte, juntar partes ou deixar uma parte sem cortar.
- As peças de todas as figuras são agrupadas **por cor** e distribuídas em folhas do tamanho da área útil da mesa (`evaCutSheets`). Uma parte com pedaços soltos (dois braços, duas bochechas) vira peças separadas.
- A **folha de montagem** (`assemblyHtml`) mostra cada figura com o número das peças na ordem de colagem e quantas folhas de cada cor são precisas.

## Cortar

1. Abra a folha de uma cor na mesa (**Folha 1 na mesa**). A camada já vem com o material EVA (o de exemplo é **EVA 2 mm**).
2. Coloque a folha de EVA no canto da origem, confira com **Simular** e **Enquadrar** e corte. A gravação dos detalhes vem antes do corte.
3. EVA derrete fácil: use pouca potência, mantenha a exaustão ligada e teste antes numa sobra.

## Nova figura

Desenhe com as formas de `eva/geom.ts` (círculo, elipse, retângulo arredondado, estrela, polígono, curva, traço que afina, girar, espelhar, juntar, recortar, cruzar, arredondar). Regras:

- Figuras **originais**: não copiar personagens nem desenhos de outras pessoas ou marcas.
- Toda parte é fechada. Partes de baixo passam 2 a 3 mm por baixo das de cima.
- Peça menor que ~3 mm não corta bem em EVA. Detalhe fino vai como gravação.
- Rode `npm test`: os testes conferem que tudo cabe nas folhas e que os detalhes caem dentro das suas peças.

## Próximas fases

- Mais figuras e categorias (letras minúsculas, sinais de trânsito, bandeiras e mapa do Brasil).
- Vetorizar uma imagem enviada pela pessoa, separando por cor.
- Modelos de painel prontos (ajudantes do dia, rotina, o tempo, aniversariantes).
- Exportar o molde em PDF para imprimir.
