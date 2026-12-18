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
  email: 'gabrielcoelho.schiochet@gmail.com',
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
] as const

const gal = '/images/galeria/'

export const galeria: Foto[] = [
  { arquivo: `${gal}piscina-com-toboagua.jpg`, largura: 1139, altura: 1381, legenda: 'Piscina com boia amarela e toboágua', alt: 'Boia amarela na piscina, com toboágua azul ao fundo', posicao: '50% 58%', posicaoMovel: '50% 60%' },
  { arquivo: `${gal}entrada-da-varanda.jpg`, largura: 1100, altura: 1430, legenda: 'Entrada da varanda pelo jardim', alt: 'Caminho entre canteiros em direção à varanda amarela', posicao: '50% 53%', posicaoMovel: '50% 55%' },
  { arquivo: `${gal}mesas-da-area-coberta.jpg`, largura: 1093, altura: 1439, legenda: 'Mesas da área coberta', alt: 'Mesas e cadeiras de plástico sob o telhado de madeira', posicao: '50% 70%', posicaoMovel: '50% 70%' },
  { arquivo: `${gal}campo-de-futebol.jpg`, largura: 1182, altura: 1330, legenda: 'Campo de futebol', alt: 'Bola no gramado, com traves e um jogador ao fundo', posicao: '50% 65%', posicaoMovel: '50% 62%' },
  { arquivo: `${gal}espaco-de-areia.jpg`, largura: 1095, altura: 1436, legenda: 'Rede no espaço de areia', alt: 'Rede armada sobre a areia, junto à cerca e às árvores', posicao: '50% 63%', posicaoMovel: '50% 64%' },
  { arquivo: `${gal}criancas-no-parquinho.jpg`, largura: 1097, altura: 1434, legenda: 'Crianças no parquinho', alt: 'Crianças perto do escorregador azul, ao lado do canteiro', posicao: '50% 47%', posicaoMovel: '50% 50%' },
  { arquivo: `${gal}piscina-e-cerca-viva.jpg`, largura: 1091, altura: 1442, legenda: 'Piscina vista por trás da cerca viva', alt: 'Piscina azul entre a cerca viva e as árvores', posicao: '50% 70%', posicaoMovel: '50% 68%' },
  { arquivo: `${gal}area-coberta-e-bancada.jpg`, largura: 1460, altura: 1078, legenda: 'Área coberta e bancada', alt: 'Bancada da varanda com revestimento xadrez sob o telhado', posicao: '62% 50%', posicaoMovel: '64% 50%' },
  { arquivo: `${gal}sombra-dos-coqueiros.jpg`, largura: 1723, altura: 913, legenda: 'Sombra dos coqueiros no gramado', alt: 'Coqueiros no gramado ensolarado com uma bicicleta ao lado', posicao: '62% 50%', posicaoMovel: '62% 50%' },
  { arquivo: `${gal}parquinho-ao-lado-da-casa.jpg`, largura: 1667, altura: 944, legenda: 'Parquinho ao lado da casa', alt: 'Balanços e escorregador em frente à varanda amarela', posicao: '57% 50%', posicaoMovel: '57% 50%' },
  { arquivo: `${gal}cachorro-no-gramado.jpg`, largura: 720, altura: 852, legenda: 'Cachorro no gramado', alt: 'Cachorro dourado deitado na grama olhando para a direita', posicao: '50% 86%', posicaoMovel: '50% 88%' },
  { arquivo: `${gal}balancos-no-jardim.jpg`, largura: 1103, altura: 1426, legenda: 'Balanços no jardim', alt: 'Balanços azuis sobre a areia perto da área coberta' },
  { arquivo: `${gal}alameda-de-coqueiros.jpg`, largura: 1096, altura: 1435, legenda: 'Alameda de coqueiros', alt: 'Foto inclinada da fileira de coqueiros no gramado' },
  { arquivo: `${gal}gramado-entre-coqueiros.jpg`, largura: 1440, altura: 1800, legenda: 'Gramado entre coqueiros', alt: 'Gramado visto de lado com coqueiros e sombra junto à cerca' },
]

export const avaliacoes = {
  nota: '5,0 de 5',
  quantidade: '20 avaliações no Google',
  relatos: [
    { autor: 'Paulino Coelho', texto: 'lugar excepcional! muito legal para passar o dia com a família e amigos!' },
    { autor: 'Gabriel Figueiredo Costa', texto: 'Ambiente muito bom, espaçoso, arejado, recomendo bastante para passar o dia com os amigos e familiares!!' },
    { autor: 'Marina de Oliveira Costa', texto: 'Muito lindo o local! Preços ótimos! Amei! Voltarei sem dúvidas!!' },
    { autor: 'Lucas Sobral', texto: 'ótimo lugar para reunir a família e amigos,local espaçoso e calmo,recomendo!' },
  ],
}

const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const periodo = (inicio: number, fim: number) => `${dias[inicio]} a ${dias[fim]}`
const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const preco = (valor: number) => real.format(valor).replaceAll('\u00a0', ' ')

export const condicoes = {
  fuso: 'America/Belem',
  eventos: {
    capacidade: 100,
    diarias: [{ inicio: 1, fim: 4, valor: 799 }, { inicio: 5, fim: 0, valor: 1099 }],
    horarios: ['das 8h às 18h30', 'das 10h às 20h30'],
    descontoReligioso: 20,
  },
  dayPet: { inicio: 1, fim: 3, valor: 100, clube: 'Clube de Goldens de Belém', desconto: 20 },
}

const { eventos, dayPet } = condicoes
const [primeiraDiaria, segundaDiaria] = eventos.diarias
export const fraseAgendamento = 'agendamento prévio pelo WhatsApp'
export const textoClube = `Faz parte do ${dayPet.clube}? Mostre um print que comprove sua participação no grupo e ganhe ${dayPet.desconto}% de desconto no Day Pet.`

export const duvidas = [
  {
    pergunta: 'Quantas pessoas posso levar?',
    respostas: [`A referência é de até ${eventos.capacidade} pessoas por evento. Se a lista passar disso, fala com a gente antes de reservar pra combinarmos o que é possível. Temos mesas e cadeiras de plástico, banheiro e estacionamento gratuito dentro do sítio.`],
  },
  {
    pergunta: 'Quanto custa a diária e quais são os horários?',
    respostas: [`De ${periodo(primeiraDiaria.inicio, primeiraDiaria.fim)}, a diária para eventos é de ${preco(primeiraDiaria.valor)}. De ${periodo(segundaDiaria.inicio, segundaDiaria.fim)}, é de ${preco(segundaDiaria.valor)}. Você pode escolher ${eventos.horarios.join(' ou ')}, conforme a disponibilidade da data. Se precisar de mais tempo, combine com a gente antes.`],
  },
  {
    pergunta: 'Tem desconto para encontros religiosos?',
    respostas: [`Sim. O desconto é de ${eventos.descontoReligioso}% para eventos religiosos, com exceção de casamentos. Conte pra gente qual é o encontro e a data que vocês têm em mente.`],
  },
  {
    pergunta: 'Como funciona o Day Pet?',
    respostas: [
      `De ${periodo(dayPet.inicio, dayPet.fim)}, você e seu cachorro podem passar o dia no sítio por ${preco(dayPet.valor)}, com ${fraseAgendamento}. Tem área verde, piscina, campo e parquinho. Seu cão precisa estar vacinado e sob seus cuidados. A limpeza também fica por conta do tutor.`,
      textoClube,
    ],
  },
]
