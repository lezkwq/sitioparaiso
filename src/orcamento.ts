import { categorias, condicoes, periodo, saudacaoWhatsApp, whatsapp } from './conteudo'
import { ativarLinkComoBotao, prepararDialogo } from './dialogo'

const calendario = new Intl.DateTimeFormat('en', {
  timeZone: condicoes.fuso, year: 'numeric', month: '2-digit', day: '2-digit',
})

function hoje() {
  const partes = Object.fromEntries(calendario.formatToParts().map(({ type, value }) => [type, value]))
  return `${partes.year}-${partes.month}-${partes.day}`
}

function telefoneValido(telefone: string) {
  if (!/^\+?[\d().\s-]+$/.test(telefone)) return false
  const digitos = telefone.replace(/\D/g, '')
  const nacional = /^[1-9]\d{9,10}$/
  if (telefone.startsWith('+55')) return nacional.test(digitos.slice(2))
  if (telefone.startsWith('+')) return /^[1-9]\d{7,14}$/.test(digitos)
  return nacional.test(digitos) || (digitos.startsWith('55') && nacional.test(digitos.slice(2)))
}

function quantidadeValida(valor: string) {
  return /^\d+$/.test(valor) && Number.isSafeInteger(Number(valor)) && Number(valor) > 0
}

