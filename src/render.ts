import {
  avaliacoes, categorias, condicoes, contatos, duvidas, editoriais, galeria, hero,
  mensagemDayPet, mensagemDireta, menu, periodosDeEvento, site, textoClube, tiposDeEvento, whatsapp,
} from './conteudo.ts'
import type { Foto } from './conteudo.ts'

export function escapar(valor: string) {
  return valor.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&#39;')
}

const externo = 'target="_blank" rel="noopener noreferrer"'

function fotoHtml(foto: Foto, alt = foto.alt) {
  const { arquivo, largura, altura, posicao = '50% 50%', posicaoMovel = posicao } = foto
  return `<img src="${escapar(arquivo)}" width="${largura}" height="${altura}" alt="${escapar(alt)}" loading="lazy" decoding="async" draggable="false" style="--foto-pos:${posicao};--foto-pos-movel:${posicaoMovel}">`
}

function itensGaleria() {
  return galeria.map((foto, indice) => `
    <a class="photo-link" href="${escapar(foto.arquivo)}" data-photo="${indice}" aria-label="Ampliar foto. ${escapar(foto.legenda)}">${fotoHtml(foto)}</a>`).join('')
}

function mosaico() {
  return categorias.map(categoria => {
    const foto = { ...categoria, arquivo: `/images/eventos/${categoria.id}.jpg`, legenda: categoria.nome }
    const link = whatsapp(categoria.id === 'day-pet' ? mensagemDayPet : undefined)
    const descricaoId = `descricao-${categoria.id}`
    return `
      <a class="event-link" href="${escapar(link)}" ${externo} data-quote="${categoria.id}" aria-label="${escapar(categoria.nome)}" aria-describedby="${descricaoId}">
        ${fotoHtml(foto)}
        <div class="event-caption">
          <span class="event-title">${escapar(categoria.nome)}</span>
          <p class="event-description" id="${descricaoId}">${escapar(categoria.descricao)}</p>
        </div>
      </a>`
  }).join('')
}

function respostasFaq() {
  return duvidas.map(({ pergunta, respostas }, indice) => {
    const resposta = respostas.map(bloco => typeof bloco === 'string'
      ? `<p>${escapar(bloco)}</p>`
      : `<ul>${bloco.map(item => `<li>${escapar(item)}</li>`).join('')}</ul>`,
    ).join('')
    return `
      <div class="faq-item">
        <h3><button type="button" aria-expanded="true" aria-controls="resposta-${indice}" disabled>${escapar(pergunta)}<span class="faq-sign" aria-hidden="true"></span></button></h3>
        <div class="faq-answer" id="resposta-${indice}"><div class="faq-answer-inner"><div>${resposta}</div></div></div>
      </div>`
  }).join('')
}

function opcoes(itens: readonly { id: string; nome: string }[]) {
  return itens.map(({ id, nome }) => `<option value="${escapar(id)}">${escapar(nome)}</option>`).join('')
}

function linksDoMenu(prefixo = '') {
  return menu.map(([id, nome]) => `<li><a href="${prefixo}#${id}">${escapar(nome)}</a></li>`).join('')
}

function rodape(prefixo: string) {
  const ano = new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: condicoes.fuso }).format()
  const endereco = escapar(contatos.endereco)
  const mapa = escapar(contatos.mapa)
  const numeroDoWhatsApp = `+${contatos.numero.replace(/^(\d{2})(\d{2})(\d{5})(\d{4})$/, '$1 $2 $3-$4')}`
  const perfilDoInstagram = new URL(contatos.instagram).pathname.split('/')[1]
  return `<footer class="footer">
      <div class="footer-inner container">
        <a class="footer-brand" href="${prefixo}#inicio" aria-label="Sítio Paraíso, início"><img src="${escapar(site.marca)}" width="278" height="333" alt="" loading="lazy" decoding="async"></a>
        <nav aria-label="Menu do rodapé"><ul>${linksDoMenu(prefixo)}</ul></nav>
        <address>
          <a class="footer-desktop" href="${mapa}" ${externo}>${endereco}</a>
          <span class="footer-mobile">${endereco.replace(/ (?=\d{5}-\d{3}$)/, '<br> ')}</span>
          <a class="footer-mobile" href="${mapa}" ${externo}>Ver no mapa</a>
          <a class="footer-desktop" href="tel:+${contatos.numero}">${escapar(contatos.telefoneVisivel)}</a>
          <a class="footer-email" href="mailto:${escapar(contatos.email)}">${escapar(contatos.email)}</a>
          <a class="footer-mobile footer-whatsapp" href="${escapar(whatsapp(mensagemDireta))}" ${externo}><span>WhatsApp</span><span>${numeroDoWhatsApp}</span></a>
          <span class="footer-social"><a href="${escapar(contatos.instagram)}" ${externo}>Instagram<span class="footer-mobile"> @${escapar(perfilDoInstagram)}</span></a><a href="${escapar(contatos.facebook)}" ${externo}>Facebook</a></span>
        </address>
        <small><span>© <span data-year>${ano}</span> Sítio Paraíso</span> <a class="footer-privacy" href="${site.privacidade.caminho}">Política de Privacidade</a></small>
      </div>
    </footer>`
}

