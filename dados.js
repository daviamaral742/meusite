/* DADOS DO NEGÓCIO: este é o único arquivo que se edita.
   De onde veio: "04 - Cardapio e precos/cardapio-extraido.txt" (12/12/2026), "horario.txt" (12/12/2026) e a pasta "links" da RW.

   REGRAS
   - Campo vazio, null ou "a confirmar" NÃO aparece na página.
   - horario: cada dia é uma lista de turnos [abre, fecha] em "HH:MM". Ex.: [["10:00","14:00"], ["18:00","23:30"]].
     Um turno só também pode ser escrito ["18:00","23:30"]. null = FECHADO (confirmado). Dia ausente = não aparece.
     Se "fecha" for menor ou igual a "abre", o turno vira a madrugada (ex.: ["18:00","01:00"]).
     Se um turno do dia estiver errado, o dia inteiro some, para não informar horário falso.
   - whatsapp: aceita "(31) 99999-9999", "31999999999" ou "5531999999999". Sem 55, a página acrescenta.
   - itens: preco é número (28 ou 39.9). precoAntes = preço riscado, só aparece se for maior que o preco.
     aPartirDe: true mostra "a partir de". selos = etiquetas curtas. foto, largura e altura (em pixels) são opcionais.
     destaque: "Mais pedido" ou "Burger do mês" mostra o item em cartão grande, com essa etiqueta, no começo da categoria.
     true faz o cartão sem etiqueta. Use em 2 no máximo, e só se a loja confirmar.
     desc: curta, só o que vem no item.
     linha: frase de uma linha para os cartões da página inicial (só hambúrgueres).
   - fotos: só a PRIMEIRA aparece, na capa. recorte: true = fundo transparente. montar: true = animação de montagem feita para a foto do Serro. Foto comum: sem recorte.
     Só imagens com autorização de uso.
   - palavraFundo: palavra em pé ao lado da foto da capa. Vazio = sem palavra.
   - comoPedir, entrega, pagamento, delivery, duvidas: cada um só aparece quando tem dado. Dúvida precisa de pergunta E resposta.
   - montarPedido: true deixa somar itens no cardápio e manda a lista pronta no WhatsApp. false desliga os botões de +.
   - delivery e links: só endereços começando com https://
   - estado: "exemplo" ou "confirmado". "confirmado" só vale com aprovadoPor { nome, data }.
     Sem os dois, a linha de prévia continua na página.
     Ao publicar de verdade, troque também no index.html o <title> e apague a linha do "noindex",
     porque buscadores podem ler o HTML antes deste arquivo. */
