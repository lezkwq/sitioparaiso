import { arrasteHorizontal } from './arraste'
import { galeria, outrosCantos } from './conteudo'
import { ativarLinkComoBotao, prepararDialogo } from './dialogo'

export function iniciarGaleria(movimentoReduzido: MediaQueryList) {
  const faixa = document.querySelector<HTMLElement>('.gallery-rail')!
  const anterior = document.querySelector<HTMLButtonElement>('.gallery-previous')!
  const proxima = document.querySelector<HTMLButtonElement>('.gallery-next')!
  const contador = document.querySelector<HTMLElement>('.gallery-count')!
  const largura = () => faixa.firstElementChild!.getBoundingClientRect().width
  const fim = () => faixa.scrollWidth - faixa.clientWidth
  const indiceAtual = () => Math.round(faixa.scrollLeft / largura())
  let animacao = 0
  let destino: number | undefined
  let inicioArraste = 0
  let atualizacao = 0

  function atualizar() {
    const posicao = faixa.scrollLeft
    const botoes = [[anterior, posicao <= 1], [proxima, posicao >= fim() - 1]] as const
    for (const [botao, ocultar] of botoes) {
      if (ocultar && document.activeElement === botao) faixa.focus({ preventScroll: true })
      botao.hidden = ocultar
    }
    const indice = Math.min(galeria.length - 1, Math.max(0, indiceAtual()))
    const texto = `${String(indice + 1).padStart(2, '0')} / ${String(galeria.length).padStart(2, '0')}`
    if (contador.textContent !== texto) contador.textContent = texto
  }

  function agendarAtualizacao() {
    if (atualizacao) return
    atualizacao = requestAnimationFrame(() => {
      atualizacao = 0
      atualizar()
    })
  }

  function cancelar() {
    if (!animacao) return
    cancelAnimationFrame(animacao)
    animacao = 0
    destino = undefined
    faixa.classList.remove('is-moving')
  }

  function irPara(indice: number) {
    cancelar()
    const origem = faixa.scrollLeft
    const alvo = Math.max(0, Math.min(indice * largura(), fim()))
    if (movimentoReduzido.matches || Math.abs(alvo - origem) < 1) {
      faixa.classList.remove('is-moving')
      faixa.scrollLeft = alvo
      atualizar()
      return
    }
    destino = Math.round(alvo / largura())
    faixa.classList.add('is-moving')
    const inicio = performance.now()
    function quadro(agora: number) {
      const progresso = Math.min((agora - inicio) / 450, 1)
      const suavizado = 1 - (1 - progresso) ** 3
      faixa.scrollLeft = origem + (alvo - origem) * suavizado
      if (progresso === 1 || movimentoReduzido.matches) {
        faixa.scrollLeft = alvo
        animacao = 0
        destino = undefined
        faixa.classList.remove('is-moving')
        atualizar()
      } else {
        animacao = requestAnimationFrame(quadro)
      }
    }
    animacao = requestAnimationFrame(quadro)
  }

  const avancar = (passo: number) => irPara((destino ?? indiceAtual()) + passo)
  anterior.addEventListener('click', () => avancar(-1))
  proxima.addEventListener('click', () => avancar(1))
  faixa.addEventListener('keydown', evento => {
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return
    if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') {
      evento.preventDefault()
      avancar(evento.key === 'ArrowLeft' ? -1 : 1)
    } else if (evento.key === 'Home' || evento.key === 'End') {
      evento.preventDefault()
      irPara(evento.key === 'Home' ? 0 : galeria.length - 1)
    }
  })
  faixa.addEventListener('scroll', agendarAtualizacao, { passive: true })
  faixa.addEventListener('wheel', cancelar, { passive: true })
  faixa.addEventListener('pointerdown', cancelar, { passive: true })
  if ('ResizeObserver' in window) new ResizeObserver(agendarAtualizacao).observe(faixa)
  window.addEventListener('resize', () => { cancelar(); agendarAtualizacao() })

  arrasteHorizontal(faixa, {
    somenteMouse: true,
    inicio: () => {
      inicioArraste = faixa.scrollLeft
      faixa.classList.add('is-moving')
    },
    mover: distancia => { faixa.scrollLeft = inicioArraste - distancia },
    fim: (distancia, cancelado) => {
      const atual = indiceAtual()
      const inicio = Math.round(inicioArraste / largura())
      const passo = !cancelado && Math.abs(distancia) > 40 && inicio === atual ? -Math.sign(distancia) : 0
      irPara(atual + passo)
    },
  })
  atualizar()
}

export function iniciarAmpliacao() {
  const dialogo = document.querySelector<HTMLDialogElement>('#ampliacao')!
  const imagem = document.querySelector<HTMLImageElement>('#foto-ampliada')!
  const legenda = document.querySelector<HTMLElement>('#legenda-ampliacao')!
  const fechar = dialogo.querySelector<HTMLButtonElement>('[data-close]')!
  const controles = [...dialogo.querySelectorAll<HTMLButtonElement>('[data-lightbox-step]')]
  const abrir = prepararDialogo(dialogo)
  let grupo = galeria
  let indice = 0

  function mostrar() {
    const foto = grupo[indice]
    imagem.width = foto.largura
    imagem.height = foto.altura
    imagem.alt = foto.alt
    imagem.src = foto.arquivo
    legenda.textContent = foto.legenda
    controles[0].setAttribute('aria-disabled', String(indice === 0))
    controles[1].setAttribute('aria-disabled', String(indice === grupo.length - 1))
  }

  for (const foto of document.querySelectorAll<HTMLAnchorElement>('.photo-link')) {
    foto.setAttribute('aria-haspopup', 'dialog')
    ativarLinkComoBotao(foto, () => {
      grupo = foto.dataset.group === 'cantos' ? outrosCantos : galeria
      indice = Number(foto.dataset.photo)
      mostrar()
      abrir(foto, fechar)
    })
  }
  for (const botao of controles) botao.addEventListener('click', () => {
    if (botao.getAttribute('aria-disabled') === 'true') return
    indice += Number(botao.dataset.lightboxStep)
    mostrar()
  })
}
