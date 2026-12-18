import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

declare global {
  interface Window { conversasDeTeste: string[] }
}

const nome = 'João & Bárbara'

test.beforeEach(async ({ page }) => {
  await page.context().route('https://**/*', route => route.abort())
  await page.clock.setFixedTime(new Date('2026-12-16T01:00:00Z'))
  await page.addInitScript(() => {
    window.conversasDeTeste = []
    window.open = url => {
      window.conversasDeTeste.push(String(url))
      return null
    }
  })
  await page.goto('/')
})

async function preencherNome(page: Page) {
  await page.getByLabel('Seu nome').fill(nome)
}

async function continuar(page: Page) {
  await page.getByRole('button', { name: 'Continuar no WhatsApp' }).click()
}

async function capturadas(page: Page) {
  return page.evaluate(() => window.conversasDeTeste)
}

async function ultimaMensagem(page: Page) {
  const url = new URL((await capturadas(page)).at(-1)!)
  expect(url.origin).toBe('https://wa.me')
  expect(url.pathname).toBe('/5591984029921')
  expect([...url.searchParams.keys()]).toEqual(['text'])
  const mensagem = url.searchParams.get('text')!
  expect(url.search).toBe(`?text=${encodeURIComponent(mensagem)}`)
  expect(mensagem.split('\n\n')).toHaveLength(3)
  expect(mensagem).not.toContain('Meu WhatsApp')
  expect(page.url()).not.toContain('?')
  return mensagem
}

for (const categoria of ['Aniversários', 'Festas infantis', 'Família e amigos', 'Confraternizações', 'Encontros religiosos']) {
  test(`consulta por ${categoria}`, async ({ page }) => {
    await page.getByRole('button', { name: categoria, exact: true }).click()
    await preencherNome(page)
    await expect(page.locator('#categoria option:checked')).toHaveText(categoria)
    await expect(page.getByLabel('Abrir calendário', { exact: true })).toHaveAttribute('min', '2026-12-16')
    await page.getByLabel('Data', { exact: true }).fill('16/12/2026')
    await page.getByLabel('Número aproximado de pessoas').fill('18')
    await continuar(page)
    expect(await ultimaMensagem(page)).toBe([
      `Oi Gabriel! Aqui é ${nome}.`, `Queria consultar uma data para ${categoria}.`,
      '', 'Data: 16/12/2026', 'Pessoas: 18', '',
      'Vocês têm disponibilidade? Como faço pra reservar?',
    ].join('\n'))
  })
}

