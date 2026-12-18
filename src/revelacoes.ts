const desaceleracao = 'cubic-bezier(.333333, 1, .666667, 1)'

function animarPalavras(elemento: HTMLElement, terminou: () => void) {
  const texto = elemento.firstChild
  if (!(texto instanceof Text) || elemento.childNodes.length !== 1) return

  // As posições vêm do texto original, que continua no fluxo e na leitura assistiva.
  const intervalo = document.createRange()
  const camada = document.createElement('span')
  camada.className = 'whisper-layer'
  camada.setAttribute('aria-hidden', 'true')
  camada.style.color = getComputedStyle(elemento).color
  const palavras = [...texto.data.matchAll(/\S+/gu)].map(trecho => {
    intervalo.setStart(texto, trecho.index)
    intervalo.setEnd(texto, trecho.index + trecho[0].length)
    const posicao = intervalo.getBoundingClientRect()
    const palavra = document.createElement('span')
    palavra.textContent = trecho[0]
    camada.append(palavra)
    return { posicao, palavra }
  })
  if (!palavras.length) return

  const animacoes: Animation[] = []
  let finalizado = false
  const limpar = () => {
    if (finalizado) return
    finalizado = true
    for (const animacao of animacoes) animacao.cancel()
    camada.remove()
    elemento.classList.remove('whisper-active')
    terminou()
  }

  try {
    elemento.classList.add('whisper-active')
    elemento.append(camada)
    // Mede a linha de base na mesma fonte antes de posicionar as palavras.
    intervalo.selectNodeContents(palavras[0].palavra)
    const referencia = intervalo.getBoundingClientRect()
    const titulo = elemento.matches('h2')
    const duracao = titulo ? 500 : 440
    const atraso = titulo ? 0 : 120
    const intervaloEntrePalavras = titulo ? 100 : Math.min(30, (1500 - duracao - atraso) / Math.max(1, palavras.length - 1))
    for (const [i, { posicao, palavra }] of palavras.entries()) {
      palavra.style.left = `${posicao.left - referencia.left}px`
      palavra.style.top = `${posicao.top - referencia.top}px`
      animacoes.push(palavra.animate([
        { opacity: 0, transform: `translateX(${titulo ? -20 : -12}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ], { duration: duracao, delay: atraso + i * intervaloEntrePalavras, easing: desaceleracao, fill: 'both' }))
    }
  } catch {
    limpar()
  }
  void Promise.allSettled(animacoes.map(animacao => animacao.finished)).then(limpar)
  return camada.isConnected ? limpar : undefined
}

export function iniciarEntradaDasPalavras(movimentoReduzido: MediaQueryList) {
  if (movimentoReduzido.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return
  const pendentes = new Set(document.querySelectorAll<HTMLElement>('[data-whisper]'))
  const ativos = new Map<HTMLElement, () => void>()
  let observador: IntersectionObserver

  function observar() {
    const recuo = Math.round(window.innerHeight * .1)
    observador?.disconnect()
    observador = new IntersectionObserver(entradas => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting && entrada.boundingClientRect.bottom > 0) continue
        const alvo = entrada.target as HTMLElement
        observador.unobserve(alvo)
        delete alvo.dataset.whisperPending
        if (!pendentes.delete(alvo) || !entrada.isIntersecting || movimentoReduzido.matches) continue
        const cancelar = animarPalavras(alvo, () => ativos.delete(alvo))
        if (cancelar) ativos.set(alvo, cancelar)
      }
    }, { rootMargin: `0px 0px -${recuo}px 0px` })
    for (const alvo of pendentes) observador.observe(alvo)
  }

  observar()
  for (const alvo of pendentes) alvo.dataset.whisperPending = ''
  const terminarAtivos = () => { for (const cancelar of ativos.values()) cancelar() }
  window.addEventListener('resize', () => {
    terminarAtivos()
    if (pendentes.size) observar()
  })
  document.fonts?.addEventListener('loadingdone', terminarAtivos)
  movimentoReduzido.addEventListener('change', () => {
    if (!movimentoReduzido.matches) return
    observador.disconnect()
    terminarAtivos()
    for (const alvo of pendentes) delete alvo.dataset.whisperPending
    pendentes.clear()
  })
}

export function iniciarEntradaDasFotos(movimentoReduzido: MediaQueryList) {
  if (movimentoReduzido.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return
  const faixa = document.querySelector<HTMLElement>('.gallery-rail')!
  const pendentes = new Set(faixa.querySelectorAll<HTMLAnchorElement>('.photo-link'))
  const visiveis = new Set<HTMLAnchorElement>()
  const ativos = new Set<Animation>()
  const antesDaEntrada = new AbortController()
  let observador: IntersectionObserver
  let primeiraEntrada = true
  let repouso = 0

  const emDeslocamento = () => faixa.matches('.is-dragging, .is-moving')

  function cancelarAnimacoes() {
    for (const animacao of ativos) animacao.cancel()
    ativos.clear()
  }

  function apresentar() {
    if (!visiveis.size || repouso || emDeslocamento() || movimentoReduzido.matches) return
    const slides = [...visiveis].sort((a, b) => Number(a.dataset.photo) - Number(b.dataset.photo))
    visiveis.clear()
    faixa.classList.remove('gallery-entry-pending')
    slides.forEach((slide, i) => {
      pendentes.delete(slide)
      observador.unobserve(slide)
      const foto = slide.querySelector('img')!
      const animacao = foto.animate([
        { opacity: 0, transform: 'scale(.8)', filter: 'blur(10px)' },
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
      ], { duration: 580, delay: i * 90, easing: desaceleracao, fill: 'backwards' })
      ativos.add(animacao)
      void animacao.finished.then(() => ativos.delete(animacao), () => ativos.delete(animacao))
    })
    if (primeiraEntrada) {
      primeiraEntrada = false
      antesDaEntrada.abort()
      observar(0)
    }
  }

  function observar(recuo: number) {
    observador?.disconnect()
    visiveis.clear()
    observador = new IntersectionObserver(entradas => {
      if (movimentoReduzido.matches) return
      for (const entrada of entradas) {
        const slide = entrada.target as HTMLAnchorElement
        if (pendentes.has(slide) && entrada.intersectionRatio >= .01) visiveis.add(slide)
        else visiveis.delete(slide)
      }
      apresentar()
    }, { rootMargin: `0px 0px -${recuo}px 0px`, threshold: .01 })
    for (const slide of pendentes) observador.observe(slide)
  }

  function aoAssentar() {
    repouso = 0
    if (emDeslocamento()) repouso = window.setTimeout(aoAssentar, 110)
    else apresentar()
  }

  const recuoInicial = () => Math.min(250, Math.round(window.innerHeight * .28))
  observar(recuoInicial())
  faixa.classList.add('gallery-entry-pending')
  for (const evento of ['pointerdown', 'wheel', 'keydown']) {
    faixa.parentElement?.addEventListener(evento, () => observar(0), { passive: true, once: true, signal: antesDaEntrada.signal })
  }
  faixa.addEventListener('scroll', () => {
    if (!pendentes.size && !ativos.size) return
    faixa.classList.remove('gallery-entry-pending')
    cancelarAnimacoes()
    window.clearTimeout(repouso)
    repouso = window.setTimeout(aoAssentar, 110)
  }, { passive: true })
  window.addEventListener('resize', () => {
    if (primeiraEntrada && !movimentoReduzido.matches) observar(recuoInicial())
  })
  movimentoReduzido.addEventListener('change', () => {
    if (!movimentoReduzido.matches) return
    observador.disconnect()
    antesDaEntrada.abort()
    primeiraEntrada = false
    faixa.classList.remove('gallery-entry-pending')
    window.clearTimeout(repouso)
    repouso = 0
    cancelarAnimacoes()
    visiveis.clear()
    pendentes.clear()
  })
}
