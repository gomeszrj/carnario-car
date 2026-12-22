import { expect, test } from '@playwright/test';

test('ficha do Fusca apresenta preço real e foto sem depender de 3D', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/veiculo/fusca-1977');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Fusca');
  const preco = page.locator('.cc-resumo .cc-preco');
  await expect(preco).toContainText('22.900');
  expect((await preco.boundingBox())!.y).toBeLessThan(844);
  await expect(page.getByRole('link', { name: 'Consultar disponibilidade' })).toBeVisible();
  await expect(page.locator('.cc-foto-contador')).toHaveText('1 / 1');
  await expect(page.getByRole('button', { name: 'Próxima foto' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ampliar foto' }).click();
  await expect(page.getByRole('dialog', { name: 'Foto ampliada' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Foto ampliada' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ampliar foto' })).toBeFocused();
});

test('promissória anunciada e proposta livre são modos distintos, sem enviar lead real', async ({ page }) => {
  await page.route('**/api/leads', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.goto('/veiculo/clio-2015');
  await expect(page.getByRole('radio', { name: /Entrada anunciada/ })).toBeChecked();
  await expect(page.locator('.cc-proposta-valores')).toContainText('12.400');
  await page.getByRole('radio', { name: 'Proposta livre' }).check();
  await page.getByLabel('Entrada desejada (R$)', { exact: true }).fill('0');
  await expect(page.locator('.cc-proposta-valores .res2').last()).toContainText('24.900');
  await page.getByLabel('Entrada desejada (R$)', { exact: true }).fill('999999');
  await expect(page.getByLabel('Entrada desejada (R$)', { exact: true })).toHaveValue('24900');
  await expect(page.locator('.cc-proposta-valores .res2').last()).toContainText('R$\u00a00');
  await page.getByLabel('Seu nome').fill('Teste local');
  await page.getByLabel('Telefone com DDD').fill('(21) 99999-0000');
  await page.getByLabel(/Autorizo/).check();
  await page.getByRole('button', { name: 'Enviar proposta' }).click();
  await expect(page.getByText('Pedido registrado.')).toBeVisible();
  const link = decodeURIComponent((await page.getByRole('link', { name: 'Continuar no WhatsApp' }).getAttribute('href'))!);
  expect(link).toContain('Modalidade: Proposta livre');
  expect(link).toContain('Restante a combinar: R$ 0');
});

test('estoque conserva filtros na URL e os limpa', async ({ page }) => {
  await page.goto('/estoque?q=pajero');
  await expect(page.getByLabel('Buscar')).toHaveValue('pajero');
  await expect(page.locator('.car')).toHaveCount(2);
  await page.getByRole('button', { name: 'Na promissória' }).click();
  await expect(page).toHaveURL(/prom=1/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Na promissória' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.getByLabel('Buscar')).toHaveValue('');
  await expect(page.locator('.car')).toHaveCount(29);
  await expect(page).toHaveURL(/\/estoque$/);
});

test('página inicial oferece o estoque sem impor passeio 3D', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cc-home h1')).toBeVisible();
  await expect(page.locator('.cc-home').getByRole('link', { name: /Ver .* veículos/ })).toBeVisible();
  await expect(page.locator('.palco')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Explorar o pátio em 3D' })).toBeVisible();
});

test('abertura, sugestão por orçamento e acesso ao estoque no celular',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.getByRole('button',{name:'Pular abertura'}).click();
  await expect(page.locator('#ignition')).not.toBeVisible();
  await page.getByRole('button',{name:'Rever abertura'}).click();
  await expect(page.locator('#ignition')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Meu carro ideal'}).click();
  for(const name of ['Até R$ 30 mil','Manual','Modelo mais novo']) await page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('.matches a').first()).toContainText('Palio');
  await page.keyboard.press('Escape');
  await page.locator('.finder input').fill('fusca');
  await page.getByRole('button',{name:'Buscar 1 veículo',exact:true}).click();
  await expect(page.locator('.cc-card')).toHaveCount(1);
  await expect(page.locator('.cc-card')).toContainText('Fusca');
});
test('favoritos e comparação usam os dados dos anúncios',async({page})=>{
  await page.goto('/estoque');
  await page.getByRole('button',{name:/Favoritar Volkswagen Fusca/}).click();
  await page.getByRole('button',{name:'Comparar',exact:true}).first().click();
  await page.getByRole('button',{name:'Comparar',exact:true}).first().click();
  await page.getByRole('link',{name:'Comparar (2/3)'}).click();
  await page.reload();
  await expect(page.locator('thead a')).toHaveCount(2);
  await expect(page.locator('.cc-garagem li')).toContainText('Fusca');
  await page.getByRole('button',{name:'Limpar comparação'}).click();
  await expect(page.locator('table')).toHaveCount(0);
});
test('vitrine responsiva sem transbordamento ou animação obrigatória',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('#ignition')).not.toBeVisible();
  for(const width of [320,390,768,1024,1440,2560]){
    await page.setViewportSize({width,height:900});
    await expect(page.locator('.finder')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const title=await page.locator('.intro h1 em').boundingBox();
    expect(title!.x+title!.width).toBeLessThan(width);
    const cta=await page.getByRole('button',{name:'Meu carro ideal'}).boundingBox();
    const replay=await page.getByRole('button',{name:'Rever abertura'}).boundingBox();
    expect(cta!.y+cta!.height).toBeLessThan(replay!.y+1);
  }
});
