// Coordenadas em pixels da prancha de 1774 × 887. As opções são independentes.
export const paletas = {
  pele: ["#ffd6ae","#eda87b","#c6794c","#955233","#683820"],
  cabelo: ["#2d1813","#66361f","#b64d20","#d89842","#63305f"],
  olhos: ["#6f3715","#48836a","#4d88ab","#24212c"],
  camisa: ["#fffafa","#f87654","#ffca4e","#40bba1","#408fdb","#9372dd"],
  calca: ["#446366","#355a99","#ad794e","#778247","#514465","#333345"]
};
export const cortes = ["Cachos","Tranças","Liso"];
export const estaturas = ["Baixa","Média","Alta"];
export const premios = ["Sem item","Óculos","Lenço","Medalha"];
export const inicial = Object.freeze({corte:0,pele:2,estatura:1,cabelo:1,olhos:0,camisa:0,calca:0,item:0});
export function validar(d,feitas) {
  const perfil = {...inicial};
  const listas = {...paletas, corte:cortes, estatura:estaturas, item:premios.slice(0,feitas+1)};
  for (const k in perfil) {
    const n = listas[k].length;
    if (Number.isInteger(d?.[k]) && d[k]>=0 && d[k]<n) perfil[k]=d[k];
  }
  return perfil;
}
function rgb(hex) { return hex.slice(1).match(/../g).map(x=>parseInt(x,16)); }
const limitar = x => Math.min(1,Math.max(0,x));
const centros = [310,887,1460];
const olhos = [[268,351],[846,927],[1417,1500]];
export const largura = 360;
export const altura = 887;
// O mesmo quadro é usado no editor e no retrato salvo. Escala uniforme,
// com âncora no centro dos pés, sem recortar ou esticar o personagem.
export function quadroEstatura(estatura) {
  const escala = [0.84, 0.92, 1][estatura] ?? 0.92;
  return [(largura - largura*escala)/2, altura - altura*escala, largura*escala, altura*escala];
}
export function base(ctx,img,corte) {
  ctx.clearRect(0,0,largura,altura);
  ctx.drawImage(img,centros[corte]-180,0,largura,altura,0,0,largura,altura);
}
export function pintar(ctx,img,d) {
  base(ctx,img,d.corte);
  const frame=ctx.getImageData(0,0,largura,altura);
  const px=frame.data;
  const cor=Object.fromEntries(Object.entries(paletas).map(([k,p])=>[k,rgb(p[d[k]])]));
  const tons=[[1.16,1.38,1.54],[1.09,1.18,1.25],[1,1,1],[.74,.68,.64],[.51,.46,.45]][d.pele];
  const [esq,dir]=olhos[d.corte].map(x=>x-centros[d.corte]+180);
  for(let i=0;i<px.length;i+=4) {
    if(px[i+3]<4) continue;
    const x=i/4%largura,y=Math.floor(i/4/largura),dist=Math.abs(x-180);
    const r=px[i],g=px[i+1],b=px[i+2];
    const luz=.3*r+.6*g+.1*b;
    let alvo, peso=1, fator=1;
    if(y>486 && y<781 && dist<122 && g>r-4 && b>r-4 && luz<164) {
      if(!d.calca) continue;
      alvo=cor.calca;fator=luz/84;
    } else if(y>282 && y<509 && dist<120 && r-b<52 && luz>98) {
      if(!d.camisa) continue;
      alvo=cor.camisa;fator=Math.pow(luz/220,1.45);
      peso=limitar((luz-98)/48)*limitar((54-r+b)/16);
    } else if(y<790 && r>b+12 && r>g+5) {
      const raio=Math.hypot(Math.min(Math.abs(x-esq),Math.abs(x-dir)),y-176);
      if(raio<16 && g<115) {
        if(!d.olhos) continue;
        alvo=cor.olhos;fator=luz/57;peso=limitar((16-raio)/2)*limitar((raio-7)/2);
      } else {
        const cabelo=y<85 || (y<282 && (dist>90 || y<145)) ||
          (d.corte===1 && y>=265 && y<457 && dist>76 && (y<382 || dist>115));
        const mistura=cabelo ? Math.max(limitar((130-r)/38), y<78?1:0) : 0;
        if(y>778 || (y>608 && y<770)) continue;
        if(d.cabelo===1 && d.pele===2) continue;
        const protegido=(y>152 && y<196 && raio<29 && (r-b<42||luz<70))||
            (y>221 && y<249 && dist<42 && r-b<62);
        if(protegido) continue;
        for(let j=0;j<3;j++) {
          const original=px[i+j];
          const pele=original*tons[j];
          const fio=d.cabelo===1?original:cor.cabelo[j]*Math.pow(luz/62,.92);
          px[i+j]=pele+(fio-pele)*mistura;
        }
        continue;
      }
    } else continue;
    for(let j=0;j<3;j++) px[i+j]+=peso*(alvo[j]*fator-px[i+j]);
  }
  ctx.putImageData(frame,0,0);
  acessorio(ctx,d.item,esq,dir);
  if (d.estatura !== 2) {
    // Canvas cria um instantâneo da origem antes do desenho sobre si mesmo.
    ctx.save();
    ctx.globalCompositeOperation="copy";
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(ctx.canvas, ...quadroEstatura(d.estatura));
    ctx.restore();
  }
}

