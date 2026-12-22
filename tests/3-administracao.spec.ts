import { expect, test, type Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import postgres from 'postgres';

test.skip(process.env.CC_ADMIN_TEST !== '1' || !/^http:\/\/(localhost|127\.0\.0\.1):/.test(process.env.BASE_URL || '') || !/@127\.0\.0\.1:/.test(process.env.DATABASE_URL || ''), 'Apenas no banco local de testes');
const login = async (page:Page) => {
 await page.goto('/admin/entrar');
 await page.getByLabel('E-mail').fill(process.env.ADMIN_EMAIL!);
 await page.getByLabel('Senha').fill(process.env.ADMIN_PASSWORD!);
 await page.getByRole('button',{name:'Entrar'}).click();
 await expect(page).toHaveURL(/\/admin$/);
};
test('agenda exclusiva, reserva, conflito de datas, retirada e devolução',async({page})=>{
 await page.goto('/admin/locacoes');
 await expect(page).toHaveURL(/entrar/);
 await login(page);
 await page.goto('/admin/locacoes');
 await page.locator('summary').first().click();
 const unit='CC'+randomBytes(3).toString('hex').toUpperCase();
 const nova=async(placa:string)=>{
  await page.locator('[name=unit]').fill(placa);
  await page.locator('[name=customer]').fill('Cliente de exemplo');
  await page.locator('[name=phone]').fill('21000000000');
  const data=new Date(await page.locator('[name=starts_on]').inputValue());
  data.setUTCDate(data.getUTCDate()+7);
  await page.locator('[name=ends_on]').fill(data.toISOString().slice(0,10));
  await page.getByText('Registrar reserva').click();
 };
 await nova(unit);
 await expect(page.locator('article',{hasText:unit})).toBeVisible();
 await nova(unit.toLowerCase());
 await expect(page.locator('.av.mau')).toContainText('já está reservada');
 await page.locator('summary').first().click();
 if(process.env.CC_CAPTURAS)await page.screenshot({path:'/tmp/Agenda_Canario.png',fullPage:true});
 const registro=page.locator('article',{hasText:unit});
 for(const etapa of ['Retirada','Devolução']){
  await registro.getByRole('button',{name:etapa,exact:true}).click();
  await registro.getByRole('button',{name:'Confirmar '+etapa.toLowerCase()}).click();
 }
 await expect(registro).toHaveCount(0);
 await page.getByText('Ver tudo').click();
 await expect(registro).toContainText('devolvida');
 await page.goto('/admin');
 if(process.env.CC_CAPTURAS)await page.screenshot({path:'/tmp/Painel_Canario.png',fullPage:true});
});
test('edição da vitrine e tela de celular',async({page})=>{
 await login(page);
 await page.goto('/admin/conteudo');
 const campo=page.locator('[name=chamada]');
 const original=await campo.inputValue();
 if(process.env.CC_CAPTURAS)await page.screenshot({path:'/tmp/Editor_Canario.png'});
 for(const valor of ['Sua próxima aventura',original]){
  await campo.fill(valor);
  await expect(page.locator('.miniatura')).toContainText(valor);
  await page.locator('form:has([name=chamada]) button').last().click();
  await expect(page.locator('.av.bom')).toBeVisible();
  await page.goto('/');
  await expect(page.locator('h1').first()).toContainText(valor);
  await page.goto('/admin/conteudo');
 }
 await page.setViewportSize({width:375,height:810});
 for(const caminho of ['','/locacoes','/aluguel','/conteudo','/equipe','/pedidos']){
  await page.goto('/admin'+caminho);
  await expect(page.locator('h1').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),caminho).toBeLessThanOrEqual(375);
 }
});
test('sessão perde acesso quando administrador vira editor',async({page})=>{
 await login(page);
 const sql=postgres(process.env.DATABASE_URL!);
 try {
  await sql`update users set role='editor' where email=${process.env.ADMIN_EMAIL!}`;
  await page.goto('/admin/locacoes');
  await expect(page).toHaveURL(/entrar/);
 }finally{
  await sql`update users set role='admin' where email=${process.env.ADMIN_EMAIL!}`;
  await sql.end();
 }
});
