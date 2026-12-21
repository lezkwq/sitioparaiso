export type Foto = {
  arquivo: string
  largura: number
  altura: number
  legenda: string
  alt: string
  posicao?: string
  posicaoMovel?: string
}

export const site = {
  nome: 'Sítio Paraíso',
  titulo: 'Sítio Paraíso | Espaço para eventos em Marituba, PA',
  descricao: 'Reúna a turma no Sítio Paraíso, em Marituba. Conheça as duas piscinas, o campo, o parquinho e a área com churrasqueira. Consulte sua data pelo WhatsApp.',
  privacidade: {
    caminho: '/politica-de-privacidade',
    titulo: 'Política de Privacidade | Sítio Paraíso',
    descricao: 'Saiba como o Sítio Paraíso utiliza e protege suas informações pessoais durante a navegação e as solicitações de orçamento.',
  },
  compartilhamento: '/og-sitio-paraiso.png',
  marca: '/images/identidade/logo.png',
  favicons: [16, 32, 180, 512].map(tamanho => ({ tamanho, arquivo: `/images/identidade/favicon-${tamanho}.png` })),
}

export const contatos = {
  numero: '5591984029921',
  telefoneVisivel: '(91) 98402-9921',
  email: 'sitioparaisomarituba@gmail.com',
  instagram: 'https://www.instagram.com/o.sitioparaiso/',
  facebook: 'https://www.facebook.com/people/S%C3%ADtio-Para%C3%ADso/100085682538444/?ref=PROFILE_EDIT_xav_ig_profile_page_web#',
  endereco: 'Rua Nova, 15, Santa Clara Mtub, Marituba, PA, 67200-000',
  mapa: 'https://www.google.com/maps/place/S%C3%ADtio+Para%C3%ADso/@-1.3863565,-48.3271649,15z/data=!4m15!1m8!3m7!1s0x92a4f5763e0fd1c7:0x7d5e7858198d749c!2zU8OtdGlvIFBhcmHDrXNv!8m2!3d-1.3862959!4d-48.3274526!10e5!16s%2Fg%2F11vhk3z41_!3m5!1s0x92a4f5763e0fd1c7:0x7d5e7858198d749c!8m2!3d-1.3862959!4d-48.3274526!16s%2Fg%2F11vhk3z41_?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D',
  mapaEmbed: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7977.300836070382!2d-48.3271649!3d-1.3863565!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x92a4f5763e0fd1c7%3A0x7d5e7858198d749c!2zU8OtdGlvIFBhcmHDrXNv!5e0!3m2!1spt-BR!2sbr!4v1797556085256!5m2!1spt-BR!2sbr',
}

export function whatsapp(mensagem?: string) {
  const destino = `https://wa.me/${contatos.numero}`
  return mensagem ? `${destino}?text=${encodeURIComponent(mensagem)}` : destino
}

export const saudacaoWhatsApp = 'Oi Gabriel!'
export const mensagemDireta = `${saudacaoWhatsApp} Queria tirar uma dúvida sobre o espaço.`
export const mensagemDayPet = `${saudacaoWhatsApp}\nQueria agendar o Day Pet.\nQuais são os próximos dias disponíveis?`

export const menu = [
  ['o-sitio', 'O Sítio'], ['eventos', 'Eventos'], ['estrutura', 'Estrutura'],
  ['avaliacoes', 'Avaliações'], ['localizacao', 'Localização'], ['duvidas', 'Dúvidas'],
] as const

export const hero = {
  desktop: { arquivo: '/images/hero/casa-frente.jpg', largura: 1461, altura: 1076 },
  celular: { arquivo: '/images/hero/casa-frente-vertical.jpg', largura: 941, altura: 1672 },
}

export const editoriais: Record<'apresentacao' | 'encerramento', Foto> = {
  apresentacao: {
    arquivo: '/images/editorial/caminho-entre-coqueiros.jpg', largura: 1098, altura: 1433,
    legenda: 'Caminho entre coqueiros', alt: 'Gramado do sítio entre coqueiros, com a casa ao fundo', posicao: '50% 54%', posicaoMovel: '50% 58%',
  },
  encerramento: {
    arquivo: '/images/editorial/caminho-para-a-casa.jpg', largura: 1095, altura: 1437,
    legenda: 'Caminho pelo jardim', alt: 'Caminho de tijolos pelo jardim até a casa amarela', posicao: '50% 59%', posicaoMovel: '50% 67%',
  },
}

