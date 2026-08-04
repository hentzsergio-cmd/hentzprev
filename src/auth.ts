// Autenticação simples do lado do cliente (site estático).
// Apenas o hash SHA-256 das credenciais é armazenado — nunca o texto puro.
// Observação: por ser front-end estático, isso previne acessos casuais,
// mas não substitui autenticação real com backend.

const USUARIO_HASH = 'c5a62ce3fa7f6d86af0009389ccd815277691ea64da0c5c98e302bb13dd59248'
const SENHA_HASH = '5bf6ae939a3442be7f7c6b49dfdef0fb9395963e54af39b203976efccb252cc4'

const CHAVE_SESSAO = 'hentzprev.auth'

async function sha256(texto: string): Promise<string> {
  const dados = new TextEncoder().encode(texto)
  const buffer = await crypto.subtle.digest('SHA-256', dados)
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verificarCredenciais(usuario: string, senha: string): Promise<boolean> {
  const [u, s] = await Promise.all([sha256(usuario.trim().toLowerCase()), sha256(senha)])
  return u === USUARIO_HASH && s === SENHA_HASH
}

export function estaAutenticado(): boolean {
  try {
    return sessionStorage.getItem(CHAVE_SESSAO) === '1'
  } catch {
    return false
  }
}

export function marcarAutenticado(): void {
  sessionStorage.setItem(CHAVE_SESSAO, '1')
}

export function sair(): void {
  sessionStorage.removeItem(CHAVE_SESSAO)
}
