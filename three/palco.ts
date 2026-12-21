import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Sprite, SpriteMaterial, Texture, Vector2, Vector3, WebGLRenderer } from 'three';

/** Cada carro é a foto real recortada, com relevo calculado a partir da profundidade da própria foto. */
export type CarroPalco = { slug: string; url: string; depth: string | null; width: number; height: number; category: string };
type Opcoes = { carros: CarroPalco[]; modo: 'patio' | 'carro'; forte: boolean; aoPronto?: () => void; aoLento?: () => void };

const ALTURA: Record<string, number> = { hatch: 1.62, sedan: 1.6, '4x4': 1.95, minivan: 1.78, 'picape-e-carga': 1.6 };
const PASSO = 5.1, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

const vCar = `uniform sampler2D uDepth; uniform float uRel; varying vec2 vUv; varying vec3 vP;
void main(){ vUv=uv; vec3 p=position; p.z+=(texture2D(uDepth,uv).r-.55)*uRel; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const fCar = `uniform sampler2D uMap,uDepth; uniform vec3 uLight; uniform float uDia,uVe,uVarre,uAlfa; uniform vec2 uTx; varying vec2 vUv; varying vec3 vP;
void main(){
  vec4 t=texture2D(uMap,vUv); if(t.a<.01) discard;
  float d=texture2D(uDepth,vUv).r, dx=texture2D(uDepth,vUv+vec2(uTx.x,0.)).r-texture2D(uDepth,vUv-vec2(uTx.x,0.)).r, dy=texture2D(uDepth,vUv+vec2(0.,uTx.y)).r-texture2D(uDepth,vUv-vec2(0.,uTx.y)).r;
  vec3 n=normalize(vec3(-dx*2.6,-dy*2.1,1.)), L=uLight-vP; float dist=length(L); L/=dist;
  vec3 V=normalize(cameraPosition-vP); float dif=max(dot(n,L),0.), sp=pow(max(dot(reflect(-L,n),V),0.),22.), at=1./(1.+dist*dist*.035);
  vec3 c=pow(t.rgb,vec3(2.2)); float lum=dot(c,vec3(.3,.6,.1));
  float varre=exp(-pow((vUv.x-uVarre)*3.2,2.))*1.7*step(uVarre,1.6);
  vec3 noite=c*(vec3(.075,.08,.095)+vec3(1.,.93,.8)*(dif*at*3.1+varre))+sp*at*(.25+lum)*vec3(1.,.95,.85)*.75;
  vec3 col=mix(noite,c*1.04+sp*lum*.12,uDia)*uVe;
  col=pow(col/(1.+col*.12*(1.-uDia)),vec3(1./2.2)); float a=t.a*uAlfa;
  gl_FragColor=vec4(col,a);
}`;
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
  float lx=abs(fract((vP.x+2.55)/5.1)-.5)*5.1; float faixa=(1.-smoothstep(.045,.065,abs(lx-2.55+.0)))*smoothstep(4.4,4.3,vP.z)*smoothstep(-1.9,-1.8,vP.z)*(.45+.55*smoothstep(.3,.6,g));
  noite=mix(noite,vec3(.80,.60,.05)*(.05+luz*1.05),faixa*.8); vec3 dia=mix(vec3(.20,.195,.18)*(.7+g*.5),vec3(.82,.62,.06),faixa*.85);
  vec3 col=mix(noite,dia,uDia)*uVe; gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.); }`;

