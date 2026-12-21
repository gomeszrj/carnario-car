/** Diz se o aparelho aguenta o 3D, antes de baixar qualquer código do 3D. */
export function podeWebGL(forcar = false) {
  try {
    const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !forcar }); if (!g) return false; if (forcar) return true;
    // sem placa de vídeo o desenho cai no processador e trava a página: melhor a versão leve
    const i = g.getExtension('WEBGL_debug_renderer_info'), nome = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(nome);
  } catch { return false; }
}