export const categorias = [
  {
    id: 'aniversarios', nome: 'Aniversários',
    descricao: 'Reúna quem você gosta para comemorar mais um ano de vida.',
    largura: 874, altura: 1092, alt: 'Mesa de doces decorada com flores brancas', posicao: '50% 57%', posicaoMovel: '50% 54%',
  },
  {
    id: 'festas-infantis', nome: 'Festas infantis',
    descricao: 'Piscina, parquinho e muito espaço para a criançada brincar.',
    largura: 1440, altura: 1743, alt: 'Decoração infantil com painel e balões coloridos', posicao: '50% 58%', posicaoMovel: '50% 56%',
  },
  {
    id: 'familia-e-amigos', nome: 'Família e amigos',
    descricao: 'Um dia de churrasco, piscina e conversa sem pressa.',
    largura: 1094, altura: 1438, alt: 'Carnes na churrasqueira com mesas da varanda ao fundo', posicao: '50% 63%', posicaoMovel: '50% 64%',
  },
  {
    id: 'confraternizacoes', nome: 'Confraternizações',
    descricao: 'Reúna a equipe para passar um dia fora da rotina.',
    largura: 1096, altura: 1435, alt: 'Mesa comprida com pratos e copos na varanda amarela', posicao: '50% 63%', posicaoMovel: '50% 59%',
  },
  {
    id: 'encontros-religiosos', nome: 'Encontros religiosos',
    descricao: 'Um espaço tranquilo em meio à natureza para reunir sua comunidade.',
    largura: 827, altura: 827, alt: 'Alameda gramada com coqueiros dos dois lados', posicao: '50% 63%', posicaoMovel: '50% 61%',
  },
  {
    id: 'day-pet', nome: 'Day Pet',
    descricao: 'Um dia inteiro ao ar livre com seu melhor amigo.',
    largura: 1440, altura: 1704, alt: 'Mulher agachada com um cachorro dourado no gramado', posicao: '43% 84%', posicaoMovel: '44% 84%',
  },
  {
    id: 'grandes-eventos', nome: 'Grandes eventos e festivais',
    descricao: 'Um espaço amplo para receber grandes festas, festivais, eventos automotivos e celebrações de grande porte, com estrutura para reunir muitas pessoas.',
    largura: 1120, altura: 1600, alt: 'Público em frente a um palco iluminado à noite', posicao: '50% 58%',
  },
] as const

export const tiposDeEvento = [
  { id: 'aniversarios', nome: 'Festas e comemorações' },
  { id: 'festas-infantis', nome: 'Festas infantis' },
  { id: 'familia-e-amigos', nome: 'Eventos familiares' },
  { id: 'confraternizacoes', nome: 'Confraternizações' },
  { id: 'encontros-religiosos', nome: 'Encontros religiosos' },
  { id: 'eventos-corporativos', nome: 'Eventos corporativos' },
  { id: 'grandes-eventos', nome: 'Grandes eventos e festivais' },
  { id: 'outro', nome: 'Outros eventos' },
] as const

export const periodosDeEvento = [
  { id: 'day-use-manha', nome: 'Day Use — 8h às 18h30' },
  { id: 'day-use-tarde', nome: 'Day Use — 10h às 20h30' },
  { id: 'uma-diaria', nome: '1 diária (com pernoite)' },
  { id: 'duas-diarias', nome: '2 diárias (com pernoite)' },
  { id: 'tres-diarias', nome: '3 diárias (com pernoite)' },
  { id: 'mais-diarias', nome: 'Mais de 3 diárias' },
  { id: 'outro', nome: 'Outro horário ou período' },
] as const

const gal = '/images/galeria/'

