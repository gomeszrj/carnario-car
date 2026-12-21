// Cria um administrador ou troca a senha dele. A senha é digitada aqui e nunca fica em arquivo.
import { createInterface } from 'node:readline/promises';
import { randomBytes, scryptSync } from 'node:crypto';
import { sql } from './connect.mjs';
const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL || await rl.question('E-mail: ')).trim().toLowerCase();
const name = (process.env.ADMIN_NAME || await rl.question('Nome: ')).trim();
const pass = process.env.ADMIN_PASSWORD || await rl.question('Senha (mínimo 10 caracteres): '); rl.close();
if (pass.length < 10 || !email.includes('@') || !name) { console.error('Informe e-mail, nome e senha com pelo menos 10 caracteres.'); process.exit(1); }
const salt = randomBytes(16).toString('hex'), hash = `scrypt$${salt}$${scryptSync(pass, salt, 64).toString('hex')}`;
const [u] = await sql`insert into users ${sql({ email, name, password_hash: hash, role: 'admin' })} on conflict (email) do update set password_hash = excluded.password_hash, role = 'admin', active = true returning id`;
await sql`delete from sessions where user_id = ${u.id}`;
console.log(`Administrador pronto: ${email}`); await sql.end();
