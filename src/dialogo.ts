const seletorDeFoco = 'a[href], button, input, select, textarea, [tabindex]'

export function prepararDialogo(dialogo: HTMLDialogElement, animar = false) {
  let origem: HTMLElement | null = null
  let transicao = 0
  const viewport = window.visualViewport
  const movimento = animar && typeof dialogo.getAnimations === 'function'
    ? matchMedia('(prefers-reduced-motion: reduce)') : null

  function ajustarViewport() {
    if (!viewport) return
    dialogo.style.setProperty('--viewport-height', `${viewport.height}px`)
    dialogo.style.setProperty('--viewport-top', `${viewport.offsetTop}px`)
  }

  function aposMovimento(acao: () => void) {
    const atual = ++transicao
    const animacoes = dialogo.getAnimations({ subtree: true })
    if (!animacoes.length) {
      acao()
      return
    }
    void Promise.allSettled(animacoes.map(animacao => animacao.finished)).then(() => {
      if (atual === transicao && dialogo.open) acao()
    })
  }

  function fechar() {
    if (!dialogo.open || dialogo.dataset.morph === 'saida') return
    if (!movimento || movimento.matches) {
      dialogo.close()
      return
    }
    if (!dialogo.dataset.morph) {
      dialogo.dataset.morph = 'aberto'
      dialogo.getBoundingClientRect()
    }
    dialogo.dataset.morph = 'saida'
    aposMovimento(() => dialogo.close())
  }

  for (const botao of dialogo.querySelectorAll<HTMLButtonElement>('[data-close]')) {
    botao.addEventListener('click', fechar)
  }
  if (movimento) dialogo.addEventListener('cancel', evento => {
    evento.preventDefault()
    fechar()
  })

  dialogo.addEventListener('keydown', evento => {
    if (evento.key !== 'Tab') return
    const focaveis = [...dialogo.querySelectorAll<HTMLElement>(seletorDeFoco)].filter(
      campo => campo.tabIndex >= 0 && !campo.matches(':disabled') && campo.getClientRects().length,
    )
    const primeiro = focaveis[0]
    const ultimo = focaveis.at(-1)
    if (evento.shiftKey && document.activeElement === primeiro && ultimo) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && document.activeElement === ultimo && primeiro) {
      evento.preventDefault()
      primeiro.focus()
    }
  })

  dialogo.addEventListener('close', () => {
    transicao++
    delete dialogo.dataset.morph
    viewport?.removeEventListener('resize', ajustarViewport)
    viewport?.removeEventListener('scroll', ajustarViewport)
    document.documentElement.classList.remove('dialog-is-open')
    document.documentElement.style.removeProperty('--scrollbar-offset')
    origem?.focus({ preventScroll: true })
    origem = null
  })

  return (gatilho: HTMLElement, foco: HTMLElement) => {
    if (origem || dialogo.open) return
    origem = gatilho
    document.documentElement.style.setProperty('--scrollbar-offset', `${window.innerWidth - document.documentElement.clientWidth}px`)
    document.documentElement.classList.add('dialog-is-open')
    ajustarViewport()
    viewport?.addEventListener('resize', ajustarViewport)
    viewport?.addEventListener('scroll', ajustarViewport)
    const comMovimento = movimento && !movimento.matches
    if (comMovimento) dialogo.dataset.morph = 'inicio'
    dialogo.showModal()
    dialogo.scrollTop = 0
    foco.focus({ preventScroll: true })
    if (comMovimento) {
      dialogo.getBoundingClientRect()
      dialogo.dataset.morph = 'aberto'
      aposMovimento(() => { delete dialogo.dataset.morph })
    }
  }
}

export function ativarLinkComoBotao(link: HTMLAnchorElement, acao: () => void) {
  link.setAttribute('role', 'button')
  link.addEventListener('click', evento => {
    if (evento.defaultPrevented || evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return
    evento.preventDefault()
    acao()
  })
  link.addEventListener('keydown', evento => {
    if (evento.key !== ' ') return
    evento.preventDefault()
    if (!evento.repeat) acao()
  })
}