export function renderizar(html: string, origem: string, indexavel: boolean, privacidade: boolean) {
  const pagina = privacidade ? site.privacidade : site
  const valores: Record<string, string> = {
    TITULO: escapar(pagina.titulo),
    DESCRICAO: escapar(pagina.descricao),
    NOME: escapar(site.nome),
    URL: escapar(origem + (privacidade ? site.privacidade.caminho : '/')),
    OG: escapar(`${origem}${site.compartilhamento}`),
    ROBOTS: indexavel ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    FAVICONS: site.favicons.map(({ tamanho, arquivo }) =>
      `<link rel="${tamanho === 180 ? 'apple-touch-icon' : 'icon'}" type="image/png" sizes="${tamanho}x${tamanho}" href="${escapar(arquivo)}">`,
    ).join('\n    '),
    MARCA: escapar(site.marca),
    JSONLD: privacidade ? '' : `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'EventVenue',
      '@id': origem + '/#negocio',
      name: site.nome,
      url: origem + '/',
      image: origem + site.compartilhamento,
      logo: origem + site.marca,
      telephone: '+' + contatos.numero,
      email: contatos.email,
      address: { '@type': 'PostalAddress', streetAddress: 'Rua Nova, 15, Santa Clara', addressLocality: 'Marituba', addressRegion: 'PA', postalCode: '67215-005', addressCountry: 'BR' },
      geo: { '@type': 'GeoCoordinates', latitude: -1.3862959, longitude: -48.3274526 },
      hasMap: contatos.mapa,
      sameAs: [contatos.instagram, contatos.facebook],
    })}</script>`, 
    SIMBOLO: escapar(site.favicons.find(favicon => favicon.tamanho === 180)!.arquivo),
    MENU: linksDoMenu(),
    RODAPE: rodape(privacidade ? '/' : ''),
    PRIVACIDADE: site.privacidade.caminho,
    HERO_DESKTOP: escapar(hero.desktop.arquivo),
    HERO_CELULAR: escapar(hero.celular.arquivo),
    HERO_DESKTOP_DIMENSOES: `width="${hero.desktop.largura}" height="${hero.desktop.altura}"`,
    HERO_CELULAR_DIMENSOES: `width="${hero.celular.largura}" height="${hero.celular.altura}"`,
    FOTO_APRESENTACAO: fotoHtml(editoriais.apresentacao),
    FOTO_ENCERRAMENTO: fotoHtml(editoriais.encerramento),
    MOSAICO: mosaico(),
    FOTOS: itensGaleria(),
    TOTAL_FOTOS: String(galeria.length).padStart(2, '0'),
    NOTA: escapar(avaliacoes.nota),
    TOTAL_AVALIACOES: escapar(avaliacoes.quantidade),
    PESQUISA_SATISFACAO: escapar(avaliacoes.pesquisa),
    ESCREVER_AVALIACAO: escapar(avaliacoes.escreverNoGoogle),
    RELATOS: avaliacoes.relatos.map(({ autor, texto }, indice) => `
      <figure class="review" ${indice ? 'hidden' : ''}>
        <blockquote><p>${escapar(texto)}</p></blockquote>
        <figcaption>${escapar(autor)}</figcaption>
      </figure>`).join(''),
    CONTROLES_RELATOS: avaliacoes.relatos.map(({ autor }, indice) => `
      <button type="button" aria-pressed="${indice === 0}">${escapar(autor.split(' ')[0])}</button>`).join(''),
    ENDERECO: escapar(contatos.endereco),
    MAPA: escapar(contatos.mapa),
    MAPA_EMBED: escapar(contatos.mapaEmbed),
    FAQ: respostasFaq(),
    WHATSAPP: escapar(whatsapp()),
    WHATSAPP_DIRETO: escapar(whatsapp(mensagemDireta)),
    TELEFONE: escapar(contatos.telefoneVisivel),
    EMAIL: escapar(contatos.email),
    TIPOS_DE_EVENTO: opcoes(tiposDeEvento),
    PERIODOS_DE_EVENTO: opcoes(periodosDeEvento),
    TEXTO_CLUBE: escapar(textoClube),
  }

  return html.replace(/\{\{([A-Z_]+)\}\}/g, (_, chave: string) => {
    if (!(chave in valores)) throw new Error(`Marca de conteúdo desconhecida: ${chave}`)
    return valores[chave]
  })
}