test('Day Pet valida os dias e permite enviar uma consulta com data indefinida', async ({ page }) => {
  await page.getByRole('button', { name: 'Day Pet', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Agendar o Day Pet' })).toBeVisible()
  await expect(page.getByText(/Clube de Goldens de Belém/).filter({ visible: true })).toBeVisible()
  await expect(page.locator('#pessoas')).toBeDisabled()
  await page.getByLabel('Seu nome').fill('Leandro')
  await page.getByLabel('Quantidade de cães').fill('2')
  await page.getByLabel('Quantidade de tutores').fill('2')
  await page.getByLabel('Data', { exact: true }).fill('17/12/2026')
  await continuar(page)
  await expect(page.getByText(/O Day Pet acontece de segunda a quarta/)).toBeVisible()
  expect(await capturadas(page)).toEqual([])
  await page.getByLabel('Data', { exact: true }).fill('07/12/2027')
  await continuar(page)
  const mensagem = [
    'Oi Gabriel! Aqui é Leandro.', 'Queria agendar o Day Pet.',
    '', 'Data: 07/12/2027', 'Cães: 2', 'Tutores: 2', '',
    'Vocês podem confirmar o horário e a disponibilidade?',
  ].join('\n')
  expect(await ultimaMensagem(page)).toBe(mensagem)
  await page.getByLabel('Ainda não defini a data').check()
  await expect(page.getByLabel('Data', { exact: true })).toBeDisabled()
  await expect(page.getByLabel('Data', { exact: true })).not.toHaveAttribute('required', '')
  await expect(page.getByLabel('Abrir calendário', { exact: true })).toBeDisabled()
  await continuar(page)
  expect(await ultimaMensagem(page)).toBe(mensagem.replace('07/12/2027', 'Ainda não defini'))
})

test('Outro, grupo acima de 100 e edição do formulário', async ({ page }) => {
  const final = page.getByRole('button', { name: 'Quero passar o dia no Paraíso' })
  await final.click()
  const categoria = page.getByLabel('Tipo de encontro')
  await categoria.selectOption('outro')
  await preencherNome(page)
  await page.getByLabel('Ainda não defini a data').check()
  await page.getByLabel('Número aproximado de pessoas').fill('125')
  await expect(page.getByText(/grupos acima de 100 pessoas/)).toBeVisible()
  await continuar(page)
  await expect(page.getByText('Conte qual encontro você está planejando.')).toBeVisible()
  expect(await capturadas(page)).toEqual([])
  await page.getByLabel('Qual encontro você está planejando?').fill('Círculo de música & dança')
  await continuar(page)
  expect(await ultimaMensagem(page)).toBe([
    `Oi Gabriel! Aqui é ${nome}.`, 'Queria consultar uma data para Círculo de música & dança.',
    '', 'Data: Ainda não defini', 'Pessoas: 125', '',
    'Vocês têm disponibilidade? Como faço pra reservar?',
  ].join('\n'))
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(final).toBeFocused()
  await page.getByRole('button', { name: 'Festas infantis', exact: true }).click()
  await expect(categoria).toHaveValue('festas-infantis')
  await expect(page.getByLabel('Seu nome')).toHaveValue(nome)
  await expect(page.locator('#outro')).toBeDisabled()
  await expect(page.getByLabel('Número aproximado de pessoas')).toHaveValue('125')
})

test('validação junto aos campos, data passada, teclado e contenção de foco', async ({ page }) => {
  await page.getByRole('button', { name: 'Solicitar orçamento', exact: true }).press('Space')
  const dialogo = page.getByRole('dialog')
  const continuarBotao = dialogo.getByRole('button', { name: 'Continuar no WhatsApp' })
  const fechar = dialogo.getByRole('button', { name: 'Fechar' })
  await fechar.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(continuarBotao).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(fechar).toBeFocused()
  await expect(dialogo.locator('input[type="tel"]')).toHaveCount(0)
  await page.getByLabel('Data', { exact: true }).fill('14/12/2026')
  await page.getByLabel('Número aproximado de pessoas').fill('1,5')
  await continuar(page)
  await expect(page.getByLabel('Seu nome')).toBeFocused()
  await expect(dialogo.locator('[aria-invalid="true"]')).toHaveCount(4)
  await expect(page.getByText('Escolha uma data a partir de amanhã.')).toBeVisible()
  expect(await capturadas(page)).toEqual([])
  const categoria = page.getByLabel('Tipo de encontro')
  await categoria.press('ArrowDown')
  await expect(categoria).toHaveValue('aniversarios')
  await page.getByLabel('Número aproximado de pessoas').fill('-1')
  await expect(page.getByText(/número inteiro de pessoas/)).toBeVisible()
  await page.getByLabel('Seu nome').fill('Leandro')
  await page.getByLabel('Número aproximado de pessoas').fill('50')
  await page.getByLabel('Ainda não defini a data').check()
  await continuar(page)
  expect(await ultimaMensagem(page)).toBe('Oi Gabriel! Aqui é Leandro.\nQueria consultar uma data para Aniversários.\n\nData: Ainda não defini\nPessoas: 50\n\nVocês têm disponibilidade? Como faço pra reservar?')
  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
})

test('máscara aceita zeros à esquerda e preserva o cursor ao digitar e editar', async ({ page }) => {
  await page.getByRole('button', { name: 'Solicitar orçamento', exact: true }).click()
  const data = page.getByRole('textbox', { name: 'Data', exact: true })
  for (const [dia, restante, formatada] of [
    ['07', '122027', '07/12/2027'],
    ['01', '052028', '01/05/2028'],
    ['09', '092029', '09/09/2029'],
  ]) {
    await data.selectText()
    await data.pressSequentially(dia)
    await expect(data).toHaveValue(dia)
    await data.pressSequentially(restante)
    await expect(data).toHaveValue(formatada)
    await data.press('9')
    await expect(data).toHaveValue(formatada)
  }
  await data.fill('07/12/2027')
  await data.evaluate(el => (el as HTMLInputElement).setSelectionRange(4, 5))
  await data.press('1')
  await expect(data).toHaveValue('07/11/2027')
  expect(await data.evaluate(el => (el as HTMLInputElement).selectionStart)).toBe(5)
  await data.evaluate(el => (el as HTMLInputElement).setSelectionRange(3, 3))
  await data.press('Backspace')
  await expect(data).toHaveValue('01/12/027')
  expect(await data.evaluate(el => (el as HTMLInputElement).selectionStart)).toBe(1)
  await data.press('7')
  await expect(data).toHaveValue('07/11/2027')
  await data.evaluate(el => (el as HTMLInputElement).setSelectionRange(2, 2))
  await data.press('Delete')
  await expect(data).toHaveValue('07/12/027')
  await data.press('1')
  await expect(data).toHaveValue('07/11/2027')
})

test('cola datas e valida formato, calendário e anos bissextos', async ({ page }) => {
  await page.getByRole('button', { name: 'Festas infantis', exact: true }).click()
  await preencherNome(page)
  await page.getByLabel('Número aproximado de pessoas').fill('20')
  const data = page.getByRole('textbox', { name: 'Data', exact: true })
  const mensagem = page.locator('#erro-data')
  const colar = (valor: string) => data.evaluate((el, texto) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', texto)
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, valor)
  await colar(' 01/05/2028 ')
  await expect(data).toHaveValue('01/05/2028')
  await colar('2029-09-09')
  await expect(data).toHaveValue('09/09/2029')

  const mensagemInvalida = 'Informe uma data válida no formato DD/MM/AAAA.'
  for (const invalida of ['31/04/2028', '29/02/2027', '09/13/2029', '00/05/2028', '29/02/2100']) {
    await data.fill(invalida)
    await expect(mensagem).toHaveText(mensagemInvalida)
  }
  await continuar(page)
  expect(await capturadas(page)).toEqual([])
  await data.fill('29/02/202')
  await expect(mensagem).toBeHidden()
  await data.press('Tab')
  await expect(mensagem).toHaveText(mensagemInvalida)
  await data.press('End')
  await data.press('8')
  await expect(data).toHaveValue('29/02/2028')
  await expect(mensagem).toBeHidden()
  await continuar(page)
  expect(await ultimaMensagem(page)).toContain('\n\nData: 29/02/2028\nPessoas: 20\n\n')
})

test('calendário e campo de texto compartilham a data e o limite de Belém', async ({ page }) => {
  const gatilho = page.getByRole('button', { name: 'Aniversários', exact: true })
  await gatilho.click()
  await preencherNome(page)
  await page.getByLabel('Número aproximado de pessoas').fill('18')
  const data = page.getByRole('textbox', { name: 'Data', exact: true })
  const calendario = page.getByLabel('Abrir calendário', { exact: true })
  const mensagem = page.locator('#erro-data')
  await expect(calendario).toHaveAttribute('min', '2026-12-16')
  for (const passada of ['14/12/2026', '15/12/2026']) {
    await data.fill(passada)
    await continuar(page)
    await expect(mensagem).toHaveText('Escolha uma data a partir de amanhã.')
  }
  expect(await capturadas(page)).toEqual([])
  await calendario.fill('2026-12-16')
  await expect(data).toHaveValue('16/12/2026')
  await continuar(page)
  expect(await ultimaMensagem(page)).toContain('\n\nData: 16/12/2026\n')

  await page.clock.setFixedTime(new Date('2026-12-16T03:00:01Z'))
  await continuar(page)
  await expect(calendario).toHaveAttribute('min', '2026-12-17')
  await expect(mensagem).toHaveText('Escolha uma data a partir de amanhã.')
  expect(await capturadas(page)).toHaveLength(1)

  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(gatilho).toBeFocused()
  await page.clock.setFixedTime(new Date('2027-01-01T02:59:00Z'))
  await gatilho.click()
  await expect(calendario).toHaveAttribute('min', '2027-01-01')
  await data.fill('04/01/2027')
  await expect(calendario).toHaveValue('2027-01-04')
  await continuar(page)
  expect(await ultimaMensagem(page)).toContain('\n\nData: 04/01/2027\n')
})

test('fechar permanece acessível com o painel rolado em uma tela baixa', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 465 })
  await page.getByRole('button', { name: 'Solicitar orçamento', exact: true }).click()
  await page.getByLabel('Tipo de encontro').selectOption('day-pet')
  const dialogo = page.getByRole('dialog')
  const altura = await dialogo.evaluate(el => ({ disponivel: el.clientHeight, conteudo: el.scrollHeight }))
  expect(altura.conteudo).toBeGreaterThan(altura.disponivel)
  await page.getByRole('button', { name: 'Continuar no WhatsApp' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('button', { name: 'Fechar' })).toBeInViewport({ ratio: 1 })
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
})

