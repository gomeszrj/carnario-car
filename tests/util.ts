import { expect, type Locator, type Page } from '@playwright/test';
export const EMAIL = process.env.TESTE_EMAIL!, SENHA = process.env.TESTE_SENHA!;
export const PAGS = ['/', '/estoque', '/categoria/hatch', '/veiculo/clio-2015', '/veiculo/fusca-1977', '/aluguel', '/vender-meu-carro', '/sobre', '/contato', '/perguntas-frequentes', '/privacidade', '/nao-existe'];
export const entrar = async (p: Page, e = EMAIL, s = SENHA) => { await p.goto('/admin/entrar'); await p.getByLabel('E-mail').fill(e); await p.getByLabel('Senha').fill(s); await p.getByRole('button', { name: 'Entrar' }).click(); };
export const dentro = async (p: Page, e = EMAIL, s = SENHA) => { await entrar(p, e, s); await p.waitForURL(/\/admin$/); };
export const vigia = (p: Page) => { const l: string[] = []; p.on('pageerror', e => l.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|409|422|503|Failed to load resource/.test(m.text())) l.push(m.text()); }); return l; };
export const contato = async (p: Page | Locator, nome = 'Cliente Teste', fone = '21999990000') => { await p.getByLabel('Seu nome').last().fill(nome); await p.getByLabel('Telefone com DDD').last().fill(fone); await p.getByRole('checkbox', { name: /Autorizo/ }).last().check(); };
export const espera = (p: Page) => p.waitForTimeout(1700); // tempo mínimo que o servidor exige de uma pessoa
export { expect };
