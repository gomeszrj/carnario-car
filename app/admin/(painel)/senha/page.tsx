import { Form } from '@/components/adm';
import { C } from '@/components/adm-base';
import { trocarSenha } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
export default async function P() { await requireUser(); return <><h1>Minha senha</h1><p className="sub" style={{ marginBottom: 20 }}>Ao trocar, os outros aparelhos são desconectados.</p><Form acao={trocarSenha} botao="Trocar senha"><C n="atual" r="Senha atual" type="password" autoComplete="current-password" required /><C n="nova" r="Nova senha (10 caracteres ou mais)" type="password" autoComplete="new-password" required /></Form></>; }
