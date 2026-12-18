import { categorias, condicoes, periodo, saudacaoWhatsApp, whatsapp } from './conteudo'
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
  const campos = [nome, categoria, outro, data, pessoas, caes, tutores]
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
    if (petEscolhido()) {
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
    calendario.min = amanhaEmBelem()
    const pet = petEscolhido()
    titulo.textContent = pet ? 'Agendar o Day Pet' : 'Solicitar orçamento'
    alternarGrupo(grupos.outro, categoria.value === 'outro')
    alternarGrupo(grupos.evento, !pet)
    alternarGrupo(grupos.dayPet, pet)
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
    const encontro = categoria.value === 'outro' ? outro.value.trim() : categorias.find(item => item.id === categoria.value)!.nome
    const blocos = petEscolhido() ? [
      [saudacao, 'Queria agendar o Day Pet.'],
      [linhaData, `Cães: ${Number(caes.value)}`, `Tutores: ${Number(tutores.value)}`],
      ['Vocês podem confirmar o horário e a disponibilidade?'],
    ] : [
      [saudacao, `Queria consultar uma data para ${encontro}.`],
      [linhaData, `Pessoas: ${Number(pessoas.value)}`],
      ['Vocês têm disponibilidade? Como faço pra reservar?'],
    ]
    const mensagem = blocos.map(linhas => linhas.join('\n')).join('\n\n')
    window.open(whatsapp(mensagem), '_blank', 'noopener,noreferrer')
  })
}
