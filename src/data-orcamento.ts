import { condicoes } from './conteudo'

const relogio = new Intl.DateTimeFormat('en', {
  timeZone: condicoes.fuso, year: 'numeric', month: '2-digit', day: '2-digit',
})

export function amanhaEmBelem() {
  const partes = Object.fromEntries(relogio.formatToParts().map(({ type, value }) => [type, Number(value)]))
  const data = new Date(0)
  data.setUTCFullYear(partes.year, partes.month - 1, partes.day + 1)
  return data.toISOString().slice(0, 10)
}

export function lerData(data: string) {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data)
  if (!partes) return null
  const [, dia, mes, ano] = partes
  const calendario = new Date(0)
  calendario.setUTCFullYear(Number(ano), Number(mes) - 1, Number(dia))
  if (ano === '0000' || calendario.getUTCFullYear() !== Number(ano) ||
    calendario.getUTCMonth() !== Number(mes) - 1 || calendario.getUTCDate() !== Number(dia)) return null

  return { iso: `${ano}-${mes}-${dia}`, diaDaSemana: calendario.getUTCDay() }
}

const digitosDe = (valor: string) => valor.replace(/\D/g, '')

function formatar(digitos: string) {
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4, 8)].filter(Boolean).join('/')
}

export function prepararCampoData(campo: HTMLInputElement, calendario: HTMLInputElement, aoEditar: () => void) {
  function atualizar() {
    const cursor = campo.selectionStart ?? campo.value.length
    const antesDoCursor = digitosDe(campo.value.slice(0, cursor)).length
    const formatada = formatar(digitosDe(campo.value))
    if (campo.value !== formatada) {
      campo.value = formatada
      let posicao = 0
      let digitos = 0
      while (posicao < formatada.length && digitos < antesDoCursor) {
        if (formatada[posicao] !== '/') digitos++
        posicao++
      }
      campo.setSelectionRange(posicao, posicao)
    }
    calendario.value = lerData(campo.value)?.iso ?? ''
    aoEditar()
  }

  campo.addEventListener('beforeinput', evento => {
    if (!(evento instanceof InputEvent) || evento.isComposing || !evento.cancelable) return
    const inicio = campo.selectionStart ?? 0
    const fim = campo.selectionEnd ?? inicio
    const apagarAntesDaBarra = evento.inputType === 'deleteContentBackward' && campo.value[inicio - 1] === '/'
    const apagarDepoisDaBarra = evento.inputType === 'deleteContentForward' && campo.value[inicio] === '/'
    if (inicio === fim && (apagarAntesDaBarra || apagarDepoisDaBarra)) {
      evento.preventDefault()
      campo.setRangeText('', apagarAntesDaBarra ? inicio - 2 : inicio, apagarAntesDaBarra ? inicio : inicio + 2, 'start')
      atualizar()
    } else if (evento.inputType === 'insertText' && evento.data) {
      const ocupados = digitosDe(campo.value.slice(0, inicio) + campo.value.slice(fim)).length
      if (!/^[\d/]+$/.test(evento.data) || ocupados + digitosDe(evento.data).length > 8) evento.preventDefault()
    }
  })

  campo.addEventListener('input', atualizar)

  campo.addEventListener('paste', evento => {
    if (!evento.clipboardData) return
    evento.preventDefault()
    const colado = evento.clipboardData.getData('text/plain').trim()
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(colado)
    if (!iso && !/^[\d/]+$/.test(colado)) return
    const digitos = iso ? `${iso[3]}${iso[2]}${iso[1]}` : digitosDe(colado)
    if (!digitos) return
    if (digitos.length === 8) {
      campo.setRangeText(digitos, 0, campo.value.length, 'end')
    } else {
      const inicio = campo.selectionStart ?? 0
      const fim = campo.selectionEnd ?? inicio
      const ocupados = digitosDe(campo.value.slice(0, inicio) + campo.value.slice(fim)).length
      if (ocupados + digitos.length > 8) return
      campo.setRangeText(digitos, inicio, fim, 'end')
    }
    atualizar()
  })

  function abrirCalendario(evento: Event) {
    calendario.min = amanhaEmBelem()
    if (!calendario.showPicker) return
    try {
      calendario.showPicker()
      evento.preventDefault()
    } catch {
      // Mantém a abertura nativa quando showPicker não está disponível neste contexto.
    }
  }
  calendario.addEventListener('click', abrirCalendario)
  calendario.addEventListener('keydown', evento => {
    if (evento.key === 'Enter' || evento.key === ' ') abrirCalendario(evento)
  })
  calendario.addEventListener('change', () => {
    const [ano, mes, dia] = calendario.value.split('-')
    campo.value = ano ? `${dia}/${mes}/${ano}` : ''
    aoEditar()
  })
}
