const seletorDeFoco = 'a[href], button, input, select, textarea, [tabindex]'

export function prepararDialogo(dialogo: HTMLDialogElement) {
  let origem: HTMLElement | null = null
  const viewport = window.visualViewport

  function ajustarViewport() {
    if (!viewport) return
    dialogo.style.setProperty('--viewport-height', `${viewport.height}px`)
    dialogo.style.setProperty('--viewport-top', `${viewport.offsetTop}px`)
  }

  for (const fechar of dialogo.querySelectorAll<HTMLButtonElement>('[data-close]')) {
    fechar.addEventListener('click', () => dialogo.close())
  }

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
    viewport?.removeEventListener('resize', ajustarViewport)
    viewport?.removeEventListener('scroll', ajustarViewport)
    document.documentElement.classList.remove('dialog-is-open')
    document.documentElement.style.removeProperty('--scrollbar-offset')
    origem?.focus({ preventScroll: true })
    origem = null
  })

  return (gatilho: HTMLElement, foco: HTMLElement) => {
    origem = gatilho
    document.documentElement.style.setProperty('--scrollbar-offset', `${window.innerWidth - document.documentElement.clientWidth}px`)
    document.documentElement.classList.add('dialog-is-open')
    ajustarViewport()
    viewport?.addEventListener('resize', ajustarViewport)
    viewport?.addEventListener('scroll', ajustarViewport)
    dialogo.showModal()
    dialogo.scrollTop = 0
    foco.focus({ preventScroll: true })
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
