import { expect, test } from '@playwright/test'
import { contatos } from '../src/conteudo'

const rota = '/politica-de-privacidade'
const titulo = 'Política de Privacidade | Sítio Paraíso'

for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
  test(`política de privacidade acessível diretamente e legível em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const externos: string[] = []
    page.on('request', req => { if (req.url().startsWith('https:')) externos.push(req.url()) })
    const resposta = await page.goto(rota)
    expect(resposta?.status()).toBe(200)
    expect((await page.reload())?.status()).toBe(200)
    await expect(page).toHaveTitle(titulo)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.locator('h1')).toHaveText('POLÍTICA DE PRIVACIDADE')
    await expect(page.locator('article h2')).toHaveCount(13)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/politica-de-privacidade$/)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Saiba como o Sítio Paraíso utiliza e protege suas informações pessoais durante a navegação e as solicitações de orçamento.')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og-sitio-paraiso\.png$/)
    await expect(page.locator('img').first()).toHaveAttribute('src', '/images/identidade/logo.png')
    await expect(page.locator('article > p').first()).toHaveCSS('font-size', '16px')
    await expect(page.locator('article > p').first()).toHaveCSS('line-height', '29px')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    expect(externos).toEqual([])
  })
}

test('rodapé reutilizado, contatos e políticas apontam para seus destinos', async ({ page }) => {
  await page.route('https://**/*', route => route.abort())
  await page.goto('/')
  const rodape = page.locator('footer')
  await rodape.getByRole('link', { name: 'Política de Privacidade', exact: true }).click()
  await expect(page).toHaveURL(/\/politica-de-privacidade$/)
  await expect(page).toHaveTitle(titulo)
  const menu = rodape.getByRole('navigation', { name: 'Menu do rodapé' })
  const links = await menu.getByRole('link').evaluateAll(items => items.map(el => el.getAttribute('href')))
  expect(links).toEqual(['/#o-sitio', '/#eventos', '/#estrutura', '/#avaliacoes', '/#localizacao', '/#duvidas'])
  const artigo = page.locator('article')
  const externos = [
    ['Política de Privacidade do Google', 'https://policies.google.com/privacy?hl=pt-BR'],
    ['Política de Privacidade do WhatsApp', 'https://www.whatsapp.com/legal/privacy-policy'],
    ['Política de Privacidade da Meta', 'https://www.facebook.com/privacy/policy/'],
    ['Política de Privacidade da Vercel', 'https://vercel.com/legal/privacy-policy'],
    ['Lei nº 13.709/2018', 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm'],
    [contatos.endereco, contatos.mapa],
    ['(91) 98402-9921', 'https://wa.me/5591984029921'],
  ]
  for (const [rotulo, href] of externos) {
    const link = artigo.getByRole('link', { name: rotulo, exact: true }).first()
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
  await expect(artigo.getByRole('link', { name: contatos.email }).first()).toHaveAttribute('href', `mailto:${contatos.email}`)
  await expect(rodape.getByRole('link', { name: contatos.telefoneVisivel })).toHaveAttribute('href', 'tel:+5591984029921')
  await expect(page.getByRole('link', { name: 'Voltar ao início', exact: true })).toHaveAttribute('href', '/')
  await menu.getByRole('link', { name: 'Localização', exact: true }).click()
  await expect(page).toHaveURL(/\/#localizacao$/)
})

test('aviso abre a política em outra aba e preserva os dados só no formulário', async ({ page }) => {
  await page.route('https://**/*', route => route.abort())
  await page.goto('/')
  await page.getByRole('button', { name: 'Aniversários', exact: true }).click()
  await page.getByLabel('Seu nome').fill('Nome de teste')
  await page.getByLabel('Ainda não defini a data').check()
  await page.getByLabel('Número aproximado de pessoas').fill('50')
  await expect(page.locator('.quote-privacy')).toHaveText('Ao continuar, seus dados serão encaminhados ao WhatsApp para preparar sua mensagem de orçamento. Consulte nossa Política de Privacidade.')
  const aviso = page.locator('.quote-privacy').getByRole('link')
  await expect(aviso).toHaveCount(1)
  await expect(aviso).toHaveAttribute('href', rota)
  const [nova] = await Promise.all([page.waitForEvent('popup'), aviso.click()])
  await expect(nova).toHaveTitle(titulo)
  await expect(nova).toHaveURL(/\/politica-de-privacidade$/)
  await nova.close()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByLabel('Seu nome')).toHaveValue('Nome de teste')
  await expect(page.getByLabel('Ainda não defini a data')).toBeChecked()
  await expect(page.getByLabel('Número aproximado de pessoas')).toHaveValue('50')
  expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length])).toEqual(['', 0, 0])
  expect(await page.context().cookies()).toEqual([])
})

test('site e política funcionam quando o navegador bloqueia o mapa externo', async ({ page }) => {
  const requisicoes = new Set<string>()
  await page.route('https://**/*', rota => {
    requisicoes.add(new URL(rota.request().url()).hostname)
    return rota.abort()
  })
  await page.goto('/')
  expect([...requisicoes]).toEqual([])
  await page.locator('.location-map').evaluate(mapa => mapa.scrollIntoView({ block: 'center' }))
  await expect.poll(() => [...requisicoes]).toEqual(['www.google.com'])
  await expect(page.locator('#localizacao .location-address')).toHaveAttribute('href', contatos.mapa)
  await page.getByRole('button', { name: 'Day Pet', exact: true }).press('Enter')
  await expect(page.getByRole('dialog', { name: 'Agendar o Day Pet' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('footer').getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page).toHaveTitle(titulo)
})
