import { arrasteHorizontal } from './arraste'
import { condicoes } from './conteudo'
import { iniciarAmpliacao, iniciarGaleria } from './galeria'
import { iniciarOrcamento } from './orcamento'
import { iniciarEntradaDasFotos, iniciarEntradaDasPalavras } from './revelacoes'

function iniciarMenu() {
  const menu = document.querySelector<HTMLElement>('.main-menu')!
  const botao = menu.querySelector<HTMLButtonElement>('button')!
  const pequeno = matchMedia('(max-width: 660px)')
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a')]
  menu.setAttribute('data-ready', '')
  botao.hidden = false

  function alternar(aberto: boolean, devolverFoco = false) {
    menu.toggleAttribute('data-open', aberto)
    document.documentElement.classList.toggle('menu-is-open', aberto)
    botao.setAttribute('aria-expanded', String(aberto))
    botao.textContent = aberto ? 'Fechar' : 'Menu'
    if (devolverFoco) botao.focus()
  }

  botao.addEventListener('click', () => {
    const aberto = !menu.hasAttribute('data-open')
    alternar(aberto)
    if (aberto) links[0].focus()
  })
  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && menu.hasAttribute('data-open')) alternar(false, true)
  })
  document.addEventListener('click', evento => {
    if (menu.hasAttribute('data-open') && evento.target instanceof Node && !menu.contains(evento.target)) alternar(false)
  })
  for (const link of links) link.addEventListener('click', () => {
    if (!menu.hasAttribute('data-open')) return
    alternar(false)
    const destino = document.getElementById(link.hash.slice(1))
    destino?.setAttribute('tabindex', '-1')
    destino?.focus({ preventScroll: true })
  })
  pequeno.addEventListener('change', () => alternar(false))
}

function iniciarAvaliacoes() {
  const palco = document.querySelector<HTMLElement>('.review-stage')!
  const relatos = [...palco.querySelectorAll<HTMLElement>('.review')]
  const controles = document.querySelector<HTMLElement>('.review-controls')!
  const botoes = [...controles.querySelectorAll('button')]
  let ativo = 0

  function mostrar(indice: number) {
    ativo = Math.max(0, Math.min(indice, relatos.length - 1))
    relatos.forEach((relato, i) => { relato.hidden = i !== ativo })
    botoes.forEach((botao, i) => botao.setAttribute('aria-pressed', String(i === ativo)))
  }

  botoes.forEach((botao, indice) => botao.addEventListener('click', () => mostrar(indice)))
  arrasteHorizontal(palco, {
    fim: (distancia, cancelado) => {
      if (!cancelado && Math.abs(distancia) > 40) mostrar(ativo - Math.sign(distancia))
    },
  })
  controles.hidden = false
  palco.setAttribute('data-ready', '')
}

function iniciarDuvidas() {
  const lista = document.querySelector<HTMLElement>('.faq-list')!
  const botoes = [...lista.querySelectorAll('button')]

  function abrir(botao: HTMLButtonElement, expandido: boolean) {
    botao.setAttribute('aria-expanded', String(expandido))
    document.getElementById(botao.getAttribute('aria-controls')!)!.inert = !expandido
  }

  for (const botao of botoes) {
    abrir(botao, false)
    botao.disabled = false
    botao.addEventListener('click', () => {
      const abrirAtual = botao.getAttribute('aria-expanded') === 'false'
      for (const item of botoes) abrir(item, item === botao && abrirAtual)
    })
  }
  requestAnimationFrame(() => lista.setAttribute('data-ready', ''))
}

function iniciarRevelacoes() {
  if (!('IntersectionObserver' in window)) return
  const observador = new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      if (entrada.intersectionRatio < .15) continue
      entrada.target.classList.add('is-revealed')
      observador.unobserve(entrada.target)
    }
  }, { threshold: .15 })
  for (const bloco of document.querySelectorAll('[data-reveal="photo"], .final-section [data-reveal]')) observador.observe(bloco)
}

function iniciarContato() {
  const atalho = document.querySelector<HTMLElement>('.floating-contact')!
  const hero = document.querySelector<HTMLElement>('.hero')!
  const vizinhos = [...document.querySelectorAll('.gallery-window, .location-map, .final-section, .footer')]
  let quadro = 0

  function atualizar() {
    const altura = window.innerHeight
    const sobreposicao = vizinhos.some(elemento => {
      const { top, bottom } = elemento.getBoundingClientRect()
      return top < altura && bottom > altura - 85
    })
    atalho.hidden = hero.getBoundingClientRect().bottom > 0 || sobreposicao
    quadro = 0
  }

  function agendar() {
    if (!quadro) quadro = requestAnimationFrame(atualizar)
  }

  window.addEventListener('scroll', agendar, { passive: true })
  window.addEventListener('resize', agendar)
  atualizar()
}

function iniciarToqueNosEventos() {
  const celular = matchMedia('(max-width: 660px)')
  let dedo: Touch | undefined
  let fotoAtiva: Element | null = null

  function atualizarFoto() {
    const foto = dedo ? document.elementFromPoint(dedo.clientX, dedo.clientY)?.closest('.event-link') ?? null : null
    if (foto === fotoAtiva) return
    fotoAtiva?.classList.remove('is-touch-active')
    foto?.classList.add('is-touch-active')
    fotoAtiva = foto
  }

  function acompanhar(evento: TouchEvent) {
    dedo = celular.matches && evento.touches.length === 1 ? evento.touches[0] : undefined
    atualizarFoto()
  }

  function encerrar() {
    dedo = undefined
    atualizarFoto()
  }

  const passivo = { passive: true }
  document.addEventListener('touchstart', acompanhar, passivo)
  document.addEventListener('touchmove', acompanhar, passivo)
  document.addEventListener('touchend', encerrar, passivo)
  document.addEventListener('touchcancel', encerrar, passivo)
  window.addEventListener('scroll', () => { if (dedo) atualizarFoto() }, passivo)
  window.addEventListener('blur', encerrar)
  celular.addEventListener('change', encerrar)
}

const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)')
iniciarMenu()
iniciarOrcamento()
iniciarToqueNosEventos()
iniciarGaleria(movimentoReduzido)
iniciarAmpliacao()
iniciarAvaliacoes()
iniciarDuvidas()
iniciarContato()
iniciarRevelacoes()
iniciarEntradaDasPalavras(movimentoReduzido)
iniciarEntradaDasFotos(movimentoReduzido)
document.querySelector('[data-year]')!.textContent = new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: condicoes.fuso }).format()