export function criarPalco(canvas: HTMLCanvasElement, op: Opcoes) {
  const { carros, modo, forte } = op, r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(new Color('#0a0a0a'), 1); r.sortObjects = true;
  const cena = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 120), grupo = new Group(); cena.add(grupo);
  const u = { uLight: { value: new Vector3(3, 2.4, 3.6) }, uDia: { value: 0 }, uVe: { value: 0 }, uFoco: { value: 0 } };
  const lixo: { dispose(): void }[] = [r]; const guarda = <A extends { dispose(): void }>(x: A) => (lixo.push(x), x);

  const tex = (url: string, mip = true) => { const t = guarda(new Texture()); t.colorSpace = NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.anisotropy = mip ? 4 : 1;
    const img = new Image(); img.decoding = 'async'; const ok = new Promise<void>((s, n) => { img.onload = () => img.decode().catch(() => {}).then(() => { t.image = img; t.needsUpdate = true; s(); }); img.onerror = () => n(new Error(url)); }); img.src = url; return { t, ok }; };

  // cenário: o muro amarelo do pátio e o piso
  const muroT = tex(new URL('muro.webp', new URL(process.env.NEXT_PUBLIC_HOMOLOG === '1' ? './' : '/', document.baseURI)).href);
  const plano = (w: number, h: number, frag: string, extra = {}) => new Mesh(guarda(new PlaneGeometry(w, h)), guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: frag, uniforms: { ...u, ...extra } })));
  const larg = modo === 'carro' ? 60 : carros.length * PASSO + 90;
  const muro = plano(larg, 14, fMuro, { uMap: { value: muroT.t } }); muro.position.set(larg / 2 - 30, 7, -2.6); grupo.add(muro);
  const piso = plano(larg, 40, fPiso); piso.rotation.x = -Math.PI / 2; piso.position.set(larg / 2 - 30, 0, 17.4); grupo.add(piso);

  // sombra de contato
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; { const g = sc.getContext('2d')!; const q = g.createRadialGradient(128, 128, 10, 128, 128, 124); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.55, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.scale(1, .25); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
  const sombraT = guarda(new CanvasTexture(sc)), sombraM = guarda(new ShaderMaterial({ vertexShader: vW, fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; void main(){ gl_FragColor=vec4(0.,0.,0.,texture2D(uMap,vUv).a); }', uniforms: { uMap: { value: sombraT } }, transparent: true, depthWrite: false }));
  const sombraG = guarda(new PlaneGeometry(1, 1));

  // recorte enviado pelo painel, sem mapa de profundidade: entra no pátio como imagem plana
  const pc = document.createElement('canvas'); pc.width = pc.height = 2; { const g = pc.getContext('2d')!; g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, 2, 2); } const planaT = guarda(new CanvasTexture(pc)); planaT.colorSpace = NoColorSpace;

  type Item = { g: Group; m: ShaderMaterial; w: number; h: number; x: number; z: number; yaw: number; ver: number; pronto: boolean; carregar(): Promise<void> };
  const geo = guarda(new PlaneGeometry(1, 1, forte ? 90 : 56, forte ? 70 : 42)); geo.translate(0, .5, 0);
  const monta = (c: CarroPalco, x: number, z: number): Item => {
    const h = ALTURA[c.category] ?? 1.6, w = h * c.width / c.height, g = new Group(); g.position.set(x, 0, z); let a: ReturnType<typeof tex> | null = null;
    const mk = () => guarda(new ShaderMaterial({ vertexShader: vCar, fragmentShader: fCar, transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...u, uMap: { value: null }, uDepth: { value: null }, uRel: { value: .62 }, uTx: { value: new Vector2(1 / 34, 1 / 28) }, uVarre: { value: 9 }, uAlfa: { value: 0 } } }));
    const m = mk(), car = new Mesh(geo, m); car.scale.set(w, h, 1); car.position.y = -.02; car.frustumCulled = false;
    const s = new Mesh(sombraG, sombraM); s.rotation.x = -Math.PI / 2; s.scale.set(w * 1.2, 4.2, 1); s.position.set(0, .006, -.75); const s2 = new Mesh(sombraG, sombraM); s2.rotation.x = -Math.PI / 2; s2.scale.set(w * 1.02, 1.5, 1); s2.position.set(0, .008, -.05); s.renderOrder = s2.renderOrder = 1; g.add(s, s2, car); g.visible = false; grupo.add(g);
    const it: Item = { g, m, w, h, x, z, yaw: 0, ver: 0, pronto: false, async carregar() { if (a) return; a = tex(c.url); const b = c.depth ? tex(c.depth, false) : { t: planaT, ok: Promise.resolve() }; if (!c.depth) m.uniforms.uRel.value = 0; await Promise.all([a.ok, b.ok]); m.uniforms.uMap.value = a.t; m.uniforms.uDepth.value = b.t; r.initTexture(a.t); it.pronto = true; g.visible = true; } };
    return it;
  };
  const itens = carros.map((c, i) => monta(c, i * PASSO, i % 2 && modo === 'patio' ? .55 : 0));

  // faróis do primeiro carro
  const gl = document.createElement('canvas'); gl.width = gl.height = 128; { const g = gl.getContext('2d')!, q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,250,235,1)'); q.addColorStop(.12, 'rgba(255,238,200,.75)'); q.addColorStop(.4, 'rgba(255,215,140,.18)'); q.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  const glT = guarda(new CanvasTexture(gl)), farois: Sprite[] = [];
  if (carros[0]?.slug === 'clio-2015') for (const [px, py, s] of [[.43, .43, 1.5], [.905, .55, .95]]) { const f = new Sprite(guarda(new SpriteMaterial({ map: glT, blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }))); f.userData.s = s; f.position.set((px - .5) * itens[0].w, py * itens[0].h, .5); f.renderOrder = 200; itens[0].g.add(f); farois.push(f); }

  // bandeirinhas do pátio, que balançam quando o cursor passa
  const passoB = .36, nB = modo === 'patio' ? Math.floor((carros.length * PASSO + 26) / passoB) : 60, bg = guarda(new BufferGeometry()); bg.setAttribute('position', new BufferAttribute(new Float32Array([-.12, 0, 0, .12, 0, 0, 0, -.3, 0]), 3));
  const uB = { ...u, uT: { value: 0 }, uP: { value: new Vector3(0, 0, 0) } };
  const bandM = guarda(new ShaderMaterial({ side: DoubleSide, uniforms: uB, vertexShader: `attribute vec3 cor; uniform float uT; uniform vec3 uP; varying vec3 vC; varying vec3 vP; void main(){ vC=cor; vec3 o=instanceMatrix[3].xyz; float k=exp(-abs(o.x-uP.x)*.8)*uP.z; float a=sin(uT*1.7+o.x*2.3)*.22+k*2.2, b=sin(uT*1.1+o.x*1.7)*.35; vec3 p=position; float y=p.y; p.y=y*cos(a); p.z=-y*sin(a); p.x=p.x*cos(b); vec4 w=modelMatrix*vec4(o+p,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uLight; uniform float uDia,uVe,uFoco; varying vec3 vC; varying vec3 vP; void main(){ vec2 e=vP.xy-uLight.xy; float l=exp(-dot(e,e)*.09)+exp(-pow(vP.x-uFoco,2.)*.05)*.35; gl_FragColor=vec4(pow(vC*mix(.03+l*.9,1.,uDia)*uVe,vec3(1./2.2)),1.); }` }));
  const band = new InstancedMesh(bg, bandM, nB); { const m = new Matrix4(), cor = new Float32Array(nB * 3), pal = ['#0c7a40', '#f2f0e6', '#141311'].map(c => new Color(c)); for (let i = 0; i < nB; i++) { const x = -12 + i * passoB, t = ((x + 60) % 6.4) / 6.4; m.setPosition(x, 4.15 - Math.sin(t * Math.PI) * .6, -1.7 + Math.sin(x * .3) * .25); band.setMatrixAt(i, m); pal[i % 3].toArray(cor, i * 3); } bg.setAttribute('cor', new InstancedBufferAttribute(cor, 3)); } band.frustumCulled = false; grupo.add(band);

  // poeira na luz, que se afasta do cursor
  const nP = forte ? 420 : 180, pp = new Float32Array(nP * 3), ps = new Float32Array(nP); for (let i = 0; i < nP; i++) { pp[i*3] = Math.random() * 14; pp[i*3+1] = Math.random() * 5; pp[i*3+2] = Math.random() * 6 - 1.6; ps[i] = Math.random(); }
  const pg = guarda(new BufferGeometry()); pg.setAttribute('position', new BufferAttribute(pp, 3)); pg.setAttribute('s', new BufferAttribute(ps, 1));
  const uD = { ...u, uT: uB.uT, uCx: { value: 0 }, uM: { value: new Vector3() }, uPx: { value: 1 } };
  const po = new Points(pg, guarda(new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: uD, vertexShader: `attribute float s; uniform float uT,uCx,uPx; uniform vec3 uM,uLight; varying float vA; void main(){ vec3 p=position; p.x=mod(p.x+uT*(.05+s*.08)-uCx,14.)-7.+uCx; p.y=mod(p.y+sin(uT*.3+s*40.)*.12+uT*.03*s,5.); vec2 e=p.xy-uM.xy; float d=length(e); p.xy+=e/(d+.001)*exp(-d*d*1.4)*.75; p.z+=exp(-d*d*1.4)*.5; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float l=exp(-dot(p.xy-uLight.xy,p.xy-uLight.xy)*.16); vA=(.10+l*.9)*(.35+.65*s); gl_PointSize=uPx*(1.4+s*2.8)*7./-v.z; }`,
    fragmentShader: `uniform float uDia,uVe; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.88,.6),smoothstep(.5,.0,d)*vA*.6*(1.-uDia)*uVe); }` }))); po.frustumCulled = false; po.renderOrder = 6; cena.add(po);

  // foto de família: todos os carros juntos no fim do percurso
  const familia: { it: Item; x: number; z: number; i: number }[] = [], fim = Math.max(0, carros.length - 1) * PASSO;
  let W = 1, H = 1, asp = 1, dpr = 1, prog = 0, p = 0, dia = 0, tempo = 0, entrada = 0, vivo = true, visivel = true, raf = 0, px = 0, py = 0, mx = 0, my = 0, vento = 0, giro = 0, giroA = 0, lento = .016, amostras = 0, ult = 0, camX = 0, fila = 0, pontoNdc = new Vector3();
  const percurso = modo === 'patio' ? Math.min(carros.length, forte ? 9 : 7) : 1;
  const arruma = () => { familia.length = 0; if (modo !== 'patio') return; const col = asp < 1 ? 4 : 9, n = Math.min(carros.length, asp < 1 ? 16 : 25), cx = (percurso - 1) * PASSO + 16; for (let i = 0; i < n; i++) { const l = Math.floor(i / col), c = i % col, nl = Math.min(col, n - l * col); familia.push({ it: itens[i], x: cx + (c - (nl - 1) / 2) * 2.15 + (l % 2 ? .55 : -.4), z: -1 + l * (asp < 1 ? 2 : 1.9), i }); } };
  const tamanho = () => { const b = canvas.parentElement!.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); asp = W / H; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = asp; cam.updateProjectionMatrix(); uD.uPx.value = dpr * H / 700; arruma(); };
  dpr = Math.min(devicePixelRatio || 1, forte ? 2 : 1.5); const ro = new ResizeObserver(tamanho); ro.observe(canvas.parentElement!); tamanho();
  const io = new IntersectionObserver(e => { visivel = e[0].isIntersecting; }); io.observe(canvas);

  const passo = (dt: number) => {
    tempo += dt; uB.uT.value = tempo; entrada = Math.min(1, entrada + dt / 1.5); p = damp(p, prog, 5.5, dt); mx = damp(mx, px, 5, dt); my = damp(my, py, 5, dt); vento = damp(vento, 0, 1.6, dt); giro = damp(giro, giroA, 6, dt);
    const port = asp < 1, seg = percurso - 1, P0 = .10, P1 = .80;
    let q = clamp((p - P0) / (P1 - P0)) * seg; const base = Math.floor(q); q = Math.min(seg, base + ss(.12, .88, q - base));
    const fimT = modo === 'patio' ? ss(.82, .97, p) : 0; dia = damp(dia, modo === 'patio' ? ss(.84, .95, p) : 0, 6, dt); u.uDia.value = dia;
    const xw = q * PASSO, cx = (percurso - 1) * PASSO + 16; camX = xw + (cx - xw) * fimT;
    const larguraCarro = 2.5, dP = larguraCarro / (2 * Math.tan(cam.fov * Math.PI / 360) * asp), d0 = port ? clamp(dP * 1.08, 8, 14) : modo === 'carro' ? 6.3 : 7.7, dF = port ? 23 : Math.max(17, 21 / (2 * Math.tan(cam.fov * Math.PI / 360) * asp)), d = d0 + (dF - d0) * fimT - ss(0, .1, p) * (1 - fimT) * .5;
    const alvoY = port ? .95 : 1.05; cam.position.set(camX + mx * .75 * (1 - fimT * .4) , (port ? 3.1 : 2.75) + my * .3 + fimT * (port ? 6 : 3.6), d); cam.lookAt(camX + mx * .12, alvoY + fimT * (port ? .2 : .9), 0);
    const ox = port ? 0 : modo === 'carro' ? 0 : -.215 * (1 - fimT), oy = port ? (modo === 'carro' ? .02 : -.045 * (1 - fimT) + .06 * fimT) : .02 * (1 - fimT) - (port ? .09 : .055) * fimT; cam.setViewOffset(W, H, ox * W, oy * H, W, H);
    const lx = camX + (port ? 0 : .3) + mx * 3.2 + (modo === 'carro' ? 0 : Math.sin(tempo * .35) * .5); u.uLight.value.set(lx, 2.3 + my * 1.3, 2.7); u.uFoco.value = camX; u.uVe.value = ss(0, .55, entrada); band.position.y = (port ? 1.5 : .3) * (1 - fimT);
    pontoNdc.set(camX + mx * 3.4 * Math.max(.6, asp) * .62 + (port ? 0 : .9), 1.4 + my * 1.6, 0); uD.uM.value.copy(pontoNdc); uD.uCx.value = camX; uB.uP.value.set(pontoNdc.x, 0, vento);
    itens.forEach((it, i) => {
      const f = familia.find(f => f.i === i), e = f ? fimT : 0, longe = Math.abs(it.x - xw), perto = longe < PASSO * 1.7; if ((perto || i < 2) && !it.pronto) void it.carregar().catch(() => {});
      if (f && p > .3 && !it.pronto && fila < 2) { fila++; void it.carregar().catch(() => {}).finally(() => fila--); } it.ver = damp(it.ver, it.pronto && (perto || e > .02) ? 1 : 0, 5, dt); it.g.visible = it.pronto && it.ver > .01; if (!it.g.visible) return;
      const x = it.x + (f ? (f.x - it.x) * e : 0), z = it.z + (f ? (f.z - it.z) * e : 0); it.g.position.set(x, 0, z); it.yaw = clamp((cam.position.x - x) * .05, -.2, .2) * (1 - e) + mx * .1 + giro; it.g.rotation.y = it.yaw; const dcam = d - z; it.g.children.forEach((k, j) => { if (j < 3) k.renderOrder = j === 2 ? 100 - dcam : 1; });
      const v = i === 0 ? clamp((entrada - .25) / .75) * 2.2 - .5 : 9; it.m.uniforms.uVarre.value = v; const al = (i === 0 ? ss(.15, .6, entrada) : it.ver) * (f || fimT < .02 ? 1 : 1 - fimT); it.m.uniforms.uAlfa.value = al;
    });
    const liga = entrada < .62 ? 0 : entrada < .68 ? .8 : entrada < .72 ? .2 : 1; farois.forEach(f => { const k = liga * (1 - dia) * (1 - ss(.06, .2, p) * .4) * (1 + Math.sin(tempo * 9) * .015); (f.material as SpriteMaterial).opacity = k; f.scale.setScalar(f.userData.s * (.85 + k * .25)); });
    r.render(cena, cam);
  };
  const laco = (t: number) => { if (!vivo) return; raf = requestAnimationFrame(laco); const bruto = (t - ult) / 1000, dt = Math.min(.05, bruto); ult = t; if (!visivel || document.hidden) return; passo(dt);
    if (bruto < .3) { lento = lento * .96 + bruto * .04; if (++amostras > 60 && lento > .025) { if (dpr > .75) { dpr *= .8; tamanho(); amostras = 0; lento = .016; } else if (lento > .07 && op.aoLento) { vivo = false; cancelAnimationFrame(raf); op.aoLento(); } } } };
  const mover = (e: PointerEvent) => { const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; if (e.pointerType === 'mouse') { vento = Math.min(1, vento + Math.abs(x - px) * 1.4); px = x; py = y; } };
  let ax: number | null = null; const desce = (e: PointerEvent) => { if (modo === 'carro' || e.pointerType !== 'mouse') ax = e.clientX; }, arrasta = (e: PointerEvent) => { if (ax === null) return; const dx = (e.clientX - ax) / W; if (modo === 'carro') giroA = clamp(dx * 1.1, -.42, .42); else px = clamp(dx * 2.4, -1, 1); vento = .8; }, solta = () => { ax = null; giroA = 0; };
  addEventListener('pointermove', mover, { passive: true }); canvas.addEventListener('pointerdown', desce); addEventListener('pointermove', arrasta, { passive: true }); addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  Promise.all([muroT.ok, itens[0]?.carregar()]).then(() => { if (!vivo) return; op.aoPronto?.(); raf = requestAnimationFrame(t => { ult = t; laco(t); }); }).catch(() => {});

  return {
    progresso(v: number) { prog = v; }, percurso, passo, pausar() { cancelAnimationFrame(raf); vivo = false; }, pular(v: number) { prog = p = v; entrada = 1; for (let i = 0; i < 40; i++) passo(.05); }, itens,
    girar(v: number) { giroA = v; },
    destruir() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', mover); removeEventListener('pointermove', arrasta); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta); canvas.removeEventListener('pointerdown', desce); lixo.reverse().forEach(x => x.dispose()); }
  };
}
export type Palco = ReturnType<typeof criarPalco>;