function acessorio(c,item,l,r) {
  c.save();
  c.lineCap="round"; c.lineJoin="round";
  c.shadowColor="#44200b66"; c.shadowBlur=4; c.shadowOffsetY=3;
  function caminho(d,cor,borda,w=2) {
    const p=new Path2D(d);
    if(cor){c.fillStyle=cor;c.fill(p)}
    if(borda){c.strokeStyle=borda;c.lineWidth=w;c.stroke(p)}
  }
  if(item===1) {
    caminho("M64 170L"+(l-33)+" 174M"+(l+33)+" 171Q180 160 "+(r-33)+" 171M"+(r+33)+" 174L296 170",null,"#39283b",6);
    for(const x of [l,r]){
      c.beginPath();c.ellipse(x,176,34,28,0,0,Math.PI*2);
      c.fillStyle="#c7eaff24";c.fill();c.strokeStyle="#38253b";c.lineWidth=6;c.stroke();
      caminho("M"+(x-23)+" 165q4 -7 14 -9",null,"#fff9",3);
    }
  }
  if(item===2){
    const g=c.createLinearGradient(130,280,205,363);
    ["#ffbb70","#ed5736","#9d261a"].forEach((v,i)=>g.addColorStop(i/2,v));
    caminho("M140 287 Q180 308 219 287 Q235 306 205 324 L180 342 148 320Q129 310 140 287",g,"#ad391c");
    caminho("M176 327Q174 350 151 374L150 355 137 351Q160 349 176 327M184 327Q203 338 217 365L201 360 196 375Z",g,"#b23720");
    caminho("M168 320Q178 314 193 322L190 339Q182 347 171 338Z","#faaa3e","#9f391a");
  }
  if(item===3){
    desenharMedalha(c,caminho);
  }
  c.restore();
}
function desenharMedalha(c,draw){
  draw("M141 294L180 370 219 294",null,"#274c88",13);
  draw("M141 294L180 370 219 294",null,"#68c8fd",4);
  const gold=c.createLinearGradient(160,343,199,391);
  gold.addColorStop(0,"#fff995");gold.addColorStop(.5,"#ffa814");gold.addColorStop(1,"#bc5a0c");
  draw("M180 347a24 24 0 1 1-.01 0",gold,"#b3610d",3);
  draw("M180 352L186 365 199 366 189 376 191 388 180 381 169 388 171 376 161 366 174 365Z","#fff4a6","#d88112");
}
