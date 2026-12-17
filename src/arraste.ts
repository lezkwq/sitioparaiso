type Gesto = {
  somenteMouse?: boolean
  inicio?: () => void
  mover?: (distancia: number) => void
  fim: (distancia: number, cancelado: boolean) => void
}

export function arrasteHorizontal(elemento: HTMLElement, gesto: Gesto) {
  let ponteiro: { id: number; x: number; y: number; ativo: boolean } | undefined
  let cancelarClique = false

  elemento.addEventListener('pointerdown', evento => {
    if (ponteiro || !evento.isPrimary || evento.button !== 0 || (gesto.somenteMouse && evento.pointerType !== 'mouse')) return
    ponteiro = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, ativo: false }
  })

  window.addEventListener('pointermove', evento => {
    if (!ponteiro || evento.pointerId !== ponteiro.id) return
    const dx = evento.clientX - ponteiro.x
    const dy = evento.clientY - ponteiro.y
    if (!ponteiro.ativo) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) {
        ponteiro = undefined
        return
      }
      if (Math.abs(dx) < 9 || Math.abs(dx) <= Math.abs(dy)) return
      ponteiro.ativo = true
      elemento.setPointerCapture(evento.pointerId)
      elemento.classList.add('is-dragging')
      gesto.inicio?.()
    }
    gesto.mover?.(dx)
  })

  function terminar(evento: PointerEvent) {
    if (!ponteiro || evento.pointerId !== ponteiro.id) return
    const { ativo, x } = ponteiro
    ponteiro = undefined
    if (!ativo) return
    elemento.classList.remove('is-dragging')
    cancelarClique = true
    window.setTimeout(() => { cancelarClique = false }, 0)
    gesto.fim(evento.clientX - x, evento.type === 'pointercancel')
  }

  window.addEventListener('pointerup', terminar)
  window.addEventListener('pointercancel', terminar)
  elemento.addEventListener('dragstart', evento => evento.preventDefault())
  elemento.addEventListener('click', evento => {
    if (!cancelarClique || !evento.detail) return
    evento.preventDefault()
    evento.stopImmediatePropagation()
  }, true)
}
