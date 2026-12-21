import { condicoes, periodo, saudacaoWhatsApp, whatsapp } from './conteudo'
import { amanhaEmBelem, lerData, prepararCampoData } from './data-orcamento'
import { ativarLinkComoBotao, prepararDialogo } from './dialogo'

function quantidadeValida(valor: string) {
  return /^\d+$/.test(valor) && Number.isSafeInteger(Number(valor)) && Number(valor) > 0
}

export function iniciarOrcamento() {
  const dialogo = document.querySelector<HTMLDialogElement>('#orcamento')!
  const formulario = document.querySelector<HTMLFormElement>('#formulario-orcamento')!
  const titulo = document.querySelector('#titulo-orcamento')!
  const nome = formulario.querySelector<HTMLInputElement>('#nome')!
  const categoria = formulario.querySelector<HTMLSelectElement>('#categoria')!
  const outro = formulario.querySelector<HTMLInputElement>('#outro')!
  const data = formulario.querySelector<HTMLInputElement>('#data')!
  const calendario = formulario.querySelector<HTMLInputElement>('#calendario-data')!
  const semData = formulario.querySelector<HTMLInputElement>('#sem-data')!
  const periodoEvento = formulario.querySelector<HTMLSelectElement>('#periodo-evento')!
  const detalhePeriodo = formulario.querySelector<HTMLInputElement>('#detalhe-periodo')!
  const pessoas = formulario.querySelector<HTMLInputElement>('#pessoas')!
  const caes = formulario.querySelector<HTMLInputElement>('#caes')!
  const tutores = formulario.querySelector<HTMLInputElement>('#tutores')!
  const aviso = formulario.querySelector<HTMLParagraphElement>('#aviso-grupo')!
  const grupos = {
    categoria: formulario.querySelector<HTMLElement>('[data-categoria]')!,
    outro: formulario.querySelector<HTMLElement>('[data-outro]')!,
    periodo: formulario.querySelector<HTMLElement>('[data-periodo]')!,
    detalhePeriodo: formulario.querySelector<HTMLElement>('[data-detalhe-periodo]')!,
    evento: formulario.querySelector<HTMLElement>('[data-evento]')!,
    dayPet: formulario.querySelector<HTMLElement>('[data-day-pet]')!,
  }
  const abrir = prepararDialogo(dialogo, true)
  let dayPet = false
  const campos = [nome, categoria, outro, data, periodoEvento, detalhePeriodo, pessoas, caes, tutores]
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
    const selecionada = lerData(data.value)
    if (!selecionada) return 'Informe uma data válida no formato DD/MM/AAAA.'
    if (selecionada.iso < amanhaEmBelem()) return 'Escolha uma data a partir de amanhã.'
    if (dayPet) {
      const dia = selecionada.diaDaSemana
      const { inicio, fim } = condicoes.dayPet
      if (dia < inicio || dia > fim) return `O Day Pet acontece de ${periodo(inicio, fim)}. Escolha outra data ou marque “Ainda não defini a data”.`
    }
    return ''
  }

  function mensagemDeErro(campo: Campo) {
    if (campo.disabled) return ''
    const valor = campo.value.trim()
    if (campo === nome && !valor) return 'Informe seu nome.'
    if (campo === categoria && !valor) return 'Escolha o tipo de evento.'
    if (campo === outro && !valor) return 'Conte qual encontro você está planejando.'
    if (campo === data) return erroDaData()
    if (campo === periodoEvento && !valor) return 'Escolha o período do evento.'
    if (campo === detalhePeriodo && !valor) return 'Informe o período e o horário desejados.'
    if (campo === pessoas && !quantidadeValida(valor)) return 'Informe um número inteiro de pessoas, a partir de 1.'
    if (campo === caes && !quantidadeValida(valor)) return 'Informe um número inteiro de cães, a partir de 1.'
    if (campo === tutores && !quantidadeValida(valor)) return 'Informe um número inteiro de tutores, a partir de 1.'
    return ''
  }

  function alternarGrupo(grupo: HTMLElement, mostrar: boolean) {
    grupo.hidden = !mostrar
    for (const campo of grupo.querySelectorAll<Campo>('input, select')) {
      campo.disabled = !mostrar
      if (!mostrar) erro(campo, '')
    }
  }

  function atualizarAviso() {
    const capacidade = condicoes.eventos.capacidade
    aviso.hidden = dayPet || !quantidadeValida(pessoas.value.trim()) || Number(pessoas.value) <= capacidade
    aviso.textContent = aviso.hidden ? '' : `Para grupos acima de ${capacidade} pessoas, consulte o valor adicional e a disponibilidade do espaço.`
  }

  function atualizarCampos() {
    calendario.min = amanhaEmBelem()
    titulo.textContent = dayPet ? 'Agendar o Day Pet' : 'Solicitar orçamento'
    alternarGrupo(grupos.categoria, !dayPet)
    alternarGrupo(grupos.outro, !dayPet && categoria.value === 'outro')
    alternarGrupo(grupos.periodo, !dayPet)
    alternarGrupo(grupos.detalhePeriodo, !dayPet && periodoEvento.value === 'outro')
    alternarGrupo(grupos.evento, !dayPet)
    alternarGrupo(grupos.dayPet, dayPet)
    data.disabled = semData.checked
    calendario.disabled = semData.checked
    data.required = !semData.checked
    if (semData.checked || data.value.length === 10) erro(data, erroDaData())
    atualizarAviso()
  }

  for (const gatilho of document.querySelectorAll<HTMLAnchorElement>('[data-quote]')) {
    gatilho.setAttribute('aria-haspopup', 'dialog')
    ativarLinkComoBotao(gatilho, () => {
      if (dialogo.open) return
      const tipo = gatilho.dataset.quote
      dayPet = tipo === 'day-pet'
      if (tipo && !dayPet) {
        categoria.value = tipo
        erro(categoria, '')
      }
      atualizarCampos()
      abrir(gatilho, nome)
    })
  }

  categoria.addEventListener('change', atualizarCampos)
  periodoEvento.addEventListener('change', atualizarCampos)
  semData.addEventListener('change', atualizarCampos)
  prepararCampoData(data, calendario, () => erro(data, data.value.length === 10 ? erroDaData() : ''))
  data.addEventListener('blur', () => { if (data.value) erro(data, erroDaData()) })
  pessoas.addEventListener('input', atualizarAviso)
  for (const campo of campos) {
    if (campo === data) continue
    campo.addEventListener('input', () => {
      if (campo.hasAttribute('aria-invalid')) erro(campo, mensagemDeErro(campo))
    })
  }

  formulario.addEventListener('submit', evento => {
    evento.preventDefault()
    if (dialogo.dataset.morph === 'saida') return
    calendario.min = amanhaEmBelem()
    let primeiroErro: Campo | undefined
    for (const campo of campos) {
      if (erro(campo, mensagemDeErro(campo))) primeiroErro ??= campo
    }
    if (primeiroErro) {
      primeiroErro.focus()
      return
    }

    const linhaData = `Data: ${semData.checked ? 'Ainda não defini' : data.value}`
    const saudacao = `${saudacaoWhatsApp} Aqui é ${nome.value.trim()}.`
    const encontro = categoria.value === 'outro' ? outro.value.trim() : categoria.selectedOptions[0].text
    const periodoEscolhido = periodoEvento.selectedOptions[0].text
    const linhaPeriodo = `Período: ${periodoEscolhido}${detalhePeriodo.disabled ? '' : ` — ${detalhePeriodo.value.trim()}`}`
    const blocos = dayPet ? [
      [saudacao, 'Queria agendar o Day Pet.'],
      [linhaData, `Cães: ${Number(caes.value)}`, `Tutores: ${Number(tutores.value)}`],
      ['Vocês podem confirmar o horário e a disponibilidade?'],
    ] : [
      [saudacao, `Queria consultar uma data para ${encontro}.`],
      [linhaData, linhaPeriodo, `Pessoas: ${Number(pessoas.value)}`],
      ['Vocês têm disponibilidade? Como faço pra reservar?'],
    ]
    const mensagem = blocos.map(linhas => linhas.join('\n')).join('\n\n')
    window.open(whatsapp(mensagem), '_blank', 'noopener,noreferrer')
  })
}