window.NEGOCIO = {
  estado: "exemplo",
  aprovadoPor: null,               // interno, nunca aparece: { nome: "...", data: "AAAA-MM-DD" }

  nome: "Hamburgueria RW",
  tipo: "Castelo, Belo Horizonte",
  logo: "img/logo.webp",
  chamada: "Hambúrguer com",
  chamadaDestaque: "Queijo do Serro",
  palavraFundo: "Serro",
  fotos: [
    { src: "img/destaque/serro.webp", largura: 660, altura: 680, recorte: true, montar: true, alt: "Serro Burguer: pão, rúcula, geleia de pimenta, Queijo do Serro derretido e carne" }
  ],

  endereco: "Av. Altamiro Avelino Soares, 486, Lj 05, Castelo, Belo Horizonte, MG, 31330-000",
  mapa: "https://www.google.com/maps/place/Hamburgueria%2BRW/@-19.8825814,-43.9986412,1112m/data=!3m1!1e3!4m8!3m7!1s0xa6917b32eb0e7b%3A0x3358fe3b611c016b!8m2!3d-19.8825814!4d-43.9986412!9m1!1b1!16s%2Fg%2F11nvdzg8w9?entry=ttu",

  fuso: "America/Sao_Paulo",
  horario: {                       // Google, conferido pelo Davi em 18/12/2026
    dom: [["17:00", "23:30"]],
    seg: [["10:00", "14:00"]],
    ter: [["10:00", "14:00"], ["18:00", "23:00"]],
    qua: [["10:00", "14:00"], ["18:00", "23:30"]],
    qui: [["10:00", "14:00"], ["18:00", "23:30"]],
    sex: [["10:00", "14:00"], ["18:00", "23:30"]],
    sab: [["18:00", "23:30"]]
  },

  whatsapp: "(31) 99013-9547",     // número REAL da RW: tocar no botão abre a conversa com a loja
  mensagem: "Oi, RW! Vim pelo site e quero fazer um pedido.",
  montarPedido: true,

  // Só preencha o que a loja confirmou. Vazio, null ou "a confirmar" não aparece.
  // Até 3 passos curtos. Descrevem este site; se desligar o montarPedido, ajuste o primeiro.
  comoPedir: ["Toque no + dos itens que você quer.", "Toque em “Pedir no WhatsApp”. A lista vai pronta.", "Confirme o pedido na conversa."],
  entrega: {
    retirada: true,                // veio do texto do site-principal ("Delivery, retirada ou no salão"). CONFIRMAR COM A LOJA
    area: "a confirmar",           // Ex.: "Castelo e bairros vizinhos"
    taxa: "a confirmar",           // número (5 ou 7.5) ou texto curto ("Grátis no bairro")
    pedidoMinimo: "a confirmar"    // número
  },
  pagamento: [],                   // Ex.: ["Pix", "Cartão", "Dinheiro"]
  delivery: [
    { nome: "iFood", url: "https://www.ifood.com.br/delivery/belo-horizonte-mg/hamburgueria-rw-castelo/619536c2-c5a5-4511-b164-f1ac35543645" },
    { nome: "CardápioWeb", url: "https://app.cardapioweb.com/hamburgueriarw" }
  ],
  // Respostas tiradas do cardápio e do horário. Pagamento e alergênicos: acrescentar quando a loja responder.
  duvidas: [
    { pergunta: "Tem almoço?", resposta: "Sim, de segunda a sexta, das 10h às 14h, no salão e no delivery." },
    { pergunta: "Quais hambúrgueres vêm com fritas?", resposta: "Serro, Escort, Del Rey, Variant, Jeep e Dodge Charger vêm com 100g de fritas." },
    { pergunta: "Qual é o maior hambúrguer?", resposta: "O Dodge Charger, com 360g de carne bovina (3 x 120g)." },
    { pergunta: "Como funciona o pedido pelo site?", resposta: "Toque no + dos lanches e depois em “Pedir pelo WhatsApp”. A lista vai pronta na conversa; é só confirmar com a loja." },
    { pergunta: "Dá para pedir pelo iFood?", resposta: "Sim. O botão está em “Onde estamos”." }
  ],

  // História: texto do perfil da RW no Google (18/12/2026).
  historia: "A RW nasceu na cidade do Serro em 2021, com receitas próprias. Depois abriu a unidade oficial em Belo Horizonte, no bairro Castelo. O diferencial da casa é o tradicional Queijo do Serro nos hambúrgueres artesanais. De segunda a sexta também tem almoço, no salão e no delivery.",
  precoPorPessoa: "R$ 40 a 60",    // Google, informado por 23 pessoas

  // Avaliações públicas do Google (18/12/2026). Só nome e frase, sem foto.
  avaliacoes: [
    { nome: "Wanderson Bruno", texto: "Uma das melhores casa de hambúrguer de BH, ambiente gostoso e preço justo." },
    { nome: "Silvio Mendes", texto: "Com certeza o melhor almoço do bairro Castelo." },
    { nome: "Ana Luisa Rocha", texto: "Atendimento super rápido, sanduíche e batata uma delícia." }
  ],
  avaliacoesLink: "https://www.google.com/maps/place/Hamburgueria%2BRW/@-19.8825814,-43.9986412,1112m/data=!3m1!1e3!4m8!3m7!1s0xa6917b32eb0e7b%3A0x3358fe3b611c016b!8m2!3d-19.8825814!4d-43.9986412!9m1!1b1!16s%2Fg%2F11nvdzg8w9?entry=ttu",

  links: [                         // contato, no rodapé
    { nome: "Instagram", url: "https://www.instagram.com/hamburgueriarw_castelo/" },
    { nome: "Página da bio", url: "https://beacons.ai/hamburgueriarw" }
  ],

  itens: [
    // Hambúrgueres
    { categoria: "Hambúrgueres", nome: "Serro Burguer", linha: "Queijo do Serro, bacon, geleia de pimenta e rúcula.", preco: 39.9, precoAntes: 42.9, destaque: "Mais pedido", selos: ["Oferta"], foto: "img/destaque/serro.webp", largura: 660, altura: 680,
      desc: "Pão australiano tostado, blend bovino de 120g, bacon, queijo do Serro, geleia de pimenta, rúcula e maionese RW. Acompanha 100g de fritas." },
    { categoria: "Hambúrgueres", nome: "Uno Burguer", linha: "Cheddar cremoso e bacon em tiras.", preco: 28, foto: "img/cardapio/uno.webp", largura: 288, altura: 227,
      desc: "Pão brioche, 120g de blend bovino, cheddar cremoso, bacon em tiras e maionese RW." },
    { categoria: "Hambúrgueres", nome: "Escort Burguer", linha: "Bacon, cheddar, onion rings e tomate.", preco: 38.9, foto: "img/cardapio/escort.webp", largura: 277, altura: 288,
      desc: "Pão brioche, 120g de blend bovino, tiras de bacon, cheddar, onion rings, tomate, alface e maionese RW. Acompanha 100g de fritas." },
    { categoria: "Hambúrgueres", nome: "Marea Burguer", linha: "Milho, bacon, ovo, mussarela e batata palha.", preco: 38.9, destaque: "Mais pedido", foto: "img/destaque/marea.webp", largura: 680, altura: 607,
      desc: "Pão de hambúrguer, blend de carne bovina, milho, bacon, ovo, mussarela, batata palha, alface, tomate e molho especial RW." },
    { categoria: "Hambúrgueres", nome: "Del Rey Burguer", linha: "Duplo blend de 240g, bacon e cheddar.", preco: 44, precoAntes: 45.9, selos: ["Recomendado", "Oferta"], foto: "img/cardapio/delrey.webp", largura: 278, altura: 288,
      desc: "Pão brioche, duplo blend bovino 240g, bacon em tiras, cheddar, cebola roxa, molho barbecue e maionese RW. Acompanha fritas 100g." },
    { categoria: "Hambúrgueres", nome: "Variant Burguer", linha: "Frango empanado crocante, mussarela e cheddar.", preco: 35.9, foto: "img/cardapio/variant.webp", largura: 288, altura: 280,
      desc: "Pão brioche, frango empanado crocante, mussarela, cheddar, cebola caramelizada, alface, tomate, molho barbecue e maionese RW. Acompanha 100g de fritas." },
    { categoria: "Hambúrgueres", nome: "Jeep Burguer", linha: "Duplo blend de 240g, bacon, ovo e mussarela.", preco: 51, foto: "img/cardapio/jeep.webp", largura: 264, altura: 288,
      desc: "Pão brioche, duplo blend bovino de 240g, cheddar, bacon, ovo, muçarela, alface, tomate, cebola caramelizada, barbecue e maionese RW. Acompanha 100g de fritas." },
    { categoria: "Hambúrgueres", nome: "Dodge Charger Burguer", linha: "Triplo blend de 360g, cheddar e bacon.", preco: 55, foto: "img/cardapio/dodge.webp", largura: 239, altura: 288,
      desc: "Pão brioche, triplo blend de carne bovina com 360g, cheddar, bacon, molho barbecue e maionese RW. Acompanha 100g de fritas." },

    // Entradas
    { categoria: "Entradas", nome: "Fritas com costela desfiada e cream cheese", preco: 35, foto: "img/cardapio/fritas-costela.webp", largura: 286, altura: 288,
      desc: "Costela bovina desfiada sobre fritas crocantes, com cream cheese." },
    { categoria: "Entradas", nome: "Filé de tilápia com fritas", preco: 39.9, foto: "img/cardapio/tilapia.webp", largura: 288, altura: 219,
      desc: "Filé de tilápia crocante, com batatas fritas e maionese RW." },
    { categoria: "Entradas", nome: "Fritas RW (Individual)", preco: 10, foto: "img/cardapio/fritas-rw.webp", largura: 288, altura: 167 },
    { categoria: "Entradas", nome: "Fritas com cheddar e bacon", preco: 25, foto: "img/cardapio/fritas-cheddar.webp", largura: 288, altura: 162,
      desc: "Fritas crocantes com cheddar cremoso e cubos de bacon. Peso aproximado: 300g." },
    { categoria: "Entradas", nome: "Steak de frango", preco: 15, foto: "img/cardapio/steak.webp", largura: 288, altura: 204,
      desc: "Steaks de frango crocantes por fora e macios por dentro. Acompanha maionese RW. Embalagem com 12 unidades." },
    { categoria: "Entradas", nome: "Fritas com Onion Rings", preco: 25, foto: "img/cardapio/fritas-onion.webp", largura: 288, altura: 235,
      desc: "Porção de Onion Rings e batatas fritas, com maionese RW." },
    // CONFIRMAR COM A LOJA: o nome diz cream cheese, mas a descrição do CardápioWeb diz "cheddar cremoso".
    { categoria: "Entradas", nome: "Fritas com cream cheese e bacon", preco: 25, foto: "img/cardapio/fritas-cream.webp", largura: 288, altura: 240,
      desc: "Fritas crocantes com cubos de bacon. Peso aproximado: 300g." },

    // Sobremesa
    { categoria: "Sobremesa", nome: "Pudim no copo", preco: 18.9, selos: ["Mais pedido"], foto: "img/cardapio/pudim.webp", largura: 194, altura: 288,
      desc: "Pudim tradicional no copo americano" },
    { categoria: "Sobremesa", nome: "Pipoca Gourmet", preco: 9 },

    // Açaí
    { categoria: "Açaí", nome: "Creme açaí 500 ml", preco: 20, foto: "img/cardapio/acai-creme-500.webp", largura: 175, altura: 288,
      desc: "Creme açaí, leite condensado, leite em pó, banana e granola." },
    { categoria: "Açaí", nome: "Creme açaí 300 ml", preco: 16, foto: "img/cardapio/acai-creme-300.webp", largura: 242, altura: 288,
      desc: "Creme açaí, leite condensado, leite em pó, banana e granola." },
    { categoria: "Açaí", nome: "Vitamina de açaí 500 ml", preco: 15, foto: "img/cardapio/acai-vit-500.webp", largura: 152, altura: 288 },
    { categoria: "Açaí", nome: "Vitamina de açaí 300 ml", preco: 12, foto: "img/cardapio/acai-vit-300.webp", largura: 200, altura: 288 },

    // Bebidas
    { categoria: "Bebidas", nome: "Refrigerante lata 350 ml", preco: 6, aPartirDe: true },
    { categoria: "Bebidas", nome: "Suco Del Valle 290 ml uva", preco: 7 },
    { categoria: "Bebidas", nome: "Suco Del Valle 290 ml pêssego", preco: 7 },
    { categoria: "Bebidas", nome: "Água com gás", preco: 6 },
    { categoria: "Bebidas", nome: "Água sem gás", preco: 5 },
    { categoria: "Bebidas", nome: "Energético Red Bull", preco: 15 },
    { categoria: "Bebidas", nome: "Energético Monster", preco: 15 },
    { categoria: "Bebidas", nome: "Absolut Vodka Sprite", preco: 11.99 },
    { categoria: "Bebidas", nome: "Schweppes Gin tônica Pink", preco: 11.99,
      desc: "7% vol. alc. Frutas vermelhas" },
    { categoria: "Bebidas", nome: "Schweppes tônica Rosé", preco: 6,
      desc: "Sabor Frutas Vermelhas" }
  ],

  rodape: "Imagens ilustrativas. Preços do cardápio digital da RW em 12/12/2026."
};
