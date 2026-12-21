import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Texture, Vector3, WebGLRenderer } from 'three';

/** Cada veículo é a foto real inteira, num painel iluminado em pé no pátio. A imagem nunca é recortada nem deformada. */
export type CarroPalco = { slug: string; url: string; small: string; width: number; height: number };
type Opcoes = { carros: CarroPalco[]; modo: 'patio' | 'carro'; forte: boolean; aoPronto?: () => void; aoLento?: () => void };

const PASSO = 3.5, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

const fFoto = `uniform sampler2D uMap; uniform float uBr,uGl; varying vec2 vUv; varying vec3 vP;
void main(){ vec3 c=texture2D(uMap,vUv).rgb; float k=vUv.x*.75+vUv.y*.35-uGl; c+=(smoothstep(.0,.05,k)-smoothstep(.16,.24,k))*.05; gl_FragColor=vec4(c*uBr,1.); }`;
const fReflexo = `uniform sampler2D uMap; uniform float uBr,uRe; varying vec2 vUv; varying vec3 vP;
void main(){ vec3 c=texture2D(uMap,vUv).rgb; gl_FragColor=vec4(c*uBr,uRe*pow(1.-smoothstep(0.,.42,vUv.y),1.6)); }`;
const fCor = `uniform vec3 uCor; uniform float uBr; varying vec2 vUv; varying vec3 vP; void main(){ gl_FragColor=vec4(uCor*uBr,1.); }`;
const vW = `varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const fMuro = `uniform sampler2D uMap; uniform vec3 uLight; uniform float uDia,uVe,uFoco; varying vec2 vUv; varying vec3 vP;
vec3 am(vec2 p){ return texture2D(uMap,clamp(abs(fract(p*.5)*2.-1.),.004,.996)).rgb; }
void main(){ vec2 q=vec2(vP.x/7.4,vP.y/3.7); float k=smoothstep(-.35,.35,sin(vP.x*.83+sin(vP.y*1.3)*.9)+sin(vP.y*1.1+vP.x*.37)*.6); vec3 c=pow(mix(am(q),am(q.yx*vec2(.62,1.7)+vec2(.37,.21)),k),vec3(2.2)); c=mix(c,c*vec3(1.,.86,.22)*1.25,.72);
  float base=smoothstep(0.,.9,vP.y); vec2 e=vP.xy-uLight.xy; float luz=exp(-dot(e*vec2(1.,1.25),e*vec2(1.,1.25))*.13)*1.0+exp(-(pow(vP.x-uFoco-.4,2.)*.09+pow(vP.y-2.6,2.)*.3))*.42;
  vec3 noite=c*(luz*mix(.18,1.,base)*smoothstep(5.6,2.,vP.y)*.52+.006), dia=c*mix(.5,1.12,base); vec3 col=mix(noite,dia,uDia)*uVe; gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.); }`;
const fPiso = `uniform vec3 uLight; uniform float uDia,uVe,uFoco; varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float g=ns(vP.xz*38.)*.5+ns(vP.xz*9.)*.3+ns(vP.xz*1.7)*.35; vec2 e=vP.xz-vec2(mix(uFoco,uLight.x,.35),1.2); float luz=exp(-dot(e*vec2(1.,.8),e*vec2(1.,.8))*.075);
  vec3 asf=vec3(.040,.040,.041)*(.5+g); float seco=smoothstep(.35,.75,ns(vP.xz*.9)); vec3 noite=asf*(.07+luz*2.0*(.55+.45*seco))+vec3(.9,.66,.14)*luz*.030*(1.-seco)*(1.-smoothstep(-2.6,3.2,vP.z)*.6);
  float lx=abs(fract((vP.x+1.75)/3.5)-.5)*3.5; float faixa=(1.-smoothstep(.045,.065,abs(lx-1.75)))*smoothstep(4.4,4.3,vP.z)*smoothstep(-1.9,-1.8,vP.z)*(.45+.55*smoothstep(.3,.6,g));
  noite=mix(noite,vec3(.80,.60,.05)*(.05+luz*1.05),faixa*.8); vec3 dia=mix(vec3(.20,.195,.18)*(.7+g*.5),vec3(.82,.62,.06),faixa*.85);
  vec3 col=mix(noite,dia,uDia)*uVe; gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.); }`;

export function criarPalco(canvas: HTMLCanvasElement, op: Opcoes) {
  const { carros, modo, forte } = op, r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(new Color('#0a0a0a'), 1); r.sortObjects = true;
  const cena = new Scene(), cam = new PerspectiveCamera(30, 1, 2, 90), grupo = new Group(); cena.add(grupo);
  const u = { uLight: { value: new Vector3(3, 2.4, 3.6) }, uDia: { value: 0 }, uVe: { value: 0 }, uFoco: { value: 0 } };
  const lixo: { dispose(): void }[] = [r]; const guarda = <A extends { dispose(): void }>(x: A) => (lixo.push(x), x);

  const tex = (url: string, mip = true) => { const t = guarda(new Texture()); t.colorSpace = NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.anisotropy = mip ? Math.min(8, r.capabilities.getMaxAnisotropy()) : 1;
    const img = new Image(); img.decoding = 'async'; const ok = new Promise<void>((s, n) => { img.onload = () => img.decode().catch(() => {}).then(() => { t.image = img; t.needsUpdate = true; s(); }); img.onerror = () => n(new Error(url)); }); img.src = url; return { t, ok }; };

  // cenário: o muro amarelo do pátio e o piso
  const muroT = tex(new URL('muro.webp', new URL(process.env.NEXT_PUBLIC_HOMOLOG === '1' ? './' : '/', document.baseURI)).href);
  const plano = (w: number, h: number, frag: string, extra = {}) => new Mesh(guarda(new PlaneGeometry(w, h)), guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: frag, uniforms: { ...u, ...extra } })));
  const larg = modo === 'carro' ? 60 : carros.length * PASSO + 90;
  const muro = plano(larg, 24, fMuro, { uMap: { value: muroT.t } }); muro.position.set(larg / 2 - 30, 12, -2.6); grupo.add(muro);
  const piso = plano(larg, 40, fPiso); piso.rotation.x = -Math.PI / 2; piso.position.set(larg / 2 - 30, 0, 17.4); grupo.add(piso);

  // sombra de contato
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; { const g = sc.getContext('2d')!; const q = g.createRadialGradient(128, 128, 10, 128, 128, 124); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.55, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.scale(1, .25); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
  const sombraT = guarda(new CanvasTexture(sc)), sombraM = guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; void main(){ gl_FragColor=vec4(0.,0.,0.,texture2D(uMap,vUv).a); }', uniforms: { uMap: { value: sombraT } }, transparent: true, depthWrite: false }));
  const sombraG = guarda(new PlaneGeometry(1, 1));

  // painéis com a foto real de cada veículo
  type Item = { g: Group; m: ShaderMaterial; re: ShaderMaterial; lu: ShaderMaterial; mo: ShaderMaterial; w: number; h: number; ver: number; pronto: boolean; carregar(): Promise<void> };
  const plG = guarda(new PlaneGeometry(1, 1)), cxG = guarda(new BoxGeometry(1, 1, 1)), BASE = .12;
  const monta = (c: CarroPalco, i: number): Item => {
    const deitada = c.width > c.height, h = deitada ? 3.3 * c.height / c.width : 3.3, w = h * c.width / c.height, g = new Group(); let a: ReturnType<typeof tex> | null = null;
    const mapa = { value: null as Texture | null }, uBr = { value: 0 }, cor = (hex: string) => guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: fCor, uniforms: { uCor: { value: new Color(hex).convertLinearToSRGB() }, uBr: { value: 0 } } }));
    const m = guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: fFoto, uniforms: { uMap: mapa, uBr, uGl: { value: -1 } } }));
    const re = guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: fReflexo, transparent: true, depthWrite: false, depthTest: false, side: DoubleSide, uniforms: { uMap: mapa, uBr, uRe: { value: 0 } } }));
    const mo = cor('#1b1b1c'), lu = cor('#f3d02a');
    const foto = new Mesh(plG, m), espelho = new Mesh(plG, re), moldura = new Mesh(cxG, mo), luz = new Mesh(cxG, lu), so = new Mesh(sombraG, sombraM);
    foto.scale.set(w, h, 1); foto.position.set(0, BASE + h / 2, .085); espelho.scale.set(w, -h, 1); espelho.position.set(0, -BASE - h / 2, .085); espelho.renderOrder = 2;
    moldura.scale.set(w + .1, h + .1, .12); moldura.position.set(0, BASE + h / 2, 0); luz.scale.set(w + .1, .035, .15); luz.position.set(0, .03, 0); so.rotation.x = -Math.PI / 2; so.scale.set(w * 1.25, 1.5, 1); so.position.set(0, .006, -.1); so.renderOrder = 1; [foto, moldura, luz].forEach(k => { k.renderOrder = 10; });
    g.add(so, espelho, moldura, luz, foto); g.visible = false; grupo.add(g);
    const it: Item = { g, m, re, lu, mo, w, h, ver: 0, pronto: false, async carregar() { if (a) return; a = tex(modo === 'carro' || i < percurso ? c.url : c.small); await a.ok; mapa.value = a.t; r.initTexture(a.t); it.pronto = true; } };
    return it;
  };
  const percurso = modo === 'patio' ? Math.min(carros.length, forte ? 9 : 7) : 1, itens = carros.map(monta);

  // bandeirinhas do pátio, que balançam quando o cursor passa
  const passoB = .36, nB = modo === 'patio' ? Math.floor((carros.length * PASSO + 26) / passoB) : 60, bg = guarda(new BufferGeometry()); bg.setAttribute('position', new BufferAttribute(new Float32Array([-.12, 0, 0, .12, 0, 0, 0, -.3, 0]), 3));
  const uB = { ...u, uT: { value: 0 }, uP: { value: new Vector3(0, 0, 0) } };
  const bandM = guarda(new ShaderMaterial({ side: DoubleSide, uniforms: uB, vertexShader: `attribute vec3 cor; uniform float uT; uniform vec3 uP; varying vec3 vC; varying vec3 vP; void main(){ vC=cor; vec3 o=instanceMatrix[3].xyz; float k=exp(-abs(o.x-uP.x)*.8)*uP.z; float a=sin(uT*1.7+o.x*2.3)*.22+k*2.2, b=sin(uT*1.1+o.x*1.7)*.35; vec3 p=position; float y=p.y; p.y=y*cos(a); p.z=-y*sin(a); p.x=p.x*cos(b); vec4 w=modelMatrix*vec4(o+p,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uLight; uniform float uDia,uVe,uFoco; varying vec3 vC; varying vec3 vP; void main(){ vec2 e=vP.xy-uLight.xy; float l=exp(-dot(e,e)*.09)+exp(-pow(vP.x-uFoco,2.)*.05)*.35; gl_FragColor=vec4(pow(vC*mix(.03+l*.9,1.,uDia)*uVe,vec3(1./2.2)),1.); }` }));
  const band = new InstancedMesh(bg, bandM, nB); { const m = new Matrix4(), cor = new Float32Array(nB * 3), pal = ['#0c7a40', '#f2f0e6', '#141311'].map(c => new Color(c)); for (let i = 0; i < nB; i++) { const x = -12 + i * passoB, t = ((x + 60) % 6.4) / 6.4; m.setPosition(x, 4.75 - Math.sin(t * Math.PI) * .6, -1.7 + Math.sin(x * .3) * .25); band.setMatrixAt(i, m); pal[i % 3].toArray(cor, i * 3); } bg.setAttribute('cor', new InstancedBufferAttribute(cor, 3)); } band.frustumCulled = false; grupo.add(band);

  // poeira na luz, que se afasta do cursor
  const nP = forte ? 420 : 180, pp = new Float32Array(nP * 3), ps = new Float32Array(nP); for (let i = 0; i < nP; i++) { pp[i*3] = Math.random() * 14; pp[i*3+1] = Math.random() * 5; pp[i*3+2] = Math.random() * 6 - 1.6; ps[i] = Math.random(); }
  const pg = guarda(new BufferGeometry()); pg.setAttribute('position', new BufferAttribute(pp, 3)); pg.setAttribute('s', new BufferAttribute(ps, 1));
  const uD = { ...u, uT: uB.uT, uCx: { value: 0 }, uM: { value: new Vector3() }, uPx: { value: 1 } };
  const po = new Points(pg, guarda(new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: uD, vertexShader: `attribute float s; uniform float uT,uCx,uPx; uniform vec3 uM,uLight; varying float vA; void main(){ vec3 p=position; p.x=mod(p.x+uT*(.05+s*.08)-uCx,14.)-7.+uCx; p.y=mod(p.y+sin(uT*.3+s*40.)*.12+uT*.03*s,5.); vec2 e=p.xy-uM.xy; float d=length(e); p.xy+=e/(d+.001)*exp(-d*d*1.4)*.75; p.z+=exp(-d*d*1.4)*.5; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float l=exp(-dot(p.xy-uLight.xy,p.xy-uLight.xy)*.16); vA=(.10+l*.9)*(.35+.65*s); gl_PointSize=uPx*(1.4+s*2.8)*7./-v.z; }`,
    fragmentShader: `uniform float uDia,uVe; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.88,.6),smoothstep(.5,.0,d)*vA*.6*(1.-uDia)*uVe); }` }))); po.frustumCulled = false; po.renderOrder = 6; cena.add(po);

  // no fim do percurso, todos os veículos formam um grande mural
  let W = 1, H = 1, asp = 1, dpr = 1, prog = 0, p = 0, dia = 0, tempo = 0, entrada = 0, vivo = true, visivel = true, raf = 0, px = 0, py = 0, mx = 0, my = 0, vento = 0, giro = 0, giroA = 0, lento = .016, amostras = 0, ult = 0, camX = 0, fila = 0, pontoNdc = new Vector3();
  const TAN = Math.tan(cam.fov * Math.PI / 360), CX = 1.16, CY = 1.5, centro = (percurso - 1) * PASSO + 9; let col = 10, lin = 3, vagas: { x: number; y: number; z: number; ry: number; s: number }[] = [];
  const arruma = () => { const n = Math.min(itens.length, 40); col = asp < .7 ? 5 : asp < 1.2 ? 6 : 10; lin = Math.ceil(n / col); vagas = itens.slice(0, n).map((it, i) => { const l = Math.floor(i / col), c = i % col, nl = Math.min(col, n - l * col), k = c - (nl - 1) / 2; const s = Math.min(1.04 / it.w, 1.39 / it.h); return { x: centro + k * CX, y: .3 + (lin - 1 - l) * CY + (1.39 - it.h * s) / 2, z: .5 + k * k * (asp < 1.2 ? 0 : .035), ry: asp < 1.2 ? 0 : -k * .055, s }; }); };
  const zona = { c: .585, h: .46 };
  const tamanho = () => { const b = canvas.parentElement!.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); asp = W / H; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = asp; cam.updateProjectionMatrix(); uD.uPx.value = dpr * H / 700; arruma();
    // no celular, a foto da abertura ocupa só o espaço livre entre o texto e os botões
    const tela = canvas.parentElement!, t = tela.querySelector<HTMLElement>('.abre p'), bs = tela.querySelector<HTMLElement>('.abre .bts'), bloco = tela.querySelector<HTMLElement>('.abre'); if (t && bs && bloco) { const y0 = bloco.offsetTop + t.offsetTop + t.offsetHeight + 16, y1 = bloco.offsetTop + bs.offsetTop - 26; if (y1 - y0 > 80) { zona.h = (y1 - y0) / H; zona.c = (y0 + y1) / 2 / H; } } };
  dpr = Math.min(devicePixelRatio || 1, forte ? 2 : 1.5); const ro = new ResizeObserver(tamanho); ro.observe(canvas.parentElement!); tamanho();
  const io = new IntersectionObserver(e => { visivel = e[0].isIntersecting; }); io.observe(canvas);

  const passo = (dt: number) => {
    tempo += dt; uB.uT.value = tempo; entrada = Math.min(1, entrada + dt / 1.5); p = damp(p, prog, 5.5, dt); mx = damp(mx, px, 5, dt); my = damp(my, py, 5, dt); vento = damp(vento, 0, 1.6, dt); giro = damp(giro, giroA, 6, dt);
    const port = asp < 1, patio = modo === 'patio', seg = percurso - 1;
    let q = clamp((p - .10) / .70) * seg; const base = Math.floor(q); q = Math.min(seg, base + ss(.14, .86, q - base));
    const fimT = patio ? ss(.82, .96, p) : 0, abre = patio ? 1 - ss(0, .09, p) : 0; dia = damp(dia, patio ? ss(.83, .94, p) : 0, 6, dt); u.uDia.value = dia;
    const xw = q * PASSO; camX = xw + (centro - xw) * fimT;
    const d0 = port ? Math.max(3.3 / .78 * .75 / (2 * TAN * asp), patio ? 9 : 9.8) : patio ? 8.9 : 8.6, dF = Math.max((col * CX + .5) / (2 * TAN * asp), lin * CY / (port ? .6 : .58) / (2 * TAN)) + .8, d = d0 + (dF - d0) * fimT + abre * (port ? Math.max(0, 3.6 / zona.h / (2 * TAN) - d0) : .5);
    const alvo = 1.72 + (.3 + lin * CY / 2 - 1.72) * fimT; cam.position.set(camX + mx * .55, alvo + .22 + my * .22, d); cam.lookAt(camX + mx * .08, alvo, 0);
    const ox = (port ? 0 : patio ? -.2 : -.17) * (1 - fimT), oy = (port ? (patio ? .085 + (.5 - zona.c - .085) * abre : .075) : .0) * (1 - fimT) - (port ? .085 : .125) * fimT; cam.setViewOffset(W, H, ox * W, oy * H, W, H);
    const lx = camX + (port ? 0 : .3) + mx * 3 + Math.sin(tempo * .35) * .4; u.uLight.value.set(lx, 2.3 + my * 1.3, 2.7); u.uFoco.value = camX; u.uVe.value = ss(0, .5, entrada); band.position.y = (port ? 2.9 + abre * 2 : .75) + fimT * 9;
    pontoNdc.set(camX + mx * 3.4 * Math.max(.6, asp) * .62 + (port ? 0 : .9), 1.4 + my * 1.6, 0); uD.uM.value.copy(pontoNdc); uD.uCx.value = camX; uB.uP.value.set(pontoNdc.x, 0, vento);
    const pisca = entrada < .42 ? 0 : entrada < .47 ? .7 : entrada < .53 ? .12 : ss(.53, .8, entrada);
    itens.forEach((it, i) => {
      const f = i - q, v = vagas[i], longe = Math.abs(f), perto = longe < 2.3; if ((perto && i < percurso || i < 2) && !it.pronto) void it.carregar().catch(() => {});
      if (v && p > .3 && !it.pronto && fila < 3) { fila++; void it.carregar().catch(() => {}).finally(() => fila--); }
      const e = v ? ss(0, 1, clamp(fimT * 1.35 - (i % col) / col * .35)) : 0, some = it.pronto && (i < percurso && perto || !!v && fimT > .01); it.ver = damp(it.ver, some ? 1 : 0, 6, dt); it.g.visible = it.pronto && it.ver > .01; if (!it.g.visible) return;
      let x0 = xw + f * PASSO; const k = clamp(f, -1, 1), a = Math.abs(k), ry0 = -k * .8 + (mx * .1 + giro) * (1 - a), z0 = -a * 1.15;
      const vem = i < percurso ? 1 : ss(0, 1, e), cabe = port && it.w > it.h ? 2.6 / it.w : 1; if (!port && k < 0) x0 -= a * 3.6; const x = i < percurso ? x0 + ((v?.x ?? x0) - x0) * e : v!.x, y = (v?.y ?? 0) * e + (1 - vem) * 1.2, z = (i < percurso ? z0 * (1 - e) : 0) + (v?.z ?? 0) * e, s0 = i < percurso ? cabe : (v?.s ?? 1), s = (s0 + ((v?.s ?? 1) - s0) * e) * (i < percurso ? 1 : .6 + .4 * vem);
      it.g.position.set(x, y, z); it.g.rotation.y = (i < percurso ? ry0 * (1 - e) : 0) + (v?.ry ?? 0) * e; it.g.scale.setScalar(s);
      // o painel ao lado do texto fica quase apagado, para a leitura não competir com a foto
      const lado = k < 0 && !port ? .05 : .3, brilho = (1 + (lado - 1) * ss(0, .85, a)) * (1 - e) + e, on = i === 0 && patio ? pisca * (1 - e) + e : ss(0, .6, entrada), br = brilho * on * it.ver * (i < percurso ? 1 : vem);
      it.m.uniforms.uBr.value = br; it.re.uniforms.uRe.value = .34 * (1 - e) * (1 - a * .6); it.lu.uniforms.uBr.value = br * (.35 + .65 * (1 - a)); it.mo.uniforms.uBr.value = .25 + br * .75; it.m.uniforms.uGl.value = mx * .5 + it.g.rotation.y * 1.2 + .25;
      it.g.children[0].visible = it.g.children[1].visible = it.g.children[3].visible = e < .6;
    });
    r.render(cena, cam);
  };
  const laco = (t: number) => { if (!vivo) return; raf = requestAnimationFrame(laco); const bruto = (t - ult) / 1000, dt = Math.min(.05, bruto); ult = t; if (!visivel || document.hidden) return; passo(dt);
    if (bruto < .3) { lento = lento * .96 + bruto * .04; if (++amostras > 60 && lento > .025) { if (dpr > .75) { dpr *= .8; tamanho(); amostras = 0; lento = .016; } else if (lento > .07 && op.aoLento) { vivo = false; cancelAnimationFrame(raf); op.aoLento(); } } } };
  const mover = (e: PointerEvent) => { const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; if (e.pointerType === 'mouse') { vento = Math.min(1, vento + Math.abs(x - px) * 1.4); px = x; py = y; } };
  let ax: number | null = null; const desce = (e: PointerEvent) => { if (modo === 'carro' || e.pointerType !== 'mouse') ax = e.clientX; }, arrasta = (e: PointerEvent) => { if (ax === null) return; const dx = (e.clientX - ax) / W; if (modo === 'carro') giroA = clamp(dx * 1.4, -.6, .6); else px = clamp(dx * 2.4, -1, 1); vento = .8; }, solta = () => { ax = null; giroA = 0; };
  addEventListener('pointermove', mover, { passive: true }); canvas.addEventListener('pointerdown', desce); addEventListener('pointermove', arrasta, { passive: true }); addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  Promise.all([muroT.ok, itens[0]?.carregar()]).then(() => { if (!vivo) return; op.aoPronto?.(); raf = requestAnimationFrame(t => { ult = t; laco(t); }); }).catch(() => {});

  return {
    progresso(v: number) { prog = v; }, percurso, passo, pausar() { cancelAnimationFrame(raf); vivo = false; }, pular(v: number) { prog = p = v; entrada = 1; for (let i = 0; i < 40; i++) passo(.05); }, itens,
    girar(v: number) { giroA = v; },
    destruir() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', mover); removeEventListener('pointermove', arrasta); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta); canvas.removeEventListener('pointerdown', desce); lixo.reverse().forEach(x => x.dispose()); }
  };
}
export type Palco = ReturnType<typeof criarPalco>;