export const galeria: Foto[] = [
  { arquivo: `${gal}piscina-com-toboagua.jpg`, largura: 1139, altura: 1381, legenda: 'Piscina com boia amarela e toboágua', alt: 'Boia amarela na piscina, com toboágua azul ao fundo', posicao: '50% 58%', posicaoMovel: '50% 60%' },
  { arquivo: `${gal}piscina-e-cerca-viva.jpg`, largura: 1091, altura: 1442, legenda: 'Piscina vista por trás da cerca viva', alt: 'Piscina azul entre a cerca viva e as árvores', posicao: '50% 70%', posicaoMovel: '50% 68%' },
  { arquivo: `${gal}piscina-infantil.jpg`, largura: 960, altura: 1280, legenda: 'Piscina infantil', alt: 'Piscina azul vista de lado entre as plantas e o piso do pátio' },
  { arquivo: `${gal}parquinho-e-balancos.jpg`, largura: 1280, altura: 960, legenda: 'Parquinho e balanços', alt: 'Escorregador, balanços azuis e canteiros ao redor do parquinho' },
  { arquivo: `${gal}criancas-no-parquinho.jpg`, largura: 1097, altura: 1434, legenda: 'Crianças no parquinho', alt: 'Crianças perto do escorregador azul, ao lado do canteiro', posicao: '50% 47%', posicaoMovel: '50% 50%' },
  { arquivo: `${gal}parquinho-entre-flores.jpg`, largura: 960, altura: 1280, legenda: 'Parquinho entre as flores', alt: 'Balanços azuis atrás de um canteiro florido, com coqueiros ao fundo', posicao: '50% 57%' },
  { arquivo: `${gal}balancos-no-jardim.jpg`, largura: 1103, altura: 1426, legenda: 'Balanços no jardim', alt: 'Balanços azuis no parquinho perto da área coberta' },
  { arquivo: `${gal}campo-de-futebol.jpg`, largura: 1182, altura: 1330, legenda: 'Campo de futebol', alt: 'Bola no gramado, com traves e um jogador ao fundo', posicao: '50% 65%', posicaoMovel: '50% 62%' },
  { arquivo: `${gal}caminho-do-gramado.jpg`, largura: 828, altura: 1104, legenda: 'Caminho pelo gramado', alt: 'Pessoa caminhando pelo gramado entre fileiras de coqueiros' },
  { arquivo: `${gal}vista-do-gramado.jpg`, largura: 960, altura: 1280, legenda: 'Vista do gramado', alt: 'Área ampla de grama cercada de coqueiros e outras árvores', posicao: '50% 57%' },
  { arquivo: `${gal}sombra-dos-coqueiros.jpg`, largura: 1723, altura: 913, legenda: 'Sombra dos coqueiros no gramado', alt: 'Coqueiros no gramado ensolarado com uma bicicleta ao lado', posicao: '62% 50%', posicaoMovel: '62% 50%' },
  { arquivo: `${gal}cachorro-no-gramado.jpg`, largura: 720, altura: 852, legenda: 'Cachorro no gramado', alt: 'Cachorro dourado deitado na grama olhando para a direita', posicao: '50% 86%', posicaoMovel: '50% 88%' },
  { arquivo: `${gal}fachada-da-casa.jpg`, largura: 1280, altura: 960, legenda: 'Fachada da casa', alt: 'Casa amarela com varanda, vasos e gramado à frente' },
  { arquivo: `${gal}entrada-da-varanda.jpg`, largura: 1100, altura: 1430, legenda: 'Entrada da varanda pelo jardim', alt: 'Caminho entre canteiros em direção à varanda amarela', posicao: '50% 53%', posicaoMovel: '50% 55%' },
  { arquivo: `${gal}caminho-da-varanda.jpg`, largura: 960, altura: 1280, legenda: 'Caminho até a varanda', alt: 'Caminho de pedra em frente à varanda amarela com canteiro de flores', posicao: '50% 60%' },
  { arquivo: `${gal}mesas-da-area-coberta.jpg`, largura: 1093, altura: 1439, legenda: 'Mesas da área coberta', alt: 'Mesas e cadeiras de plástico sob o telhado de madeira', posicao: '50% 70%', posicaoMovel: '50% 70%' },
  { arquivo: `${gal}mesas-e-cadeiras.jpg`, largura: 960, altura: 1280, legenda: 'Mesas e cadeiras na varanda', alt: 'Fileiras de mesas e cadeiras sob o telhado da varanda', posicao: '50% 68%' },
  { arquivo: `${gal}mesa-na-area-coberta.jpg`, largura: 960, altura: 1280, legenda: 'Mesa na área coberta', alt: 'Mesa com cadeiras perto da bancada e do freezer na área coberta', posicao: '50% 66%' },
  { arquivo: `${gal}mesa-posta-na-varanda.jpg`, largura: 960, altura: 1280, legenda: 'Mesa posta na varanda', alt: 'Mesa de madeira com pratos brancos em frente à bancada da varanda', posicao: '50% 67%' },
  { arquivo: `${gal}mesa-com-bancos.jpg`, largura: 1280, altura: 960, legenda: 'Mesa de madeira com bancos', alt: 'Mesa comprida com bancos e pratos brancos perto da parede amarela' },
]