test('orçamento expande e recolhe pelo centro com as dimensões estáveis', async ({ page }) => {
  const fases = await page.evaluate(async () => {
    const gatilho = document.querySelector<HTMLAnchorElement>('.hero [data-quote]')!
    const painel = document.querySelector<HTMLDialogElement>('#orcamento')!
    const fechar = painel.querySelector<HTMLButtonElement>('[data-close]')!
    const amostra = () => {
      const { x, y, width, height } = painel.getBoundingClientRect()
      const clip = getComputedStyle(painel).clipPath
      return {
        recorte: Number(clip.match(/inset\(([\d.]+)%/)?.[1] || 0),
        fundo: Number(getComputedStyle(painel, '::backdrop').opacity),
        fechar: Number(getComputedStyle(fechar).opacity),
        caixa: [x, y, width, height], aberto: painel.open,
      }
    }
    const capturar = async () => {
      const estados = [amostra()]
      const inicio = performance.now()
      while (performance.now() - inicio < 430) {
        await new Promise(requestAnimationFrame)
        if (painel.open) estados.push(amostra())
      }
      return estados
    }

    const rolagem = window.scrollY
    gatilho.click()
    const entrada = await capturar()
    await Promise.allSettled(painel.getAnimations({ subtree: true }).map(animacao => animacao.finished))
    fechar.click()
    const saida = await capturar()
    return { entrada, saida, rolagem, rolagemFinal: window.scrollY }
  })
  const primeiro = fases.entrada[0]
  expect(primeiro.recorte).toBeGreaterThan(35)
  expect(primeiro.fundo).toBeLessThan(.15)
  expect(primeiro.fechar).toBe(0)
  expect(fases.entrada.some(estado => estado.recorte > 1 && estado.recorte < 35)).toBe(true)
  expect(fases.entrada.at(-1)?.recorte).toBeLessThan(1)
  expect(fases.saida[0].aberto).toBe(true)
  expect(fases.saida.some(estado => estado.recorte > 1 && estado.recorte < 42)).toBe(true)
  expect(fases.entrada.every(estado => estado.caixa.every((medida, i) => medida === primeiro.caixa[i]))).toBe(true)
  expect(fases.rolagem).toBe(fases.rolagemFinal)
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Solicitar orçamento', exact: true })).toBeFocused()
})

test('fechamento durante a entrada e reabertura com redução de movimento', async ({ page }) => {
  const gatilho = page.getByRole('button', { name: 'Solicitar orçamento', exact: true })
  const painel = page.locator('#orcamento')
  await gatilho.click()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(painel).toBeHidden()
  await expect(gatilho).toBeFocused()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gatilho.click()
  await expect(painel).toBeVisible()
  await expect(painel).toHaveCSS('clip-path', 'none')
  await page.keyboard.press('Escape')
  await expect(painel).toBeHidden()
})
