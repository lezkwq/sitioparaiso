import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { categorias, contatos, duvidas, editoriais, galeria, hero, site } from '../src/conteudo'

async function abrirPagina(page: Page) {
  await page.route(/^https:\/\/www\.google\.com\/maps\/embed\?/, route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><title>Mapa durante os testes locais</title>',
  }))
  await page.goto('/')
}

const tamanhos = [
  [1920, 1080], [1440, 900], [1366, 768], [1024, 768], [768, 1024],
  [430, 932], [414, 896], [390, 844], [375, 812], [360, 800],
] as const

for (const [width, height] of tamanhos) {
  test(`Hero e layout em ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const fotosHero = new Set<string>()
    const erros: string[] = []
    page.on('request', req => { if (req.url().includes('/images/hero/')) fotosHero.add(new URL(req.url()).pathname) })
    page.on('pageerror', erro => erros.push(erro.message))
    await abrirPagina(page)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sítio Paraíso. Espaço para eventos em Marituba, PA')
    await expect(page.locator('.hero-picture img')).toHaveJSProperty('complete', true)
    expect([...fotosHero]).toEqual([width < 700 ? hero.celular.arquivo : hero.desktop.arquivo])
    const largura = await page.evaluate(() => ({ tela: document.documentElement.clientWidth, documento: document.documentElement.scrollWidth }))
    expect(largura.documento).toBe(largura.tela)
    expect(await page.locator('.hero').evaluate(elemento => elemento.clientHeight)).toBeGreaterThanOrEqual(height)
    const mosaico = page.locator('.event-grid')
    await expect(mosaico.locator('.event-description')).toHaveText(categorias.map(item => item.descricao))
    await expect(mosaico).toHaveCSS('row-gap', width <= 660 ? '18px' : 'normal')
    const cards = mosaico.locator('.event-link')
    const primeiro = (await cards.first().boundingBox())!
    const ultimo = (await cards.last().boundingBox())!
    await expect(cards.last()).toHaveAccessibleName('Grandes eventos e festivais')
    expect(ultimo.x).toBeCloseTo(primeiro.x)
    expect(ultimo.width).toBeCloseTo(primeiro.width)
    expect(ultimo.height).toBeCloseTo(primeiro.height)
    const cta = page.getByRole('button', { name: 'Solicitar orçamento', exact: true })
    await expect(cta).toBeInViewport({ ratio: 1 })
    const rolagem = await page.evaluate(() => window.scrollY)
    await cta.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByLabel('Seu nome')).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(rolagem)
    await page.keyboard.press('Escape')
    await expect(cta).toBeFocused()
    expect(erros).toEqual([])
  })
}

test('menu compacto, âncoras e primeiro toque no mosaico', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await abrirPagina(page)
  const menu = page.getByRole('navigation', { name: 'Menu principal' })
  await expect(menu.getByRole('link', { name: 'O Sítio' })).toBeHidden()
  await menu.getByRole('button', { name: 'Menu' }).tap()
  await expect(menu.getByRole('button', { name: 'Fechar' })).toHaveAttribute('aria-expanded', 'true')
  await expect(menu.getByRole('link', { name: 'O Sítio' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu.getByRole('button', { name: 'Menu' })).toBeFocused()
  await menu.getByRole('button', { name: 'Menu' }).tap()
  await menu.getByRole('link', { name: 'Eventos' }).tap()
  await expect(page).toHaveURL(/#eventos$/)
  await expect(menu.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('button', { name: 'Day Pet', exact: true }).tap()
  await expect(page.getByRole('dialog', { name: 'Agendar o Day Pet' })).toBeVisible()
  await expect(page.locator('#categoria')).toBeDisabled()
  await expect(page.getByLabel('Quantidade de cães')).toBeVisible()
  await context.close()
})

test('rodapé mobile mantém duas linhas de navegação e empilha os contatos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await abrirPagina(page)
  const rodape = page.locator('footer')
  await expect(rodape.locator('.footer-brand img')).toHaveCSS('width', '104px')
  const alturas = await rodape.getByRole('navigation').locator('li').evaluateAll(itens =>
    itens.map(item => item.getBoundingClientRect().y),
  )
  expect(alturas.slice(0, 4)).toEqual(Array(4).fill(alturas[0]))
  expect(alturas[4]).toBeGreaterThan(alturas[3])
  expect(alturas[5]).toBe(alturas[4])
  const contatosNoRodape = [
    rodape.getByText('Rua Nova, 15 - Santa Clara, Marituba - PA, 67215-005', { exact: true }).filter({ visible: true }),
    rodape.getByRole('link', { name: 'Ver no mapa' }),
    rodape.getByRole('link', { name: contatos.email }),
    rodape.getByRole('link', { name: 'WhatsApp +55 91 98402-9921' }),
    rodape.getByRole('link', { name: 'Instagram @o.sitioparaiso' }),
    rodape.getByRole('link', { name: 'Facebook' }),
    rodape.getByRole('link', { name: 'Política de Privacidade' }),
    rodape.getByText(/^© \d{4} Sítio Paraíso$/),
  ]
  const caixas = await Promise.all(contatosNoRodape.map(item => item.boundingBox()))
  let base = 0
  for (const caixa of caixas) {
    expect(caixa).not.toBeNull()
    expect(caixa!.y).toBeGreaterThan(base)
    base = caixa!.y + caixa!.height
  }
  await expect(contatosNoRodape[1]).toHaveAttribute('href', contatos.mapa)
  await expect(contatosNoRodape[2]).toHaveAttribute('href', `mailto:${contatos.email}`)
  const whats = new URL((await contatosNoRodape[3].getAttribute('href'))!)
  expect(whats.origin + whats.pathname).toBe('https://wa.me/5591984029921')
  expect(whats.searchParams.get('text')).toBe('Oi Gabriel! Queria tirar uma dúvida sobre o espaço.')
  await expect(contatosNoRodape[4]).toHaveAttribute('href', contatos.instagram)
  await expect(contatosNoRodape[5]).toHaveAttribute('href', contatos.facebook)
  await expect(contatosNoRodape[6]).toHaveAttribute('href', '/politica-de-privacidade')
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect(contatosNoRodape[1]).toBeHidden()
  await expect(contatosNoRodape[3]).toBeHidden()
  await expect(rodape.getByRole('link', { name: contatos.telefoneVisivel })).toHaveAttribute('href', 'tel:+5591984029921')
})

test('mosaico mobile acompanha o dedo e encerra o efeito sem interferir na rolagem ou no toque', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await abrirPagina(page)
  const [primeira, segunda] = await page.locator('.event-link').all()
  await primeira.evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 140, behavior: 'instant' }))
  const pontos = await page.locator('.event-link').evaluateAll(fotos => fotos.slice(0, 2).map(foto => {
    const { x, y, width, height } = foto.getBoundingClientRect()
    return { x: Math.round(x + width / 2), y: Math.round(y + height / 2) }
  }))
  const legenda = primeira.locator('.event-caption')
  const posicao = await legenda.boundingBox()
  const estilosDasLinhas = () => primeira.evaluate(el => {
    const estilo = getComputedStyle(el, '::before')
    return { recorte: estilo.clipPath, faixa: estilo.backgroundImage, tempo: estilo.transitionDuration }
  })
  const estadoInicial = await estilosDasLinhas()
  expect(estadoInicial.faixa).toMatch(/^linear-gradient\(45deg,/)
  expect(estadoInicial.faixa).toContain('18.9%')
  expect(estadoInicial.faixa).toContain('79.5%')
  expect(estadoInicial.tempo).toBe('0.7s')

  const tocar = (type: string, ponto: typeof pontos[number]) => page.evaluate(({ type, ponto }) => {
    const target = document.elementFromPoint(ponto.x, ponto.y)!
    const touches = type === 'touchcancel' ? [] : [new Touch({ identifier: 1, target, clientX: ponto.x, clientY: ponto.y })]
    target.dispatchEvent(new TouchEvent(type, { bubbles: true, touches }))
  }, { type, ponto })
  await tocar('touchstart', pontos[0])
  await expect(primeira).toHaveClass(/is-touch-active/)
  await expect(primeira.locator('img')).toHaveCSS('transform', /matrix\(1\.055,/)
  await expect.poll(async () => (await estilosDasLinhas()).recorte).toMatch(/34%.*63\.5%.*100%/)
  await expect.poll(() => primeira.evaluate(el => getComputedStyle(el, '::after').backgroundColor)).toBe('rgba(0, 0, 0, 0.18)')
  expect(await legenda.boundingBox()).toEqual(posicao)
  await tocar('touchmove', pontos[1])
  await expect(segunda).toHaveClass(/is-touch-active/)
  await expect(primeira).not.toHaveClass(/is-touch-active/)
  await tocar('touchcancel', pontos[1])
  await expect(page.locator('.is-touch-active')).toHaveCount(0)
  await expect.poll(async () => (await estilosDasLinhas()).recorte).toBe(estadoInicial.recorte)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await tocar('touchstart', pontos[1])
  await expect(segunda).toHaveClass(/is-touch-active/)
  await expect(segunda.locator('img')).toHaveCSS('transform', 'none')
  await tocar('touchcancel', pontos[1])
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  const sessao = await context.newCDPSession(page)
  const { x, y } = pontos[0]
  const rolagem = await page.evaluate(() => window.scrollY)
  await sessao.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  await expect(primeira).toHaveClass(/is-touch-active/)
  for (let passo = 1; passo <= 4; passo++) {
    await sessao.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - passo * 45 }] })
  }
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(rolagem + 50)
  await sessao.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(page.locator('.is-touch-active')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toBeHidden()
  await segunda.tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByLabel('Tipo de evento')).toHaveValue('festas-infantis')
  await context.close()
})

test('movimento de entrada, zoom isolado e preferência por movimento reduzido', async ({ page }) => {
  await abrirPagina(page)
  const apresentacao = page.locator('#o-sitio')
  const titulo = apresentacao.getByRole('heading', { name: 'Um dia no Sítio Paraíso' })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await titulo.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - window.innerHeight * .95))
  await expect(titulo).toHaveAttribute('data-whisper-pending', '')
  await titulo.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - window.innerHeight * .78))
  await expect(titulo.locator('.whisper-layer > span')).toHaveCount(5)
  await expect(titulo).toHaveAccessibleName('Um dia no Sítio Paraíso')
  const tempos = await titulo.locator('.whisper-layer > span').evaluateAll(palavras => palavras.map(palavra => {
    const efeito = palavra.getAnimations()[0].effect as KeyframeEffect
    return [efeito.getTiming().delay, efeito.getTiming().duration, efeito.getKeyframes()[0].transform]
  }))
  expect(tempos).toEqual([0, 100, 200, 300, 400].map(delay => [delay, 500, 'translateX(-20px)']))
  await expect(titulo.locator('.whisper-layer')).toHaveCount(0)
  await expect(apresentacao.locator('.editorial-image')).toHaveClass(/is-revealed/)
  const [primeiro, segundo] = await page.locator('.event-link').all()
  await primeiro.scrollIntoViewIfNeeded()
  const legenda = primeiro.locator('.event-caption')
  const posicao = await legenda.boundingBox()
  await primeiro.hover()
  await expect(primeiro.locator('img')).toHaveCSS('transform', /matrix\(1\.055,/)
  expect(await legenda.boundingBox()).toEqual(posicao)
  await expect(segundo.locator('img')).toHaveCSS('transform', 'none')
  await page.mouse.move(0, 0)
  await expect(primeiro.locator('img')).toHaveCSS('transform', 'none')
  await primeiro.focus()
  await page.keyboard.press('Tab')
  await expect(segundo.locator('img')).toHaveCSS('transform', /matrix\(1\.055,/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(segundo.locator('img')).toHaveCSS('transform', 'none')
  await titulo.scrollIntoViewIfNeeded()
  await expect(titulo.locator('.whisper-layer')).toHaveCount(0)
  await expect(titulo).toHaveCSS('opacity', '1')
})

test('faixa de fotos por botões, teclado, arraste, trackpad e ampliação', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await abrirPagina(page)
  const faixa = page.getByRole('region', { name: 'Faixa de fotos do sítio' })
  const contador = page.locator('.gallery-count')
  const anterior = page.locator('.gallery-previous')
  const proxima = page.locator('.gallery-next')
  await expect(anterior).toBeHidden()
  await expect(contador).toHaveText('01 / 17')
  const slides = faixa.getByRole('button')
  await expect(slides).toHaveCount(17)
  await expect(slides.nth(12)).toHaveAccessibleName('Ampliar foto. Entrada da varanda pelo jardim')
  await expect(slides.nth(13)).toHaveAccessibleName('Ampliar foto. Mesas da área coberta')
  await expect(slides.nth(14)).toHaveAccessibleName('Ampliar foto. Mesa na área coberta')
  await expect(page.getByText(/^(Ver todas|Ver menos|Mais cantos do sítio)$/)).toHaveCount(0)
  await proxima.click()
  await expect(contador).toHaveText('02 / 17')
  await expect(page.locator('#ampliacao')).toBeHidden()
  await expect(anterior).toBeVisible()
  await expect(faixa).not.toHaveClass(/is-moving/)
  await faixa.press('End')
  await expect(proxima).toBeHidden()
  await expect(contador).toHaveText('14 / 17')
  expect(await faixa.evaluate(el => Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft))).toBeLessThan(2)
  await faixa.press('Home')
  await expect(anterior).toBeHidden()
  await expect(faixa).not.toHaveClass(/is-moving/)
  const box = (await faixa.boundingBox())!
  await page.mouse.move(box.x + 495, box.y + 90)
  await page.mouse.down()
  await page.mouse.move(box.x + 145, box.y + 92, { steps: 12 })
  await page.mouse.up()
  await expect(contador).toHaveText('02 / 17')
  await expect(faixa).not.toHaveClass(/is-moving/)
  await expect(page.locator('#ampliacao')).toBeHidden()
  await page.mouse.wheel(365, 0)
  await expect(contador).toHaveText('03 / 17')
  const foto = faixa.getByRole('button', { name: 'Ampliar foto. Piscina infantil' })
  await foto.click()
  await expect(page.getByRole('dialog', { name: 'Piscina infantil' })).toBeVisible()
  await expect(page.locator('#foto-ampliada')).toHaveCSS('object-fit', 'contain')
  await page.keyboard.press('Escape')
  await expect(foto).toBeFocused()
  await faixa.press('End')
  await expect(proxima).toBeHidden()
  const cantos = ['Mesa na área coberta', 'Mesa posta na varanda', 'Mesa de madeira com bancos']
  for (const [i, legenda] of cantos.entries()) await expect(slides.nth(14 + i)).toHaveAccessibleName(`Ampliar foto. ${legenda}`)
  const canto = faixa.getByRole('button', { name: 'Ampliar foto. Mesa posta na varanda' })
  await canto.click()
  await expect(page.getByRole('dialog', { name: 'Mesa posta na varanda' })).toBeVisible()
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(canto).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await faixa.press('End')
  await expect(contador).toHaveText('17 / 17')
  await expect(proxima).toBeHidden()
  expect(await faixa.evaluate(el => el.firstElementChild!.clientWidth / el.clientWidth)).toBeCloseTo(1 / 1.15, 2)
})

test('fotos entram em sequência e permanecem nítidas ao voltar na faixa', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await abrirPagina(page)
  const faixa = page.locator('.gallery-rail')
  const fotos = faixa.locator('img')
  await expect(faixa).toHaveClass(/gallery-entry-pending/)
  await faixa.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect.poll(() => fotos.evaluateAll(imagens => imagens.slice(0, 5).map(imagem => {
    const efeito = imagem.getAnimations()[0]?.effect as KeyframeEffect | undefined
    const inicio = efeito?.getKeyframes()[0]
    return efeito ? [efeito.getTiming().delay, efeito.getTiming().duration, inicio?.filter] : null
  }))).toEqual([[0, 580, 'blur(10px)'], [90, 580, 'blur(10px)'], [180, 580, 'blur(10px)'], [270, 580, 'blur(10px)'], null])
  await expect.poll(() => fotos.first().evaluate(img => img.getAnimations().length)).toBe(0)
  await expect(fotos.first()).toHaveCSS('filter', 'none')

  const duranteNavegacao = await faixa.evaluate(async el => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    const opacidades: string[] = []
    while (el.classList.contains('is-moving')) {
      await new Promise(requestAnimationFrame)
      if (!el.classList.contains('is-moving') || el.scrollLeft < el.clientWidth) continue
      const bordas = el.getBoundingClientRect()
      for (const foto of el.querySelectorAll('img')) {
        const { left, right } = foto.getBoundingClientRect()
        if (right > bordas.left && left < bordas.right) opacidades.push(getComputedStyle(foto).opacity)
      }
    }
    return opacidades
  })
  expect(duranteNavegacao.length).toBeGreaterThan(0)
  expect(duranteNavegacao.every(opacidade => opacidade === '1')).toBe(true)
  await expect.poll(() => fotos.last().evaluate(img => img.getAnimations().length)).toBe(1)
  await expect.poll(() => fotos.last().evaluate(img => img.getAnimations().length)).toBe(0)
  await expect(fotos.last()).toHaveCSS('filter', 'none')
  await faixa.press('Home')
  await expect(page.locator('.gallery-count')).toHaveText('01 / 17')
  await expect(fotos.first()).toHaveCSS('transform', 'none')
  await expect(fotos.first()).toHaveCSS('opacity', '1')
})

test('deslize nativo por toque na faixa de fotos', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await abrirPagina(page)
  const faixa = page.locator('.gallery-rail')
  await faixa.scrollIntoViewIfNeeded()
  const box = (await faixa.boundingBox())!
  const cdp = await context.newCDPSession(page)
  const toque = (x: number) => [{ x, y: box.y + 75 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: toque(335) })
  for (let x = 305; x >= 35; x -= 30) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: toque(x) })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(page.locator('.gallery-count')).not.toHaveText('01 / 17')
  await expect(page.locator('#ampliacao')).toBeHidden()
  await context.close()
})

test('avaliações, perguntas, mapa e destinos completos', async ({ page }) => {
  await abrirPagina(page)
  await expect(page.getByText('5,0 de 5', { exact: true })).toHaveCount(1)
  await expect(page.getByText('20 avaliações no Google', { exact: true })).toHaveCount(1)
  const botoesRelatos = page.locator('.review-controls')
  await botoesRelatos.getByRole('button', { name: 'Gabriel' }).click()
  await expect(botoesRelatos.getByRole('button', { name: 'Gabriel' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.review-stage')).toContainText('Gabriel Figueiredo Costa')
  const box = (await page.locator('.review-stage').boundingBox())!
  await page.mouse.move(box.x + box.width * .7, box.y + 17)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * .3, box.y + 18, { steps: 7 })
  await page.mouse.up()
  await expect(botoesRelatos.getByRole('button', { name: 'Marina' })).toHaveAttribute('aria-pressed', 'true')
  const perguntas = page.locator('.faq-item button')
  await expect(perguntas).toHaveText(duvidas.map(item => item.pergunta))
  expect(await perguntas.evaluateAll(items => items.every(item => item.getAttribute('aria-expanded') === 'false'))).toBe(true)
  await perguntas.first().press('Enter')
  await expect(perguntas.first()).toHaveAttribute('aria-expanded', 'true')
  await perguntas.nth(1).press('Space')
  await expect(perguntas.first()).toHaveAttribute('aria-expanded', 'false')
  await expect(perguntas.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#resposta-1 li')).toHaveCount(7)
  const direto = new URL((await page.locator('[data-quote="day-pet"]').getAttribute('href'))!)
  expect(`${direto.origin}${direto.pathname}`).toBe('https://wa.me/5591984029921')
  expect(direto.searchParams.get('text')).toBe('Oi Gabriel!\nQueria agendar o Day Pet.\nQuais são os próximos dias disponíveis?')
  await expect.poll(() => page.locator('#resposta-0').evaluate(el => el.getBoundingClientRect().height)).toBe(0)
  await perguntas.nth(1).click()
  await expect(perguntas.nth(1)).toHaveAttribute('aria-expanded', 'false')
  const enderecos = page.getByRole('link', { name: contatos.endereco })
  await expect(enderecos).toHaveCount(2)
  for (const endereco of await enderecos.all()) await expect(endereco).toHaveAttribute('href', contatos.mapa)
  await expect(page.getByRole('link', { name: 'Veja as avaliações no Google' })).toHaveAttribute('href', contatos.mapa)
  await expect(page.getByRole('link', { name: 'Avaliar no Google', exact: true })).toHaveAttribute('href', 'https://g.page/r/CZx0jRlYeF59EBM/review')
  await expect(page.getByRole('link', { name: 'Responder à pesquisa de satisfação' })).toHaveAttribute('href', 'https://forms.gle/qCFLccs3gk8H1Yzo9')
  await expect(page.getByRole('link', { name: 'Instagram' })).toHaveAttribute('href', 'https://www.instagram.com/o.sitioparaiso/')
  await expect(page.getByRole('link', { name: 'Facebook' })).toHaveAttribute('href', 'https://www.facebook.com/people/S%C3%ADtio-Para%C3%ADso/100085682538444/?ref=PROFILE_EDIT_xav_ig_profile_page_web#')
  await expect(page.getByRole('link', { name: '(91) 98402-9921' })).toHaveAttribute('href', 'tel:+5591984029921')
  await expect(page.locator('footer').getByRole('link', { name: contatos.email })).toHaveAttribute('href', 'mailto:sitioparaisomarituba@gmail.com')
  await expect(page.getByRole('link', { name: contatos.email })).toHaveCount(1)
  const mapa = page.locator('iframe[title="Mapa do Sítio Paraíso em Marituba, Pará"]')
  await expect(mapa).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps\/embed\?pb=.*0x92a4f5763e0fd1c7%3A0x7d5e7858198d749c/)
  await expect(mapa).toHaveAttribute('loading', 'lazy')
  const flutuante = new URL((await page.locator('.floating-contact').getAttribute('href'))!)
  expect(flutuante.pathname).toBe('/5591984029921')
  expect(flutuante.searchParams.get('text')).toBe('Oi Gabriel! Queria tirar uma dúvida sobre o espaço.')
})

test('atalho flutuante respeita a primeira dobra, o diálogo e o mapa', async ({ page }) => {
  await abrirPagina(page)
  const atalho = page.locator('.floating-contact')
  await expect(atalho).toBeHidden()
  await page.locator('#o-sitio').evaluate(secao => secao.scrollIntoView())
  await expect(atalho).toBeVisible()
  await page.locator('[data-quote="aniversarios"]').dispatchEvent('click')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(atalho).toBeHidden()
  await page.keyboard.press('Escape')
  await page.locator('.location-map').evaluate(mapa => mapa.scrollIntoView({ block: 'end' }))
  await expect(atalho).toBeHidden()
  await page.locator('.footer').evaluate(rodape => rodape.scrollIntoView({ block: 'end' }))
  await expect(atalho).toBeHidden()
})

test('HTML inicial, fontes locais e alternativa sem JavaScript', async ({ browser, baseURL, page, request }) => {
  const resposta = await request.get('/')
  const html = await resposta.text()
  expect(resposta.status()).toBe(200)
  expect(html).toContain('<html lang="pt-BR">')
  expect(html).toContain('<meta name="robots" content="noindex, nofollow">')
  expect(html).toContain('<meta property="og:image" content="https://www.sitioparaisomarituba.com.br/og-sitio-paraiso.png">')
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image">')
  expect(html).not.toMatch(/\{\{[A-Z_]+\}\}|data:image\/|src="http:\/\/localhost/)
  await abrirPagina(page)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument')
  for (const [selector, familia] of [['.hero h1', 'Aboreto'], ['.hero-content p', 'Lato']]) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
    expect(fonts.some(font => font.familyName === familia && font.isCustomFont && font.glyphCount > 0)).toBe(true)
  }
  const semJS = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
  const fallback = await semJS.newPage()
  await abrirPagina(fallback)
  await expect(fallback.getByRole('link', { name: 'Solicitar orçamento' })).toHaveAttribute('href', 'https://wa.me/5591984029921')
  await expect(fallback.getByRole('heading', { name: 'Um dia no Sítio Paraíso' })).toBeVisible()
  await expect(fallback.getByRole('link', { name: 'Day Pet', exact: true })).toBeVisible()
  await expect(fallback.getByText(/Os outros 50% são pagos no dia do evento/)).toBeVisible()
  await expect(fallback.locator('.gallery-rail .photo-link')).toHaveCount(17)
  await expect(fallback.locator('.gallery-rail img').first()).toHaveCSS('opacity', '1')
  await semJS.close()
})

test('cada imagem versionada responde com MIME, assinatura e dimensões corretas', async ({ page, request }) => {
  const raiz = new URL('../public/', import.meta.url)
  const arquivos = (await readdir(raiz, { recursive: true, withFileTypes: true }))
    .filter(item => item.isFile() && /\.(jpg|png)$/.test(item.name))
  const dimensoes = Object.fromEntries([
    ...Object.values(hero), ...Object.values(editoriais), ...galeria,
    ...categorias.map(categoria => ({ ...categoria, arquivo: `/images/eventos/${categoria.id}.jpg` })),
    ...site.favicons.map(({ arquivo, tamanho }) => ({ arquivo, largura: tamanho, altura: tamanho })),
    { arquivo: site.marca, largura: 278, altura: 333 },
    { arquivo: site.compartilhamento, largura: 1200, altura: 630 },
  ].map(({ arquivo, largura, altura }) => [arquivo, [largura, altura]]))
  expect(Object.keys(dimensoes)).toHaveLength(arquivos.length)
  await abrirPagina(page)
  for (const [arquivo, tamanho] of Object.entries(dimensoes)) {
    const resposta = await request.get(arquivo)
    const png = arquivo.endsWith('.png')
    expect(resposta.status(), arquivo).toBe(200)
    expect(resposta.headers()['content-type'], arquivo).toBe(png ? 'image/png' : 'image/jpeg')
    const corpo = await resposta.body()
    expect(corpo.subarray(0, png ? 8 : 3).toString('hex'), arquivo).toBe(png ? '89504e470d0a1a0a' : 'ffd8ff')
    expect(corpo.equals(await readFile(new URL(arquivo.slice(1), raiz))), arquivo).toBe(true)
    const imagem = await page.evaluate(async caminho => {
      const imagem = new Image()
      imagem.src = caminho
      await imagem.decode()
      const canvas = document.createElement('canvas')
      canvas.width = imagem.naturalWidth
      canvas.height = imagem.naturalHeight
      const pixels = canvas.getContext('2d')!
      pixels.drawImage(imagem, 0, 0)
      const canto = [...pixels.getImageData(0, 0, 1, 1).data]
      const alfaParcial = caminho.endsWith('/logo.png') && pixels.getImageData(0, 0, canvas.width, canvas.height).data.some((canal, i) => i % 4 === 3 && canal > 0 && canal < 255)
      return { tamanho: [canvas.width, canvas.height], canto, alfaParcial }
    }, arquivo)
    expect(imagem.tamanho, arquivo).toEqual(tamanho)
    if (arquivo === site.marca) {
      expect(imagem.canto[3]).toBe(0)
      expect(imagem.alfaParcial).toBe(true)
    }
    if (arquivo === site.compartilhamento) expect(imagem.canto).toEqual([35, 84, 67, 255])
  }
})