export const avaliacoes = {
  nota: '5,0 de 5',
  quantidade: '20 avaliações no Google',
  pesquisa: 'https://forms.gle/qCFLccs3gk8H1Yzo9',
  escreverNoGoogle: 'https://g.page/r/CZx0jRlYeF59EBM/review',
  relatos: [
    { autor: 'Paulino Coelho', texto: 'lugar excepcional! muito legal para passar o dia com a família e amigos!' },
    { autor: 'Gabriel Figueiredo Costa', texto: 'Ambiente muito bom, espaçoso, arejado, recomendo bastante para passar o dia com os amigos e familiares!!' },
    { autor: 'Marina de Oliveira Costa', texto: 'Muito lindo o local! Preços ótimos! Amei! Voltarei sem dúvidas!!' },
    { autor: 'Lucas Sobral', texto: 'ótimo lugar para reunir a família e amigos,local espaçoso e calmo,recomendo!' },
  ],
}

const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const periodo = (inicio: number, fim: number) => `${dias[inicio]} a ${dias[fim]}`

export const condicoes = {
  fuso: 'America/Belem',
  eventos: { capacidade: 100 },
  dayPet: { inicio: 1, fim: 3, clube: 'Clube de Goldens de Belém', desconto: 20 },
}

const { eventos, dayPet } = condicoes
export const textoClube = `Faz parte do ${dayPet.clube}? Mostre um print que comprove sua participação no grupo e ganhe ${dayPet.desconto}% de desconto no Day Pet.`

export const duvidas: { pergunta: string; respostas: (string | string[])[] }[] = [
  {
    pergunta: 'Como faço para reservar uma data?',
    respostas: [
      'Para reservar sua data, é necessário realizar o pagamento de 50% do valor combinado antecipadamente. Os outros 50% são pagos no dia do evento.',
      'Aceitamos Pix, dinheiro e cartões de crédito e débito, com pagamento realizado por meio de link.',
    ],
  },
  {
    pergunta: 'O que está incluso na locação?',
    respostas: [
      'Ao reservar o Sítio Paraíso, você tem acesso a toda a estrutura disponível no espaço, que conta com:',
      ['Campo de futebol;', 'Parquinho infantil;', 'Churrasqueira;', 'Duas piscinas, sendo uma com toboágua infantil;', 'Freezers;', 'Banheiros;', 'Ampla área verde.'],
      'Também disponibilizamos mesas e cadeiras para utilização durante o evento.',
    ],
  },
  {
    pergunta: 'Posso levar fornecedores e contratar serviços por conta própria?',
    respostas: ['Sim! Você fica à vontade para levar seu buffet, decoração, contratar bandas, DJs e outros profissionais ou serviços de sua preferência para realizar seu evento.'],
  },
  {
    pergunta: 'Posso levar minhas próprias comidas e bebidas?',
    respostas: ['Sim! Você pode levar as comidas e bebidas de sua preferência e aproveitar toda a estrutura do espaço para preparar e servir o que desejar. Não oferecemos serviço de restaurante ou venda de alimentos e bebidas no local.'],
  },
  {
    pergunta: 'Posso visitar o espaço antes de reservar?',
    respostas: ['Sim! Você pode agendar uma visita com antecedência para conhecer nossa estrutura e conferir tudo de perto.'],
  },
  {
    pergunta: 'O espaço possui estacionamento?',
    respostas: ['Sim! O sítio conta com uma ampla área verde que também é utilizada como estacionamento, oferecendo espaço para acomodar diversos veículos.'],
  },
  {
    pergunta: 'É permitido som e música durante o evento?',
    respostas: ['Sim! É permitido utilizar som, música ao vivo, bandas, DJs e outros equipamentos de sonorização durante o evento.'],
  },
  {
    pergunta: 'Existe cobrança adicional para convidados extras?',
    respostas: [`Sim! O valor da locação tem como base eventos de até ${eventos.capacidade} pessoas. Para eventos com público maior, é cobrado um adicional proporcional à quantidade de convidados. Temos capacidade para receber eventos de grande porte, mediante consulta.`],
  },
]
