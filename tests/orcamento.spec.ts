import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

declare global {
  interface Window { conversasDeTeste: string[] }
}

const nome = 'João & Bárbara'
const telefone = '+55 (91) 91234-5678'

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

async function preencherContato(page: Page, numero = telefone) {
  await page.getByLabel('Seu nome').fill(nome)
  await page.getByLabel('Seu WhatsApp com DDD').fill(numero)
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
  expect(page.url()).not.toContain('?')
  return mensagem
}

for (const categoria of ['Aniversários', 'Festas infantis', 'Família e amigos', 'Confraternizações', 'Encontros religiosos']) {
  test(`consulta por ${categoria}`, async ({ page }) => {
    await page.getByRole('button', { name: categoria, exact: true }).click()
    await preencherContato(page)
    await expect(page.locator('#categoria option:checked')).toHaveText(categoria)
    await expect(page.getByLabel('Data', { exact: true })).toHaveAttribute('min', '2026-12-15')
    await page.getByLabel('Data', { exact: true }).fill('2026-12-15')
    await page.getByLabel('Número aproximado de pessoas').fill('18')
    await continuar(page)
    expect(await ultimaMensagem(page)).toBe([
      `Oi Gabriel! Aqui é ${nome}.`, `Queria consultar uma data para ${categoria}.`,
      'Data: 15/12/2026', 'Pessoas: 18', `Meu WhatsApp: ${telefone}`,
      'Vocês têm disponibilidade? Como faço pra reservar?',
    ].join('\n'))
  })
}

test('Day Pet valida os dias e permite enviar uma consulta com data indefinida', async ({ page }) => {
  await page.getByRole('button', { name: 'Day Pet', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Agendar o Day Pet' })).toBeVisible()
  await expect(page.getByText(/Clube de Goldens de Belém/).filter({ visible: true })).toBeVisible()
  await expect(page.locator('#pessoas')).toBeDisabled()
  await preencherContato(page)
  await page.getByLabel('Quantidade de cães').fill('2')
  await page.getByLabel('Quantidade de tutores').fill('3')
  await page.getByLabel('Data', { exact: true }).fill('2026-12-17')
  await continuar(page)
  await expect(page.getByText(/O Day Pet acontece de segunda a quarta/)).toBeVisible()
  expect(await capturadas(page)).toEqual([])
  await page.getByLabel('Data', { exact: true }).fill('2026-12-16')
  await continuar(page)
  const mensagem = [
    `Oi Gabriel! Aqui é ${nome}.`, 'Queria agendar o Day Pet.',
    'Data: 16/12/2026', 'Cães: 2', 'Tutores: 3', `Meu WhatsApp: ${telefone}`,
    'Vocês podem confirmar o horário e a disponibilidade?',
  ].join('\n')
  expect(await ultimaMensagem(page)).toBe(mensagem)
  await page.getByLabel('Ainda não defini a data').check()
  await continuar(page)
  expect(await ultimaMensagem(page)).toBe(mensagem.replace('16/12/2026', 'Ainda não defini'))
})

test('Outro, formato internacional, grupo acima de 100 e edição do formulário', async ({ page }) => {
  const final = page.getByRole('button', { name: 'Quero passar o dia no Paraíso' })
  await final.click()
  const categoria = page.getByLabel('Tipo de encontro')
  await categoria.selectOption('outro')
  await preencherContato(page, '+351 912 345 678')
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
    'Data: Ainda não defini', 'Pessoas: 125', 'Meu WhatsApp: +351 912 345 678',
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
  await page.getByLabel('Seu WhatsApp com DDD').fill('91 99')
  await page.getByLabel('Data', { exact: true }).fill('2026-12-14')
  await page.getByLabel('Número aproximado de pessoas').fill('1,5')
  await continuar(page)
  await expect(page.getByLabel('Seu nome')).toBeFocused()
  await expect(dialogo.locator('[aria-invalid="true"]')).toHaveCount(5)
  await expect(page.getByText('Escolha uma data a partir de hoje.')).toBeVisible()
  expect(await capturadas(page)).toEqual([])
  const categoria = page.getByLabel('Tipo de encontro')
  await categoria.press('ArrowDown')
  await expect(categoria).toHaveValue('aniversarios')
  await page.getByLabel('Número aproximado de pessoas').fill('-1')
  await expect(page.getByText(/número inteiro de pessoas/)).toBeVisible()
  await preencherContato(page, '(91) 91234-5678')
  await page.getByLabel('Número aproximado de pessoas').fill('3')
  await page.getByLabel('Ainda não defini a data').check()
  await continuar(page)
  expect(await ultimaMensagem(page)).toContain('Meu WhatsApp: (91) 91234-5678')
  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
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