export function iniciarOrcamento() {
  const dialogo = document.querySelector<HTMLDialogElement>('#orcamento')!
  const formulario = document.querySelector<HTMLFormElement>('#formulario-orcamento')!
  const titulo = document.querySelector('#titulo-orcamento')!
  const nome = formulario.querySelector<HTMLInputElement>('#nome')!
  const telefone = formulario.querySelector<HTMLInputElement>('#telefone')!
  const categoria = formulario.querySelector<HTMLSelectElement>('#categoria')!
  const outro = formulario.querySelector<HTMLInputElement>('#outro')!
  const data = formulario.querySelector<HTMLInputElement>('#data')!
  const semData = formulario.querySelector<HTMLInputElement>('#sem-data')!
  const pessoas = formulario.querySelector<HTMLInputElement>('#pessoas')!
  const caes = formulario.querySelector<HTMLInputElement>('#caes')!
  const tutores = formulario.querySelector<HTMLInputElement>('#tutores')!
  const aviso = formulario.querySelector<HTMLParagraphElement>('#aviso-grupo')!
  const grupos = {
    outro: formulario.querySelector<HTMLElement>('[data-outro]')!,
    evento: formulario.querySelector<HTMLElement>('[data-evento]')!,
    dayPet: formulario.querySelector<HTMLElement>('[data-day-pet]')!,
  }
  const abrir = prepararDialogo(dialogo, true)
  const petEscolhido = () => categoria.value === 'day-pet'
  const campos = [nome, telefone, categoria, outro, data, pessoas, caes, tutores]
  type Campo = typeof campos[number]

  function erro(campo: Campo, mensagem: string) {
    const linha = document.getElementById(`erro-${campo.id}`)!
    linha.textContent = mensagem
    linha.hidden = !mensagem
    if (mensagem) campo.setAttribute('aria-invalid', 'true')
    else campo.removeAttribute('aria-invalid')
    return mensagem.length > 0
  }

  function erroDaData() {
    if (semData.checked) return ''
    if (!data.value) return 'Escolha uma data ou marque “Ainda não defini a data”.'
    if (data.validity.rangeUnderflow) return 'Escolha uma data a partir de hoje.'
    if (petEscolhido()) {
      const dia = new Date(`${data.value}T12:00:00Z`).getUTCDay()
      const { inicio, fim } = condicoes.dayPet
      if (!Number.isFinite(dia) || dia < inicio || dia > fim) return `O Day Pet acontece de ${periodo(inicio, fim)}. Escolha outra data ou marque “Ainda não defini a data”.`
    }
    return ''
  }

  function mensagemDeErro(campo: Campo) {
    if (campo.disabled) return ''
    const valor = campo.value.trim()
    if (campo === nome && !valor) return 'Informe seu nome.'
    if (campo === telefone && !telefoneValido(valor)) return 'Informe um WhatsApp com DDD ou código do país, como +55.'
    if (campo === categoria && !valor) return 'Escolha o tipo de encontro.'
    if (campo === outro && !valor) return 'Conte qual encontro você está planejando.'
    if (campo === data) return erroDaData()
    if (campo === pessoas && !quantidadeValida(valor)) return 'Informe um número inteiro de pessoas, a partir de 1.'
    if (campo === caes && !quantidadeValida(valor)) return 'Informe um número inteiro de cães, a partir de 1.'
    if (campo === tutores && !quantidadeValida(valor)) return 'Informe um número inteiro de tutores, a partir de 1.'
    return ''
  }

  function alternarGrupo(grupo: HTMLElement, mostrar: boolean) {
    grupo.hidden = !mostrar
    for (const input of grupo.querySelectorAll<HTMLInputElement>('input')) {
      input.disabled = !mostrar
      if (!mostrar) erro(input, '')
    }
  }

  function atualizarAviso() {
    const capacidade = condicoes.eventos.capacidade
    aviso.hidden = petEscolhido() || !quantidadeValida(pessoas.value.trim()) || Number(pessoas.value) <= capacidade
    aviso.textContent = aviso.hidden ? '' : `Para grupos acima de ${capacidade} pessoas, a gente combina o tamanho antes de reservar.`
  }

  function atualizarCampos() {
    data.min = hoje()
    const pet = petEscolhido()
    titulo.textContent = pet ? 'Agendar o Day Pet' : 'Solicitar orçamento'
    alternarGrupo(grupos.outro, categoria.value === 'outro')
    alternarGrupo(grupos.evento, !pet)
    alternarGrupo(grupos.dayPet, pet)
    data.disabled = semData.checked
    if (semData.checked || data.value) erro(data, erroDaData())
    atualizarAviso()
  }

  for (const gatilho of document.querySelectorAll<HTMLAnchorElement>('[data-quote]')) {
    gatilho.setAttribute('aria-haspopup', 'dialog')
    ativarLinkComoBotao(gatilho, () => {
      if (dialogo.open) return
      if (gatilho.dataset.quote) {
        categoria.value = gatilho.dataset.quote
        erro(categoria, '')
      }
      atualizarCampos()
      abrir(gatilho, nome)
    })
  }

  categoria.addEventListener('change', atualizarCampos)
  semData.addEventListener('change', atualizarCampos)
  data.addEventListener('input', atualizarCampos)
  pessoas.addEventListener('input', atualizarAviso)
  for (const campo of campos) {
    campo.addEventListener('input', () => {
      if (campo.hasAttribute('aria-invalid')) erro(campo, mensagemDeErro(campo))
    })
  }

  formulario.addEventListener('submit', evento => {
    evento.preventDefault()
    if (dialogo.dataset.morph === 'saida') return
    data.min = hoje()
    let primeiroErro: Campo | undefined
    for (const campo of campos) {
      if (erro(campo, mensagemDeErro(campo))) primeiroErro ??= campo
    }
    if (primeiroErro) {
      primeiroErro.focus()
      return
    }

    const dataFormatada = semData.checked ? 'Ainda não defini' : data.value.split('-').reverse().join('/')
    const saudacao = `${saudacaoWhatsApp} Aqui é ${nome.value.trim()}.`
    const meuWhatsApp = `Meu WhatsApp: ${telefone.value.trim()}`
    const encontro = categoria.value === 'outro' ? outro.value.trim() : categorias.find(item => item.id === categoria.value)!.nome
    const mensagem = petEscolhido() ? [
      saudacao, 'Queria agendar o Day Pet.', `Data: ${dataFormatada}`, `Cães: ${Number(caes.value)}`,
      `Tutores: ${Number(tutores.value)}`, meuWhatsApp, 'Vocês podem confirmar o horário e a disponibilidade?',
    ] : [
      saudacao, `Queria consultar uma data para ${encontro}.`, `Data: ${dataFormatada}`, `Pessoas: ${Number(pessoas.value)}`,
      meuWhatsApp, 'Vocês têm disponibilidade? Como faço pra reservar?',
    ]
    window.open(whatsapp(mensagem.join('\n')), '_blank', 'noopener,noreferrer')
  })
}
