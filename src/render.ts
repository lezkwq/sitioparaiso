import {
  avaliacoes, categorias, condicoes, contatos, duvidas, editoriais, fraseAgendamento,
  galeria, hero, mensagemDayPet, mensagemDireta, menu, site, textoClube, whatsapp,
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
    const resposta = respostas.map(texto => `<p>${escapar(texto).replace(fraseAgendamento, () => `<a href="${escapar(whatsapp(mensagemDayPet))}" ${externo}>${fraseAgendamento}</a>`)}</p>`).join('')
    return `
      <div class="faq-item">
        <h3><button type="button" aria-expanded="true" aria-controls="resposta-${indice}" disabled>${escapar(pergunta)}<span class="faq-sign" aria-hidden="true"></span></button></h3>
        <div class="faq-answer" id="resposta-${indice}"><div class="faq-answer-inner"><div>${resposta}</div></div></div>
      </div>`
  }).join('')
}

export function renderizar(html: string, origem: string, indexavel: boolean) {
  const ano = new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: condicoes.fuso }).format()
  const valores: Record<string, string> = {
    TITULO: escapar(site.titulo),
    DESCRICAO: escapar(site.descricao),
    NOME: escapar(site.nome),
    URL: escapar(`${origem}/`),
    OG: escapar(`${origem}${site.compartilhamento}`),
    ROBOTS: indexavel ? 'index, follow' : 'noindex, nofollow',
    FAVICONS: site.favicons.map(({ tamanho, arquivo }) =>
      `<link rel="${tamanho === 180 ? 'apple-touch-icon' : 'icon'}" type="image/png" sizes="${tamanho}x${tamanho}" href="${escapar(arquivo)}">`,
    ).join('\n    '),
    MARCA: escapar(site.marca),
    SIMBOLO: escapar(site.favicons.find(favicon => favicon.tamanho === 180)!.arquivo),
    MENU: menu.map(([id, nome]) => `<li><a href="#${id}">${escapar(nome)}</a></li>`).join(''),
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
    TELEFONE_LINK: `tel:+${contatos.numero}`,
    TELEFONE: escapar(contatos.telefoneVisivel),
    EMAIL: escapar(contatos.email),
    INSTAGRAM: escapar(contatos.instagram),
    FACEBOOK: escapar(contatos.facebook),
    ANO: ano,
    CATEGORIAS: categorias.map(({ id, nome }) => `<option value="${id}">${escapar(nome)}</option>`).join(''),
    TEXTO_CLUBE: escapar(textoClube),
  }

  return html.replace(/\{\{([A-Z_]+)\}\}/g, (_, chave: string) => {
    if (!(chave in valores)) throw new Error(`Marca de conteúdo desconhecida: ${chave}`)
    return valores[chave]
  })
}
