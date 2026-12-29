"use strict";
const $=id=>document.getElementById(id), canvas=$("game");
const fail=e=>{$("error").textContent="No fue posible iniciar WebGL. Prueba Chrome actualizado con aceleración gráfica. "+String(e?.message||e);$("start").textContent="No disponible";console.error(e)};
window.addEventListener("error",e=>{if(!$("intro").hidden)fail(e.error||e.message)});
(async function(){
try{
if(!window.BABYLON||!BABYLON.Engine.isSupported())throw Error("WebGL no disponible");
const B=BABYLON,V=B.Vector3,C=B.Color3, mobile=matchMedia("(pointer:coarse)").matches;
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:false,antialias:true});
engine.setHardwareScalingLevel(mobile?1.05:1);
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.73,.81,.66,1);scene.ambientColor=new C(.42,.47,.31);
scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogColor=new C(.61,.72,.53);scene.fogDensity=.013;
const camera=new B.FreeCamera("follow",new V(-7,4,-12),scene);camera.minZ=.12;camera.maxZ=200;camera.fov=.89;camera.inputs.clear();
const sun=new B.DirectionalLight("sol",new V(-.78,-1,.38),scene);sun.position=new V(36,48,-25);sun.intensity=2.15;sun.diffuse=new C(1,.91,.67);
const ambient=new B.HemisphericLight("cielo",new V(0,1,0),scene);ambient.diffuse=new C(.79,.91,.76);ambient.groundColor=new C(.33,.29,.17);ambient.intensity=.71;
const shadows=new B.ShadowGenerator(1536,sun);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadows.bias=.0015;shadows.normalBias=.025;shadows.darkness=.08;sun.shadowMinZ=1;sun.shadowMaxZ=105;sun.shadowFrustumSize=44;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.15;scene.imageProcessingConfiguration.contrast=1.20;
let seed=92712;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
const color=h=>C.FromHexString(h);
function mat(name,hex,shine=0){let m=new B.StandardMaterial(name,scene);m.diffuseColor=color(hex);m.specularColor=new C(shine,shine,shine);m.specularPower=40;return m}
function tex(name,draw,repeat=1){let t=new B.DynamicTexture(name,{width:512,height:512},scene,true);draw(t.getContext(),512);t.update(false);t.uScale=t.vScale=repeat;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;return t}
function grain(ctx,s,base,palette,num,lo,hi){ctx.fillStyle=base;ctx.fillRect(0,0,s,s);for(let i=0;i<num;i++){ctx.fillStyle=pick(palette);ctx.globalAlpha=range(.15,.78);let x=rnd()*s,y=rnd()*s,r=range(lo,hi);ctx.beginPath();ctx.ellipse(x,y,r,r*range(.35,1),rnd()*Math.PI,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
const dirt=mat("tierra húmeda","#d9c1a4");dirt.diffuseTexture=tex("detalle de suelo",(c,s)=>{grain(c,s,"#92765a",["#493e29","#bfa07a","#d9ba8e","#6c523b","#887b4e"],26000,.3,4);for(let i=0;i<100;i++){c.strokeStyle=pick(["#5f472c","#b38b56","#74563c"]);c.lineWidth=range(.5,2);let x=rnd()*s,y=rnd()*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+range(-10,10),y+range(3,17));c.stroke()}},1);
const groundMat=mat("hojarasca","#ffffff");groundMat.diffuseTexture=tex("hojarasca",(c,s)=>{grain(c,s,"#62663b",["#333c20","#6e7741","#9b8751","#b39b5c","#4b4c28","#505f2c"],20000,.5,5)},32);
// Superficies fotográficas CC0 (Poly Haven).
function surface(file,u,v){let t=new B.Texture(file,scene);t.uScale=u;t.vScale=v;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t}
groundMat.diffuseTexture=surface("suelo07.jpg",56,69);groundMat.bumpTexture=surface("suelo-bosque-normal.jpg",56,69);groundMat.bumpTexture.level=.65;groundMat.diffuseColor=new C(.92,.98,.86);
dirt.diffuseTexture=surface("suelo-via-color.jpg",4,5.2);dirt.bumpTexture=surface("suelo-via-normal.jpg",4,5.2);dirt.bumpTexture.level=.65;dirt.diffuseColor=new C(.83,.83,.72);
const bark=mat("corteza","#b1a088");bark.diffuseTexture=tex("corteza",(c,s)=>{c.fillStyle="#53402b";c.fillRect(0,0,s,s);for(let i=0;i<650;i++){let x=rnd()*s,y=rnd()*s;c.strokeStyle=pick(["#2f291d","#6b5437","#8e714b","#4c3928","#74784b"]);c.lineWidth=range(1,5);c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+range(-6,6),y+30,x+range(-7,7),y+65,x+range(-5,5),y+range(70,180));c.stroke()}},2);
const white=mat("blanco carrocería","#f5f5eb",.48),dark=mat("plástico","#242a28",.12),rubber=mat("caucho","#151915"),tread=mat("caucho relieve","#252924"),metal=mat("aluminio","#9ca9a4",.5),glass=mat("vidrio polarizado","#24434a",.65),red=mat("pilotos","#9d2520",.36),light=mat("faros","#fff4cc",.5),blue=mat("overol","#122b52",.12),lime=mat("bandas","#bcf035",.1),skin=mat("piel","#b9855d",.06),hair=mat("cabello","#4e3423"),highlight=mat("visos","#a98148"),pack=mat("mochila","#4a4d39");
const leavesMat=mat("follaje","#ffffff");leavesMat.backFaceCulling=false;leavesMat.specularColor=new C(.035,.035,.035);
const stone=mat("piedras","#7e7a65");stone.diffuseTexture=bark.diffuseTexture;
function box(n,w,h,d,m,p,parent){const a=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);a.material=m;a.position.copyFrom(p);if(parent)a.parent=parent;return a}
function sphere(n,x,y,z,m,p,parent,seg=10){const a=B.MeshBuilder.CreateSphere(n,{diameter:1,segments:seg},scene);a.scaling.set(x,y,z);a.material=m;a.position.copyFrom(p);if(parent)a.parent=parent;return a}
function cyl(n,r1,r2,len,m,p,parent,tess=12){const a=B.MeshBuilder.CreateCylinder(n,{diameterTop:r1*2,diameterBottom:r2*2,height:len,tessellation:tess},scene);a.material=m;a.position.copyFrom(p);if(parent)a.parent=parent;return a}
function link(n,a,b,r1,r2,m,parent,tess=9){let d=b.subtract(a), mesh=cyl(n,r2,r1,d.length(),m,a.add(b).scale(.5),parent,tess);mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),d.normalize(),new B.Quaternion());return mesh}
function shadowTree(a){if(a instanceof B.AbstractMesh)shadows.addShadowCaster(a,false);else a.getChildMeshes().forEach(m=>shadows.addShadowCaster(m,false))}
const roadX=z=>2.7*Math.sin(z*.044)+.95*Math.sin(z*.105);
const lake={x:25,z:34,rx:16,rz:26};
function shoreRadius(a){return 1+.075*Math.sin(3*a+.6)+.047*Math.cos(5*a-.4)+.023*Math.sin(8*a)}
function lakeD(x,z){let xx=(x-lake.x)/lake.rx,zz=(z-lake.z)/lake.rz;return Math.hypot(xx,zz)/shoreRadius(Math.atan2(zz,xx))}
function h(x,z){let wav=.42*Math.sin(x*.105)*Math.sin(z*.08)+.19*Math.sin(z*.16+x*.08)+.11*Math.sin(x*.27+z*.21);let d=lakeD(x,z);return wav*(1-.8*Math.exp(-Math.pow((x-roadX(z))/5,2)))-Math.max(0,1.15-d)*1.8+.05}
function surfaceHeight(x,z){return h(x,z)+(Math.abs(x-roadX(z))<3.1?.075:0)}
const ground=B.MeshBuilder.CreateGround("terreno",{width:170,height:210,subdivisions:115},scene);ground.position.z=45;let gp=ground.getVerticesData(B.VertexBuffer.PositionKind), uv=ground.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<gp.length;i+=3)gp[i+1]=h(gp[i],gp[i+2]+45);ground.setVerticesData(B.VertexBuffer.PositionKind,gp);let gc=[];for(let i=0;i<gp.length;i+=3){let x=gp[i],z=gp[i+2]+45,a=.85+.12*Math.sin(x*.73)*Math.sin(z*.38)+.08*Math.sin(x*.19+z*.23);gc.push(a*.90,a,a*.86,1)}ground.setVerticesData(B.VertexBuffer.ColorKind,gc);let gn=[];B.VertexData.ComputeNormals(gp,ground.getIndices(),gn);ground.setVerticesData(B.VertexBuffer.NormalKind,gn);ground.material=groundMat;ground.receiveShadows=true;
function ribbon(n,half,m,y,offset=0){let pos=[],idx=[],uvs=[];for(let i=0;i<=210;i++){let z=-50+i*.73,x=roadX(z)+offset;for(let j=0;j<=6;j++){let xx=x+(j/3-1)*half;pos.push(xx,h(xx,z)+y,z);uvs.push(j/6,z/8)}if(i<210)for(let j=0;j<6;j++){let a=i*7+j,b=a+7;idx.push(a,a+1,b,a+1,b+1,b)}}let mesh=new B.Mesh(n,scene),vd=new B.VertexData();vd.positions=pos;vd.indices=idx;vd.uvs=uvs;vd.normals=[];B.VertexData.ComputeNormals(pos,idx,vd.normals);vd.applyToMesh(mesh);mesh.material=m;mesh.receiveShadows=true;return mesh}
dirt.backFaceCulling=false;
const roadMesh=ribbon("vía destapada",3.1,dirt,.075);
let track=mat("huella","#8d7458");track.diffuseTexture=dirt.diffuseTexture;track.alpha=.27;track.backFaceCulling=false;ribbon("huella derecha",.38,track,.085,.94);ribbon("huella izquierda",.38,track,.085,-.94);
// Ciénaga de borde irregular; superficie animada, color profundo y pequeños reflejos de cielo.
const waterMat=mat("ciénaga · agua profunda","#3c6a4d",.63);
waterMat.backFaceCulling=false;waterMat.emissiveColor=new C(.025,.050,.033);waterMat.specularPower=96;
waterMat.bumpTexture=surface("agua-normal07.png",18,23);waterMat.bumpTexture.level=.22;
waterMat.diffuseTexture=tex("color heterogéneo de agua",(c,s)=>{grain(c,s,"#547866",["#466750","#62856d","#47695c","#6b8871"],1100,3,18)},3);
waterMat.reflectionFresnelParameters=new B.FresnelParameters();
waterMat.reflectionFresnelParameters.bias=.12;waterMat.reflectionFresnelParameters.power=2.8;
waterMat.reflectionFresnelParameters.leftColor=new C(.87,.94,.86);waterMat.reflectionFresnelParameters.rightColor=new C(.10,.16,.11);
const waterHeight=-.25;
let wp=[lake.x,waterHeight,lake.z],wi=[],wu=[.5,.5];for(let j=0;j<=128;j++){let a=j/128*Math.PI*2,r=shoreRadius(a);wp.push(lake.x+Math.cos(a)*lake.rx*r,waterHeight,lake.z+Math.sin(a)*lake.rz*r);wu.push(.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5);if(j<128)wi.push(0,j+1,j+2)}
const water=new B.Mesh("ciénaga",scene),wv=new B.VertexData();wv.positions=wp;wv.indices=wi;wv.uvs=wu;wv.normals=[];B.VertexData.ComputeNormals(wp,wi,wv.normals);wv.applyToMesh(water);water.material=waterMat;water.receiveShadows=true;
const waterMirror=new B.MirrorTexture("reflejos ciénaga",384,scene,true);waterMirror.mirrorPlane=new B.Plane(0,-1,0,waterHeight);waterMirror.renderList=[];waterMirror.level=.78;waterMirror.refreshRate=2;waterMat.reflectionTexture=waterMirror;
// Cielo en gradiente, sin dependencias externas.
const sky=B.MeshBuilder.CreateSphere("cielo",{diameter:350,segments:16},scene),skyM=new B.StandardMaterial("cielo",scene);
skyM.backFaceCulling=false;skyM.disableLighting=true;skyM.fogEnabled=false;skyM.emissiveTexture=tex("atmósfera",(c,s)=>{let g=c.createLinearGradient(0,0,0,s);g.addColorStop(0,"#4d80a9");g.addColorStop(.43,"#b4cbd0");g.addColorStop(.57,"#e5dfb4");g.addColorStop(1,"#7e9968");c.fillStyle=g;c.fillRect(0,0,s,s)},1);skyM.diffuseColor=C.Black();sky.material=skyM;sky.infiniteDistance=true;sky.isPickable=false;
// Vegetación real importada de modelos GLB adaptados para navegador.
// Las formas son referencias genéricas de bosque tropical, no especies botánicas identificadas.
const botanicals=[],obstacles=[],treePositions=[],fernPositions=[],grassPositions=[],broadPositions=[];
const highMeshes=[],lowMeshes=[],fernMeshes=[],grassMeshes=[],broadMeshes=[];
let vegetationReady=false,vegLast=-10;
function placeTree(x,z,height,width){if(lakeD(x,z)<1.15||Math.abs(x-roadX(z))<5.6)return;if(treePositions.some(t=>Math.hypot(t.x-x,t.z-z)<3.1))return;let yaw=range(-Math.PI,Math.PI);treePositions.push({x,z,y:h(x,z)-.06,sx:width,sy:height/3.4,sz:width*range(.88,1.12),yaw});obstacles.push({x,z,r:clamp(width*.63,.75,1.45)})}
for(let z=-13;z<112;z+=range(6.1,9.5)){for(let sign of [-1,1]){let zz=z+range(-2.8,2.8),xx=roadX(zz)+sign*range(5.9,10.6);placeTree(xx,zz,range(7.2,13.4),range(1.4,2.25))}}
for(let i=0;i<270;i++){let x=range(-51,59),z=range(-32,130);if(Math.abs(x-roadX(z))<9.0)continue;placeTree(x,z,range(5.1,13.9),range(1.1,2.35))}
for(let i=0;i<160;i++){let z=range(-14,115),sign=rnd()<.5?-1:1,x=roadX(z)+sign*range(3.4,14);if(lakeD(x,z)>1.01)fernPositions.push({x,z,y:h(x,z),sx:range(1.1,2.2),sy:range(1.1,2.1),sz:range(1.1,2.2),yaw:range(-3.14,3.14)})}
for(let i=0;i<145;i++){let a=rnd()*Math.PI*2,r=shoreRadius(a)*range(1.01,1.15),x=lake.x+Math.cos(a)*lake.rx*r,z=lake.z+Math.sin(a)*lake.rz*r;if(Math.abs(x-roadX(z))<3.25)continue;fernPositions.push({x,z,y:h(x,z),sx:range(.9,1.8),sy:range(.9,1.7),sz:range(.9,1.8),yaw:range(-3.14,3.14)})}
for(let i=0;i<1600;i++){let z=range(-24,122),x=roadX(z)+(rnd()<.5?-1:1)*range(3.25,38);if(lakeD(x,z)<1.0)continue;let scale=range(1.7,4.2);grassPositions.push({x,z,y:h(x,z),sx:scale,sy:scale*range(.85,1.3),sz:scale,yaw:range(-3.14,3.14)})}
// Herbáceas de hoja ancha, grupos de diferentes alturas en bordes y claros.
for(let i=0;i<360;i++){let z=range(-15,115),sign=rnd()<.5?-1:1,x=roadX(z)+sign*range(3.25,10.7);if(lakeD(x,z)>1.03){let size=range(.38,.84);broadPositions.push({x,z,y:h(x,z),sx:size,sy:size*range(.75,1.25),sz:size,yaw:range(-3.14,3.14)})}}
for(let i=0;i<130;i++){let a=rnd()*Math.PI*2,r=shoreRadius(a)*range(1.02,1.17),x=lake.x+Math.cos(a)*lake.rx*r,z=lake.z+Math.sin(a)*lake.rz*r;if(Math.abs(x-roadX(z))<3.2)continue;let size=range(.36,.76);broadPositions.push({x,z,y:h(x,z),sx:size,sy:size,sz:size,yaw:range(-3.14,3.14)})}
for(let i=0;i<650;i++){let z=range(-14,114),x=roadX(z)+(rnd()<.5?-1:1)*range(3.15,6.1);if(lakeD(x,z)>1.0){let size=range(1.1,3.2);grassPositions.push({x,z,y:h(x,z),sx:size,sy:size,sz:size,yaw:range(-3.14,3.14)})}}
// Original, low-cost guadua/generic tropical understory models.
// Multi-ring culms, articulated thin branches and real leaf textures; thin instances reuse geometry.
const guaduaMeshes=[],guaduaLowMeshes=[],underMeshes=[],guaduaPositions=[],underPositions=[];
const bambooMat=mat("culmos de guadua","#c6da83",.18);bambooMat.backFaceCulling=false;
bambooMat.specularPower=46;
const leafMat=mat("hoja húmeda","#d7ed9d",.18);
leafMat.diffuseTexture=new B.Texture("hoja07.png",scene,false,false);
leafMat.diffuseTexture.hasAlpha=true;leafMat.useAlphaFromDiffuseTexture=false;
leafMat.transparencyMode=B.Material.MATERIAL_ALPHATEST;leafMat.alphaCutOff=.37;
leafMat.backFaceCulling=false;leafMat.twoSidedLighting=true;leafMat.specularPower=38;
leafMat.diffuseTexture.anisotropicFilteringLevel=8;
const leafGreen=[.72,.87,.60],leafGold=[.91,.91,.54];
function geo(){return {p:[],i:[],uv:[],col:[]}}
function point(g,p,u,v,c){g.p.push(p.x,p.y,p.z);g.uv.push(u,v);g.col.push(c[0],c[1],c[2],1);return g.p.length/3-1}
function meshGeo(n,g,m){
 const a=new B.Mesh(n,scene),d=new B.VertexData();d.positions=g.p;d.indices=g.i;d.uvs=g.uv;d.colors=g.col;d.normals=[];B.VertexData.ComputeNormals(g.p,g.i,d.normals);d.applyToMesh(a);
 a.material=m;a.receiveShadows=true;a.isPickable=false;a.setEnabled(false);return a;
}
function tube(g,a,b,r1,r2,c,sides=7){
 let delta=b.subtract(a),dir=delta.normalize(),u=V.Cross(dir,Math.abs(dir.y)>.94?V.Right():V.Up()).normalize(),v=V.Cross(dir,u).normalize(),start=g.p.length/3;
 for(let k=0;k<2;k++){let p=k?b:a,r=k?r2:r1;for(let j=0;j<sides;j++){let ang=j/sides*2*Math.PI,shade=.85+.11*Math.sin(ang+1.1);point(g,p.add(u.scale(Math.cos(ang)*r)).add(v.scale(Math.sin(ang)*r)),j/sides,k,c.map(x=>x*shade))}}
 for(let j=0;j<sides;j++){let k=(j+1)%sides;g.i.push(start+j,start+sides+j,start+k,start+k,start+sides+j,start+sides+k)}
}
function leaf(g,base,vec,width,c,bow=.18){
 let dir=vec.normalize(),side=V.Cross(dir,new V(0,1,.06)).normalize();if(side.lengthSquared()<.01)side=V.Right();
 let start=g.p.length/3,L=vec.length();
 for(let j=0;j<=5;j++){let t=j/5,mid=base.add(vec.scale(t)).add(new V(0,Math.sin(Math.PI*t)*L*bow-.13*L*t*t,0)),w=width*Math.sin(Math.PI*t)**.72+.001;
 for(let s of [-1,0,1])point(g,mid.add(side.scale(s*w)).add(new V(0,-Math.abs(s)*w*.28,0)),(s+1)/2,1-t,c.map((x,k)=>x*(s===0?1:.92)))}
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){let a=start+j*3+k;g.i.push(a,a+3,a+1,a+1,a+3,a+4)}
}
function makeGuadual(low=false){
 const stems=geo(),leaves=geo();
 for(let s=0;s<(low?5:7);s++){
 let theta=s*2.399+range(-.3,.3),radius=range(.12,.68),origin=new V(Math.cos(theta)*radius,0,Math.sin(theta)*radius),height=range(7.3,11.8),r=range(.057,.094),lean=new V(Math.cos(theta)*range(.40,1.7),0,Math.sin(theta)*range(.4,1.7)),seg=Math.ceil(height/(low?1.15:.46));
 let at=t=>origin.add(new V(lean.x*t*t,height*t,lean.z*t*t));
 const tint=pick([[.56,.73,.33],[.72,.80,.39],[.47,.65,.26],[.75,.79,.46],[.48,.62,.29]]);
 for(let j=0;j<seg;j++){
  let t=j/seg,q=(j+1)/seg,r0=r*(1-.46*t),r2=r*(1-.46*q),node=.016/height;
  tube(stems,at(t),at(Math.min(q,t+node)),r0*1.09,r0*1.07,[.51,.58,.30],low?5:8);
  tube(stems,at(Math.min(q,t+node)),at(q),r0,r2,tint,low?5:8);
  if(j>seg*.38&&j%(low?3:4)===s%(low?3:4)){
   let base=at(q),angle=theta+j*1.73,branchDir=new V(Math.cos(angle),range(.1,.65),Math.sin(angle)),L=range(.72,1.65),end=base.add(branchDir.scale(L));tube(stems,base,end,.012,.003,[.54,.65,.30],5);
   for(let k=1;k<=(low?4:6);k++){
    let f=k/(low?4:6),anchor=V.Lerp(base,end,f),a=angle+(k%2?-1:1)*range(.5,1.08),length=range(.28,.57)*(1-.24*f);
    leaf(leaves,anchor,new V(Math.cos(a)*length,range(-.16,.17),Math.sin(a)*length),length*.105,pick([leafGreen,leafGold,[.63,.81,.45]]),.13);
   }
  }
 }
 }
 return [meshGeo(low?"Guadua LOD · culmos":"Guadua · culmos y nudos",stems,bambooMat),meshGeo(low?"Guadua LOD · follaje":"Guadua · follaje fino",leaves,leafMat)];
}
function makeUnderstory(){
 let g=geo();
 for(let k=0;k<10;k++){let a=k*2.4+range(-.35,.35),l=range(.30,.62),y=range(.17,.43);leaf(g,new V(0,.01,0),new V(Math.cos(a)*l,y,Math.sin(a)*l),l*range(.10,.19),pick([leafGreen,[.55,.78,.39],leafGold]),.3)}
 return [meshGeo("Sotobosque · hojas curvas",g,leafMat)];
}
function addGuadua(x,z,scale){
 if(lakeD(x,z)<1.13||Math.abs(x-roadX(z))<4.5)return;
 if(guaduaPositions.some(t=>Math.hypot(t.x-x,t.z-z)<3.5))return;
 if([[7.9,22],[12.3,13],[-8,29],[-4.7,7],[-5.2,12]].some(t=>Math.hypot(x-t[0],z-t[1])<3.1))return;
 guaduaPositions.push({x,z,y:h(x,z)-.025,sx:scale,sy:scale*range(.85,1.15),sz:scale,yaw:range(-3.14,3.14)});
 if(Math.abs(x-roadX(z))<20)obstacles.push({x,z,r:.50*scale});
}
// Dense natural groves, interspersed with broadleaf trees rather than a copy of a reference game.
for(let z=-13;z<108;z+=range(4.4,7.4))for(let side of [-1,1]){
 let x=roadX(z)+side*range(5.0,9.9);addGuadua(x,z,range(.82,1.24));
 if(rnd()<.78)addGuadua(x+side*range(3.8,6.6),z+range(-2,2),range(.91,1.38));
}
for(let k=0;k<200;k++){let x=range(-57,64),z=range(-27,135);addGuadua(x,z,range(.8,1.55))}
for(let k=0;k<1120;k++){
 let z=range(-20,118),x=roadX(z)+(rnd()<.5?-1:1)*range(3.18,32);
 if(lakeD(x,z)<1.035)continue;let scale=range(.43,1.25);underPositions.push({x,z,y:h(x,z)-.015,sx:scale,sy:scale,sz:scale,yaw:range(-3.14,3.14)});
}

function instMat(p){return B.Matrix.Compose(new V(p.sx,p.sy,p.sz),B.Quaternion.RotationAxis(V.Up(),p.yaw),new V(p.x,p.y,p.z))}
function applyInstances(meshes,placements){
 let buffer=new Float32Array(placements.length*16);placements.forEach((p,i)=>instMat(p).copyToArray(buffer,i*16));
 for(let m of meshes){m.setEnabled(placements.length>0);if(placements.length){m.thinInstanceSetBuffer("matrix",buffer,16,false);m.thinInstanceRefreshBoundingInfo(true)}else m.thinInstanceCount=0}
}
async function meshModel(file){let result=await B.SceneLoader.ImportMeshAsync("", "./",file,scene);
 let meshes=result.meshes.filter(m=>m.getTotalVertices()>0), info=meshes.map(m=>({m,w:m.computeWorldMatrix(true).clone(),name:m.name}));
 for(let {m,w} of info){m.setParent(null);m.bakeTransformIntoVertices(w);m.position.set(0,0,0);m.rotation.set(0,0,0);m.rotationQuaternion=null;m.scaling.set(1,1,1);m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);
 if(m.material){m.material.backFaceCulling=false;if(m.material instanceof B.PBRMaterial){m.material.directIntensity=1.0;m.material.environmentIntensity=.60;if(file.includes("graminea")){m.material.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHATEST;m.material.alphaCutOff=.35;}}}
 }
 for(let n of result.meshes.filter(m=>!meshes.includes(m)))n.dispose(false,false);
 return info.map(x=>x.m)
}
async function loadVegetation(){
 let results=await Promise.all([meshModel("bosque-arbol07.glb"),meshModel("bosque-helecho.glb"),meshModel("bosque-graminea.glb"),meshModel("bosque-hoja-ancha07.glb")]);
 for(let m of results[0]){if(m.name.startsWith("HIGH_"))highMeshes.push(m);else if(m.name.startsWith("LOW_"))lowMeshes.push(m);}
 if(!highMeshes.length||!lowMeshes.length)throw Error("Los niveles de detalle del árbol no están disponibles.");
 fernMeshes.push(...results[1]);grassMeshes.push(...results[2]);broadMeshes.push(...results[3]);
 // For balanced quality cast only near tree trunks/crowns; distant LOD receives shadows.
 for(let m of highMeshes)shadowTree(m);
 guaduaMeshes.push(...makeGuadual());guaduaLowMeshes.push(...makeGuadual(true));underMeshes.push(...makeUnderstory());
 shadowTree(guaduaMeshes[0]);shadowTree(guaduaMeshes[1]);
 waterMirror.renderList=[sky,...lowMeshes,...guaduaLowMeshes,...guaduaMeshes];
 vegetationReady=true;refreshVegetation(true)
}
function refreshVegetation(force=false){
 if(!vegetationReady||(!force&&elapsed-vegLast<.60))return;vegLast=elapsed;
 let p=driving?car.position:person.position,D=t=>Math.hypot(p.x-t.x,p.z-t.z),nearRadius=quality==="high"?22:14;
 let clear=t=>(driving||D(t)>1.25)&&!fauna.some(a=>a.id!=="guacamaya"&&Math.hypot(t.x-a.x,t.z-a.z)<a.radius+0.65);
 let near=[],far=[];
 for(let t of treePositions){let d=D(t);if(d<nearRadius)near.push(t);else if(d<(quality==="high"?95:72))far.push(t)}
 applyInstances(highMeshes,near);applyInstances(lowMeshes,far);
 applyInstances(fernMeshes,fernPositions.filter(t=>clear(t)&&D(t)<(quality==="high"?45:30)));
 applyInstances(grassMeshes,grassPositions.filter(t=>D(t)<(quality==="high"?35:21)));
 applyInstances(broadMeshes,broadPositions.filter(t=>clear(t)&&D(t)<(quality==="high"?42:30)));
 let guaduaDetail=quality==="high"?29:21;
 applyInstances(guaduaMeshes,guaduaPositions.filter(t=>D(t)<guaduaDetail));
 applyInstances(guaduaLowMeshes,guaduaPositions.filter(t=>D(t)>=guaduaDetail&&D(t)<(quality==="high"?83:69)));
 applyInstances(underMeshes,underPositions.filter(t=>clear(t)&&D(t)<(quality==="high"?37:25)));
 waterMirror.refreshRate=lakeD(p.x,p.z)<2.15?(quality==="high"?2:5):0;
}
let rocks=[];for(let j=0;j<115;j++){let z=range(-15,100),x=roadX(z)+(rnd()<.5?-1:1)*range(2.6,9);if(lakeD(x,z)<1)continue;let r=range(.08,.38),a=B.MeshBuilder.CreateIcoSphere("piedra",{radius:r,subdivisions:1},scene);a.position.set(x,h(x,z)+r*.25,z);a.scaling.set(range(.8,1.5),.65,range(.7,1.2));a.rotation.y=rnd()*6;a.material=stone;rocks.push(a)}B.Mesh.MergeMeshes(rocks,true,true)?.setEnabled(true);
// Vehículo personalizado doble cabina, platón, faros, espejos y llantas con relieve.
const car=new B.TransformNode("camioneta",scene);car.position.set(roadX(0),surfaceHeight(roadX(0),0),0);
function cb(n,w,h,d,m,x,y,z){return box(n,w,h,d,m,new V(x,y,z),car)}
function loft(n,rows,m,parent){let p=[],idx=[];for(let [z,w,b,t] of rows){p.push(-w,b,z,w,b,z,w,t,z,-w,t,z)}for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){let a=i*4+j,b=i*4+(j+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}idx.push(0,3,2,0,2,1);let k=(rows.length-1)*4;idx.push(k,k+1,k+2,k,k+2,k+3);let mesh=new B.Mesh(n,scene),d=new B.VertexData();d.positions=p;d.indices=idx;d.normals=[];B.VertexData.ComputeNormals(p,idx,d.normals);d.applyToMesh(mesh);mesh.material=m;mesh.parent=parent;return mesh}
loft("carrocería", [[-2.4,.91,.54,1.12],[-2.23,1,.46,1.19],[1.96,.98,.46,1.24],[2.38,.85,.55,1.17]],white,car);
loft("capó",[[.83,.96,1.18,1.34],[1.92,.94,1.15,1.29],[2.30,.85,1.05,1.19]],white,car);
loft("cabina", [[-1.17,.94,1.15,1.50],[-.98,.87,1.13,2.04],[.41,.86,1.14,2.04],[.93,.93,1.16,1.38]],white,car);
loft("parabrisas",[[.42,.77,1.90,1.99],[.91,.84,1.36,1.40]],glass,car);
loft("luneta", [[-1.16,.77,1.34,1.40],[-.96,.75,1.89,1.98]],glass,car);
for(let s of [-1,1]){cb("ventana trasera",.045,.51,.60,glass,s*.893,1.71,-.59);cb("ventana delantera",.045,.51,.60,glass,s*.893,1.71,.07);cb("pilar",.055,.56,.075,white,s*.918,1.70,-.24);cb("manija",.045,.055,.21,dark,s*1.01,1.22,.05);cb("manija trasera",.045,.055,.20,dark,s*1.01,1.22,-.75);cb("espejo",.22,.19,.29,dark,s*1.08,1.49,.69);cb("estribo",.20,.11,2.3,dark,s*1.05,.53,-.02);cb("guardabarro",.12,.18,.90,dark,s*.99,1.00,1.47);cb("guardabarro trasero",.12,.18,.90,dark,s*.99,1,-1.50);cb("pared platón",.17,.40,1.18,white,s*.86,1.33,-1.78);cb("piloto",.25,.48,.07,red,s*.74,1.03,-2.42);cb("faro",.48,.19,.065,light,s*.59,1.14,2.39)}
cb("piso platón",1.52,.1,1.1,dark,0,1.17,-1.75);cb("portón",1.75,.46,.14,white,0,1.34,-2.36);cb("agarre portón",.25,.07,.05,dark,0,1.48,-2.44);cb("defensa trasera",1.9,.18,.18,dark,0,.54,-2.45);cb("defensa frontal",1.93,.19,.22,dark,0,.57,2.39);cb("parrilla",.88,.24,.075,dark,0,1.05,2.41);for(let i=0;i<4;i++)cb("listón parrilla",.78,.025,.08,metal,0,.96+i*.052,2.46);cb("placa",.36,.14,.037,light,0,.77,-2.51);
let labelMat=mat("rotulado","#ffffff");labelMat.diffuseTexture=tex("identidad",(c,s)=>{c.clearRect(0,0,s,s);c.fillStyle="#f4f4e9";c.fillRect(0,0,s,s);c.fillStyle="#327231";c.font="bold 112px sans-serif";c.fillText("❧",40,224);c.fillStyle="#22332a";c.font="bold 43px sans-serif";c.fillText("BIODIVERSIDAD",38,285);c.font="30px sans-serif";c.fillText("Y SERVICIOS",38,325);c.fillText("ECOSISTÉMICOS",38,365);c.font="bold 55px sans-serif";c.fillText("4×4",340,460)},1);
for(let s of [-1,1]){let a=B.MeshBuilder.CreatePlane("identidad",{width:.66,height:.66},scene);a.material=labelMat;a.position.set(s*1.005,1.08,-.18);a.rotation.y=s*Math.PI/2;a.parent=car}
let wheels=[];for(let z of [-1.5,1.48])for(let s of [-1,1]){let pivot=new B.TransformNode("suspensión",scene);pivot.parent=car;pivot.position.set(s*1.02,.49,z);let spin=new B.TransformNode("rueda",scene);spin.parent=pivot;let tire=cyl("neumático",.46,.46,.29,rubber,V.Zero(),spin,24);tire.rotation.z=Math.PI/2;let rim=cyl("rin",.29,.29,.306,metal,V.Zero(),spin,20);rim.rotation.z=Math.PI/2;let hub=cyl("buje",.13,.13,.33,dark,V.Zero(),spin,12);hub.rotation.z=Math.PI/2;for(let j=0;j<15;j++){let a=j*Math.PI*2/15,b=box("relieve",.305,.055,.13,tread,new V(0,Math.cos(a)*.448,Math.sin(a)*.448),spin);b.rotation.x=a}wheels.push({pivot,spin,front:z>0})}
shadowTree(car);car.getChildMeshes().forEach(a=>a.receiveShadows=true);
// Personajes originales articulados, cuerpo antropométrico, EPP.
const person=new B.TransformNode("exploradora",scene);let torso=new B.TransformNode("tronco",scene);torso.parent=person;torso.position.y=1.03;
sphere("torso",.43,.58,.27,blue,new V(0,.29,0),torso,16);sphere("cadera",.37,.30,.28,blue,new V(0,.03,0),torso,14);box("cintura",.36,.075,.27,dark,new V(0,.13,0),torso);
cyl("cuello",.075,.08,.13,skin,new V(0,.65,0),torso);
sphere("cabeza",.235,.31,.235,skin,new V(0,.80,.012),torso,18);
sphere("cabello",.246,.25,.235,hair,new V(0,.826,-.027),torso,14);
sphere("rostro",.204,.245,.205,skin,new V(0,.793,.043),torso,14);
sphere("nariz",.055,.071,.06,skin,new V(0,.79,.146),torso);
for(let s of [-1,1]){sphere("ojo",.027,.023,.013,dark,new V(s*.045,.837,.134),torso);sphere("oreja",.048,.08,.049,skin,new V(s*.114,.79,0),torso)}
let helmet=cyl("ala del casco",.154,.158,.028,white,new V(0,.926,.013),torso,28);
sphere("casco blanco",.285,.215,.29,white,new V(0,.972,-.006),torso,20);
const pony=new B.TransformNode("cola de cabello",scene);pony.parent=torso;let tail= sphere("cabello recogido",.13,.34,.13,hair,new V(0,.655,-.143),pony,12);tail.rotation.x=-.24;sphere("visos",.045,.27,.075,highlight,new V(.042,.65,-.18),pony,12);
sphere("mochila",.34,.42,.19,pack,new V(0,.32,-.185),torso,12);box("bolsillo mochila",.27,.19,.055,dark,new V(0,.22,-.29),torso);
for(let s of [-1,1])box("correa",.05,.39,.035,pack,new V(s*.139,.34,.14),torso);
const limbs=[];
for(let s of [-1,1]){let arm=new B.TransformNode("hombro",scene);arm.parent=torso;arm.position.set(s*.235,.49,0);arm.rotation.z=s*.10;
sphere("manga",.16,.22,.18,blue,new V(0,-.09,0),arm);
cyl("brazo",.079,.068,.26,blue,new V(0,-.16,0),arm);cyl("banda brazo",.081,.081,.055,lime,new V(0,-.17,0),arm);
let elbow=new B.TransformNode("codo",scene);elbow.parent=arm;elbow.position.y=-.27;cyl("antebrazo",.065,.057,.23,blue,new V(0,-.115,0),elbow);cyl("banda antebrazo",.064,.064,.035,lime,new V(0,-.18,0),elbow);sphere("mano",.10,.135,.09,skin,new V(0,-.28,.012),elbow);
let leg=new B.TransformNode("cadera",scene);leg.parent=person;leg.position.set(s*.107,1.04,0);
cyl("muslo",.103,.085,.44,blue,new V(0,-.22,0),leg);
let knee=new B.TransformNode("rodilla",scene);knee.parent=leg;knee.position.y=-.44;
cyl("pantalón",.085,.07,.40,blue,new V(0,-.20,0),knee);cyl("banda pierna alta",.087,.087,.052,lime,new V(0,-.13,0),knee);cyl("banda pierna baja",.085,.085,.040,lime,new V(0,-.20,0),knee);box("bota",.18,.17,.33,dark,new V(0,-.46,.064),knee);box("suela",.19,.04,.35,rubber,new V(0,-.54,.065),knee);
limbs.push({arm,elbow,leg,knee,s})}
for(let s of [-1,1])box("banda pecho",.13,.079,.024,lime,new V(s*.128,.43,.142),torso);
shadowTree(person);person.setEnabled(false);
// Modelos anatómicos riggeados y camioneta de carrocería detallada, adaptados de Tevy (CC0).
const oldCarMeshes=car.getChildMeshes(),oldPersonMeshes=person.getChildMeshes();
let detailedCar=null, avatarModels={}, rollingWheels=[],wheelAngle=0;
function hidePlaceholder(meshes){for(const m of meshes){m.setEnabled(false);shadows.removeShadowCaster(m,false)}}
// The white safety helmet is now sculpted into each GLB and attached to the head rig.
function attachPony(head,height){
 const group=new B.TransformNode("cabello recogido",scene);
 let t=sphere("cola de cabello",.074,.22,.078,hair,new V(0,height-.20,-.121),group,22);
 t.rotation.x=-.29;
 let streak=sphere("visos",.019,.16,.032,highlight,new V(.024,height-.208,-.149),group,18);streak.rotation.x=-.29;
 group.computeWorldMatrix(true);head.computeWorldMatrix(true);group.setParent(head);shadowTree(group);
}
async function loadDetailedModels(){
 const load=async(file,parent)=>{
  let r=await B.SceneLoader.ImportMeshAsync("","./",file,scene);
  let root=r.meshes[0];root.parent=parent;
  r.meshes.forEach(m=>{m.isPickable=false;if(m.getTotalVertices()>0){m.receiveShadows=true;shadows.addShadowCaster(m,false)}});
  for(const m of r.meshes){let mat=m.material;if(mat instanceof B.PBRMaterial){mat.directIntensity=1.15;mat.environmentIntensity=.65;for(let t of mat.getActiveTextures())t.anisotropicFilteringLevel=8;}}
  return {r,root};
 };
 let truck=await load("camioneta05.glb",car);detailedCar=truck.root;
 // glTF is +Z forward, preserved by the loader's reflection.
 for(let n of [...truck.r.transformNodes,...truck.r.meshes])if(/^wheel_(FL|FR|RL|RR)$/.test(n.name)){
  let rest=n.rotationQuaternion?.clone()||B.Quaternion.FromEulerVector(n.rotation);rollingWheels.push({n,rest,front:n.name.includes("_F")});
 }
 hidePlaceholder(oldCarMeshes);
 // Parent is temporarily enabled so the linked head transform can be evaluated in the bind pose.
 person.setEnabled(true);
 for(let [gender,file,height] of [["female","guardiana07.glb",1.7024],["male","guardian07.glb",1.7847]]){
  let data=await load(file,person),{r,root}=data;
  r.animationGroups.forEach(a=>a.stop());
  const head=[...r.transformNodes,...r.meshes].find(n=>n.name==="head");
  root.computeWorldMatrix(true);if(head&&gender==="female")attachPony(head,height);
  avatarModels[gender]={root,groups:r.animationGroups,current:null};
  root.setEnabled(false);
 }
 hidePlaceholder(oldPersonMeshes);person.setEnabled(false);
}
function selectDetailedAvatar(gender){
 for(let [k,a] of Object.entries(avatarModels)){a.root.setEnabled(k===gender);a.groups.forEach(g=>g.stop());a.current=null;a.previous=null;a.blend=1}
}
function animateDetailedAvatar(moving,running,velocity,dt){
 let a=avatarModels[selected];if(!a)return;
 let name=moving?(running?"run":"walk"):"idle";
 let rate=name==="idle"?1:clamp(velocity/(name==="run"?3.0:1.62),.36,1.22);
 let target=a.groups.find(g=>g.name===name);if(!target)return;
 if(a.current!==name){
  let outgoing=a.groups.find(g=>g.name===a.current);
  if(a.previous&&a.previous!==outgoing)a.previous.stop();
  let fraction=0;
  if(outgoing&&a.current!=="idle"&&name!=="idle"){
   let f=outgoing.animatables?.[0]?.masterFrame??outgoing.from;
   fraction=clamp((f-outgoing.from)/Math.max(1,outgoing.to-outgoing.from),0,1);
  }
  target.stop();target.start(true,rate);
  if(fraction>0)target.goToFrame(target.from+(target.to-target.from)*fraction);
  if(outgoing&&outgoing!==target){outgoing.setWeightForAllAnimatables(1);target.setWeightForAllAnimatables(0);a.previous=outgoing;a.blend=0;}
  else{target.setWeightForAllAnimatables(1);a.previous=null;a.blend=1;}
  a.current=name;
 }
 target.speedRatio=rate;
 if(a.previous){a.blend=Math.min(1,a.blend+dt/(name==="idle"?.20:.16));let t=a.blend*a.blend*(3-2*a.blend);target.setWeightForAllAnimatables(t);a.previous.setWeightForAllAnimatables(1-t);if(a.blend>=1){a.previous.stop();a.previous=null;target.setWeightForAllAnimatables(1)}}
}
// Fauna silvestre estilizada, articulada y ubicada por hábitat.
const fauna=[],brown=mat("pelaje chigüiro","#8a6748"),brownDark=mat("pelaje oscuro","#593e2c"),eye=mat("ojos","#161a15"),feather=mat("plumas blancas","#f1eee0"),beak=mat("pico","#e6a43f"),iguanaM=mat("escamas","#4d8239"),iguanaDark=mat("cresta","#31582d"),macawBlue=mat("azul guacamaya","#136aa0"),macawGold=mat("amarillo guacamaya","#eeb42b"),black=mat("negro fauna","#282a22"),morfo=mat("alas iridiscentes","#287dc3",.2);morfo.backFaceCulling=false;
function spec(id,common,sci,desc,x,z,radius,build){let root=new B.TransformNode(id,scene);root.position.set(x,h(x,z),z);let parts=build(root);fauna.push({id,common,sci,desc,root,x,z,radius,parts,phase:rnd()*6.28,seen:false});shadowTree(root);return root}
const animalSphere=(n,x,y,z,m,px,py,pz,p)=>sphere(n,x,y,z,m,new V(px,py,pz),p,12);
spec("chiguiro","Chigüiro","Hydrochoerus hydrochaeris","Mamífero semiacuático asociado a orillas, pastos y humedales.",7.9,22,2.7,p=>{
animalSphere("cuerpo",.68,.72,1.32,brown,0,.62,0,p);animalSphere("cabeza",.49,.48,.55,brown,0,.94,.65,p);animalSphere("hocico",.42,.33,.38,brownDark,0,.87,.90,p);
let legs=[];for(let s of [-1,1]){animalSphere("oreja",.10,.15,.09,brownDark,s*.19,1.19,.54,p);animalSphere("ojo",.037,.047,.05,eye,s*.24,1.015,.72,p);for(let z of [-.4,.39]){let l=new B.TransformNode("pata",scene);l.parent=p;l.position.set(s*.22,.36,z);animalSphere("pata",.15,.39,.18,brown,0,-.16,0,l);legs.push(l)}}return {legs}});
spec("garza","Garza blanca","Ardea alba","Ave de humedal que busca alimento en aguas someras y bordes de ciénaga.",12.3,13,1.05,p=>{
animalSphere("cuerpo",.25,.40,.56,feather,0,.86,0,p);let neck=link("cuello",new V(0,1,.13),new V(0,1.54,.19),.065,.048,feather,p);animalSphere("cabeza",.16,.17,.22,feather,0,1.61,.22,p);link("pico",new V(0,1.6,.30),new V(0,1.59,.57),.047,.001,beak,p);
let legs=[];for(let s of [-1,1]){let l=new B.TransformNode("pata",scene);l.parent=p;l.position.set(s*.07,.7,0);link("tarso",V.Zero(),new V(0,-.64,.06),.023,.018,black,l);link("dedos",new V(0,-.65,.06),new V(0,-.65,.20),.019,.009,black,l);legs.push(l)}return {legs,neck}});
spec("iguana","Iguana verde","Iguana iguana","Reptil arborícola que utiliza ramas y sectores soleados cerca del agua.",-5.2,12,1.1,p=>{
animalSphere("cuerpo",.28,.26,.63,iguanaM,0,.26,0,p);animalSphere("cabeza",.19,.19,.27,iguanaM,0,.33,.38,p);link("cola",new V(0,.24,-.26),new V(.12,.12,-.75),.09,.025,iguanaM,p);link("punta",new V(.12,.12,-.75),new V(.32,.08,-1.13),.025,.002,iguanaM,p);
for(let i=0;i<8;i++)cyl("cresta",0,.04,.11,iguanaDark,new V(0,.43-i*.008,.25-i*.07),p,5);
let legs=[];for(let s of [-1,1])for(let z of [-.22,.23]){let l=new B.TransformNode("pata",scene);l.parent=p;l.position.set(s*.11,.23,z);link("pata",V.Zero(),new V(s*.22,-.16,.08),.042,.024,iguanaM,l);legs.push(l)}return {legs}});
spec("guacamaya","Guacamaya azul y amarilla","Ara ararauna","Ave de dosel y bordes boscosos; se desplaza entre árboles en busca de frutos y semillas.",-8,29,2.1,p=>{
animalSphere("cuerpo",.31,.55,.27,macawGold,0,0,0,p);animalSphere("espalda",.26,.54,.14,macawBlue,0,.015,-.11,p);animalSphere("cabeza",.24,.27,.24,macawBlue,0,.34,.035,p);animalSphere("cara",.17,.16,.11,feather,0,.34,.14,p);animalSphere("pico",.12,.14,.13,black,0,.27,.22,p);
link("cola",new V(0,-.2,-.08),new V(0,-.7,-.24),.075,.008,macawBlue,p);
let wings=[];for(let s of [-1,1]){let a=new B.TransformNode("ala",scene);a.parent=p;a.position.set(s*.13,.13,0);let f=animalSphere("ala",.60,.10,.31,macawBlue,s*.27,-.04,-.03,a);f.rotation.z=s*-.18;wings.push(a)}return {wings}});
spec("morfo","Mariposa morfo","Morpho helenor","Mariposa asociada a vegetación boscosa; las alas presentan iridiscencia azul.",-4.7,7,1.3,p=>{
animalSphere("cuerpo",.045,.055,.21,black,0,0,0,p);let wings=[];for(let s of [-1,1]){let a=new B.TransformNode("ala",scene);a.parent=p;let f=animalSphere("ala anterior",.31,.018,.25,morfo,s*.15,0,.035,a);f.rotation.y=s*.35;animalSphere("ala posterior",.23,.016,.24,morfo,s*.12,0,-.11,a);wings.push(a)}return {wings}});
let footSpeed=0;let started=false,driving=true,speed=0,heading=0,walkHeading=0,lookYaw=0,lookPitch=0,phase=0,elapsed=0,found=0,quality=mobile?"balanced":"high",joy={x:0,y:0},keys={},holds={},panelOpen=false,selected="female";
let focusTarget=null,focusSince=0,focusRelease=0;
const map=$("map").getContext("2d");let msgTimer;
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(msgTimer);msgTimer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function inputClear(){keys={};holds={};joy={x:0,y:0};$("knob").style.transform="translate(-50%,-50%)";document.querySelectorAll(".active").forEach(a=>a.classList.remove("active"))}
function down(id,key){let el=$(id);el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture(e.pointerId);holds[key]=true;el.classList.add("active")});for(let evt of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(evt,()=>{holds[key]=false;el.classList.remove("active")})}
down("gas","gas");down("brake","brake");down("run","run");
let joyId=null;function joyUpdate(e){let r=$("joystick").getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.max(1,Math.hypot(x,y));joy={x:x/l,y:y/l};$("knob").style.transform="translate(calc(-50% + "+(joy.x*r.width*.33)+"px),calc(-50% + "+(joy.y*r.height*.33)+"px))"}
$("joystick").addEventListener("pointerdown",e=>{joyId=e.pointerId;$("joystick").setPointerCapture(joyId);joyUpdate(e)});$("joystick").addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyUpdate(e)});for(let k of ["pointerup","pointercancel","lostpointercapture"])$("joystick").addEventListener(k,e=>{if(e.pointerId===joyId){joyId=null;joy={x:0,y:0};$("knob").style.transform="translate(-50%,-50%)"}});
let drag=null;canvas.addEventListener("pointerdown",e=>{if(!started||panelOpen)return;clearFocus();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(drag?.id===e.pointerId){lookYaw-=(e.clientX-drag.x)*.006;lookPitch=clamp(lookPitch+(e.clientY-drag.y)*.005,-.32,.42);drag.x=e.clientX;drag.y=e.clientY}});for(let k of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(k,()=>drag=null);
function clearFocus(){focusTarget=null;focusRelease=0;$("focusGuide").hidden=true;$("observe").innerHTML="◎<span>Observar</span>"}
function ui(){ $("mode").textContent=driving?"CONDUCCIÓN":"EXPLORACIÓN A PIE";$("pedals").hidden=!driving;$("run").hidden=driving;$("observe").hidden=driving;$("speed").hidden=!driving;$("enter").innerHTML=driving?"↥<span>Bajar</span>":"↧<span>Subir</span>";$("objective").textContent=driving?"Recorre la vía y estaciónate para explorar":found===5?"¡Bitácora completa! Sigue explorando":"Acércate a la fauna y pulsa Observar";$("count").textContent=found+"/5";$("bar").style.width=found*20+"%"}
function canMove(x,z,r){if(x<-49||x>52||z<-23||z>107||lakeD(x,z)<1.03)return false;return !obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+r)}
function enterExit(){
if(!started||panelOpen)return;clearFocus();
if(driving){if(Math.abs(speed)>1){toast("Detén la camioneta antes de bajar.");return}let pos=null;for(let s of [-1,1]){let q=car.position.add(new V(Math.cos(heading)*s*1.85,0,-Math.sin(heading)*s*1.85));if(canMove(q.x,q.z,.28)){pos=q;break}}
if(!pos){toast("No hay espacio seguro para bajar.");return}speed=0;footSpeed=0;person.position.set(pos.x,surfaceHeight(pos.x,pos.z),pos.z);walkHeading=heading;person.rotation.y=walkHeading;person.setEnabled(true);driving=false;lookYaw=0;lookPitch=0;toast("Explora a pie. Mantén distancia de la fauna.")}
else {if(V.Distance(person.position,car.position)>3.3){toast("Acércate a la camioneta para subir.");return}person.setEnabled(false);driving=true;speed=0;footSpeed=0;lookYaw=0;lookPitch=0;toast("Conducción responsable: reduce la velocidad cerca de fauna.")}
inputClear();ui()}
$("enter").onclick=enterExit;
// Para fauna voladora, distancia de observación horizontal desde el suelo.
function observationDistance(a){const p=person.position,q=a.root.position;return a.id==="guacamaya"?Math.hypot(p.x-q.x,p.z-q.z):V.Distance(p,q)}
function observationLimit(a){return a.id==="guacamaya"?18:9.3}
function observationCandidates(){return fauna.map(a=>({a,d:observationDistance(a),limit:observationLimit(a)})).sort((x,y)=>x.d/x.limit-y.d/y.limit)}
function availableObservation(){return observationCandidates().find(x=>!x.a.seen&&x.d<=x.limit)}
function focusPoint(a){let offset={chiguiro:.66,garza:1.03,iguana:.27,guacamaya:.05,morfo:0}[a.id]||0;return a.root.position.add(new V(0,offset,0))}
function focusAligned(a){let ray=focusPoint(a).subtract(camera.position).normalize(),view=camera.getForwardRay().direction;return V.Dot(ray,view)>.99}
function observe(){
 if(!started||panelOpen)return;
 if(driving){toast("Baja del vehículo para observar fauna.");return}
 if(focusTarget&&!focusTarget.seen){
  if(observationDistance(focusTarget)>observationLimit(focusTarget)+.8){clearFocus();toast("La especie se alejó. Vuelve a acercarte.");return}
  if(elapsed-focusSince<.52||!focusAligned(focusTarget)){toast("Espera a que la cámara termine de enfocar.");return}
  let a=focusTarget;a.seen=true;found++;ui();focusRelease=elapsed+1.75;$("observe").innerHTML="✓<span>Registrada</span>";$("focusGuide").textContent=a.common+" · registrada";toast("Registro nuevo: "+a.common+" · "+found+"/5");if(found===5)setTimeout(()=>toast("¡Expedición completada! Consulta tu bitácora."),2800);return
 }
 if(focusTarget?.seen)clearFocus();
 let choice=availableObservation();
 if(!choice){let near=observationCandidates().find(x=>!x.a.seen);if(!near){toast("¡Ya registraste las cinco especies!");return}toast(near.a.common+" · Acércate más. Está a "+Math.ceil(near.d)+" m.");return}
 focusTarget=choice.a;focusSince=elapsed;focusRelease=0;
 $("focusGuide").hidden=false;$("focusGuide").textContent=focusTarget.common+" · enfocando…";$("observe").innerHTML="◎<span>Enfocando</span>";
 toast("Confirma que ves la especie y pulsa Registrar.");
}
$("observe").onclick=observe;
function panel(kind){clearFocus();panelOpen=true;inputClear();$("panel").hidden=false;let content=$("panelContent");
if(kind==="book"){content.innerHTML="<h2>Bitácora de biodiversidad</h2><p>"+found+" de 5 especies observadas en esta expedición.</p>"+fauna.map(a=>'<div class="entry '+(a.seen?"":"locked")+'"><div class="dot">'+(a.seen?"✓":"?")+'</div><div><strong>'+(a.seen?a.common:"Especie por descubrir")+'</strong>'+(a.seen?'<em>'+a.sci+'</em><br><small>'+a.desc+'</small>':'<small>Explora los hábitats del escenario.</small>')+'</div></div>').join("")}
else {content.innerHTML='<h2>Ajustes</h2><p>Calidad gráfica</p><button class="option" data-q="balanced">Fluida</button><button class="option" data-q="high">Alta</button><p><b>Controles</b><br>Joystick o WASD/flechas. Acelera y frena con los pedales. E: subir/bajar. Shift: correr. F: observar. Arrastra sobre la escena para orientar la cámara.</p><button id="resetView" class="option">Centrar cámara</button><button id="restart" class="option">Volver al inicio</button>';function refresh(){content.querySelectorAll("[data-q]").forEach(b=>b.classList.toggle("chosen",b.dataset.q===quality))}refresh();content.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{setQuality(b.dataset.q);refresh()});$("resetView").onclick=()=>{lookYaw=lookPitch=0;close()};$("restart").onclick=()=>{car.position.set(roadX(0),surfaceHeight(roadX(0),0),0);heading=walkHeading=lookYaw=lookPitch=speed=footSpeed=0;car.rotation.y=0;driving=true;person.setEnabled(false);found=0;fauna.forEach(a=>a.seen=false);ui();close();toast("Expedición reiniciada.")}}
}
function close(){$("panel").hidden=true;panelOpen=false;inputClear()}
$("book").onclick=()=>panel("book");$("settings").onclick=()=>panel("settings");$("close").onclick=close;
function setQuality(q){quality=q;engine.setHardwareScalingLevel(q==="high"?.85:1.10);shadows.filteringQuality=q==="high"?B.ShadowGenerator.QUALITY_MEDIUM:B.ShadowGenerator.QUALITY_LOW;refreshVegetation(true);engine.resize()}
window.addEventListener("keydown",e=>{if(!started)return;let k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys[k]=true;if(e.repeat)return;if(k==="e")enterExit();if(k==="f")observe();if(k==="b")panel("book");if(k==="escape"){if(panelOpen)close();else {clearFocus();lookYaw=lookPitch=0}}});window.addEventListener("keyup",e=>delete keys[e.key.toLowerCase()]);window.addEventListener("blur",inputClear);document.addEventListener("visibilitychange",inputClear);
function getControls(){let steer=clamp(joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),-1,1),forward=clamp(-joy.y+(keys.w||keys.arrowup||holds.gas?1:0)-(keys.s||keys.arrowdown||holds.brake?1:0),-1,1);return {steer,forward,run:keys.shift||holds.run}}
const angleLerp=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
function movePosition(p,x,z,r){if(canMove(x,z,r)){p.x=x;p.z=z;return true}if(canMove(x,p.z,r)){p.x=x;return true}if(canMove(p.x,z,r)){p.z=z;return true}return false}
function minimap(){const c=map,s=160; c.clearRect(0,0,s,s);c.save();c.beginPath();c.arc(80,80,80,0,Math.PI*2);c.clip();c.fillStyle="#2e5139";c.fillRect(0,0,s,s);let target=driving?car.position:person.position;const mx=x=>80+(x-target.x)*2.2,mz=z=>80-(z-target.z)*2.2;
c.fillStyle="#557e82";c.beginPath();for(let j=0;j<=64;j++){let a=j/64*Math.PI*2,r=shoreRadius(a),x=mx(lake.x+Math.cos(a)*lake.rx*r),z=mz(lake.z+Math.sin(a)*lake.rz*r);j===0?c.moveTo(x,z):c.lineTo(x,z)}c.closePath();c.fill();
c.strokeStyle="#bca87b";c.lineWidth=14;c.beginPath();for(let z=-24;z<=108;z++){let x=mx(roadX(z)),y=mz(z);z===-24?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.fillStyle="#c2d3a2";for(let o of obstacles){let x=mx(o.x),y=mz(o.z);c.fillRect(x-1,y-1,2,2)}
for(let a of fauna){c.fillStyle=a.seen?"#c8ef89":"#f4d38a";c.beginPath();c.arc(mx(a.root.position.x),mz(a.root.position.z),3,0,Math.PI*2);c.fill()}
if(!driving){c.fillStyle="#fff";c.fillRect(mx(car.position.x)-3,mz(car.position.z)-5,6,10)}
c.translate(80,80);c.rotate(driving?heading:walkHeading);c.fillStyle="#fff";c.strokeStyle="#234d33";c.lineWidth=2;c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore()}
let lastMap=0,camP=camera.position.clone(),camT=new V(0,1,0);
function update(dt){
elapsed+=dt;const t=elapsed;waterMat.diffuseTexture.uOffset=t*.003;waterMat.diffuseTexture.vOffset=t*.002;waterMat.bumpTexture.uOffset=t*.006;waterMat.bumpTexture.vOffset=t*.009;refreshVegetation();
for(let a of botanicals){a.p.rotation.z=Math.sin(t*1.1+a.phase)*.055;a.p.rotation.x=Math.sin(t*.7+a.phase)*.035}
for(let a of fauna){let p=a.root.position,theta=t*(a.id==="morfo"?.64:.18)+a.phase,x=a.x+Math.cos(theta)*a.radius,z=a.z+Math.sin(theta)*a.radius;
if(a.id==="guacamaya"){p.set(x,h(x,z)+4.8+Math.sin(t*.85)*.42,z);a.root.rotation.y=Math.atan2(-Math.sin(theta),Math.cos(theta))}
else if(a.id==="morfo"){p.set(x,h(x,z)+1.0+Math.sin(t*2.1)*.45,z);a.root.rotation.y=theta}
else {if(lakeD(x,z)>1.0&&Math.abs(x-roadX(z))>3.0){p.set(x,h(x,z),z);a.root.rotation.y=angleLerp(a.root.rotation.y,Math.atan2(-Math.sin(theta),Math.cos(theta)),dt*3)}}
a.parts.legs?.forEach((l,i)=>l.rotation.x=Math.sin(t*(a.id==="iguana"?4:2.6)+i*Math.PI/2)*.19);a.parts.wings?.forEach((w,i)=>w.rotation.z=Math.sin(t*(a.id==="morfo"?18:6))* (i?1:-1)*.85)}
if(started&&!panelOpen){let {steer,forward,run}=getControls();
if(driving){if(Math.abs(forward)>.07){let target=forward>0?forward*8.4:forward*2.9;speed=lerp(speed,target,Math.min(1,dt*(forward*speed<0?5:1.9)))}else speed*=Math.exp(-dt*1.8);
if(Math.abs(speed)<.035)speed=0;
heading+=steer*dt*1.22*clamp(Math.abs(speed)/2.1,0,1)*(speed<0?-1:1);
let x=car.position.x+Math.sin(heading)*speed*dt,z=car.position.z+Math.cos(heading)*speed*dt;
let onRoad=Math.abs(x-roadX(z))<3.3;
if(!onRoad)speed*=Math.exp(-dt*.9);
if(!movePosition(car.position,x,z,1.35)){speed*=.12}
car.position.y=surfaceHeight(car.position.x,car.position.z);car.rotation.y=heading;wheels.forEach(w=>{w.spin.rotation.x+=speed*dt/.46;if(w.front)w.pivot.rotation.y=steer*.36});
wheelAngle+=speed*dt/.39;for(let w of rollingWheels){w.n.rotationQuaternion=w.rest.multiply(B.Quaternion.RotationAxis(V.Up(),w.front?steer*.34:0)).multiply(B.Quaternion.RotationAxis(V.Right(),wheelAngle));}
$("speed").textContent=Math.round(Math.abs(speed)*3.6)+" km/h";
if(Math.abs(steer)>.1||Math.abs(forward)>.1)lookYaw*=Math.exp(-dt*.9)
}else{
 let len=Math.min(1,Math.hypot(steer,forward)),gait=run?3.0:1.62;
 let desiredSpeed=len>.08?gait*len:0;
 footSpeed=lerp(footSpeed,desiredSpeed,1-Math.exp(-dt*(desiredSpeed>footSpeed?9:13)));
 if(footSpeed<.05)footSpeed=0;
 if(len>.08){
  if(focusTarget){let q=focusPoint(focusTarget).subtract(person.position);lookYaw=Math.atan2(q.x,q.z)-walkHeading;clearFocus()}
  let view=walkHeading+lookYaw,wanted=view+Math.atan2(steer,forward);
  let old=walkHeading;walkHeading=angleLerp(walkHeading,wanted,Math.min(1,dt*(run?8:10)));
  if(Math.abs(steer)>.07||forward<0)lookYaw+=old-walkHeading;else lookYaw*=Math.exp(-dt*3);
 }
 let px=person.position.x,pz=person.position.z;
 if(footSpeed>.05){let x=px+Math.sin(walkHeading)*footSpeed*dt,z=pz+Math.cos(walkHeading)*footSpeed*dt;if(Math.hypot(x-car.position.x,z-car.position.z)>1.3)movePosition(person.position,x,z,.28)}
 let actual=Math.hypot(person.position.x-px,person.position.z-pz)/Math.max(dt,.001);
 person.position.y=surfaceHeight(person.position.x,person.position.z)+.017;
 person.rotation.y=walkHeading;
 animateDetailedAvatar(actual>.12,!!run&&actual>1.75,actual,dt);

}}
let subject=driving?car:person,angle=(driving?heading:walkHeading)+lookYaw,dist=driving?6.9:4.0,height=driving?2.95:2.18;
let desired=subject.position.add(new V(-Math.sin(angle)*dist,height+lookPitch*dist,-Math.cos(angle)*dist));
desired.y=Math.max(desired.y,h(desired.x,desired.z)+.8);let target=subject.position.add(new V(Math.sin(angle)*(driving?2.3:1.1),driving?1.06:1.16,Math.cos(angle)*(driving?2.3:1.1)));
if(focusTarget&&(driving||panelOpen||focusRelease&&elapsed>=focusRelease))clearFocus();
if(focusTarget){
 let q=focusPoint(focusTarget),delta=q.subtract(person.position),bearing=Math.atan2(delta.x,delta.z);
 desired=person.position.add(new V(Math.sin(bearing)*.63,1.62,Math.cos(bearing)*.63));
 desired.y=Math.max(desired.y,h(desired.x,desired.z)+1.4);
 target=q;lookYaw=bearing-walkHeading;lookPitch=0;
 // Zoom binocular: use a narrower field of view without moving the player or species.
}
camera.fov=lerp(camera.fov,focusTarget?.id==="morfo"?.30:focusTarget?.id==="guacamaya"?.40:focusTarget?.id ? .42 : .89,Math.min(1,dt*4.5));
let smooth=1-Math.exp(-dt*(focusTarget?10:7.5));camP=V.Lerp(camP,desired,smooth);camT=V.Lerp(camT,target,smooth);camera.position.copyFrom(camP);camera.setTarget(camT);
sun.position.set(subject.position.x+25,40,subject.position.z-22);
if(t-lastMap>.16){minimap();lastMap=t;if(!driving&&started){let target=availableObservation();
 if(focusTarget){
  let ready=elapsed-focusSince>=.52&&focusAligned(focusTarget);
  $("objective").textContent=focusTarget.seen?"Registro completado":focusTarget.common+" · "+(ready?"confirma el avistamiento":"enfocando…");
  if(!focusTarget.seen){$("observe").innerHTML=ready?"◎<span>Registrar</span>":"◎<span>Enfocando</span>";$("focusGuide").textContent=focusTarget.common+(ready?" · registra si la ves":" · enfocando…")}
 }else{$("objective").textContent=target?target.a.common+" a "+Math.round(target.d)+" m · pulsa Observar":found===5?"¡Bitácora completa! Sigue explorando":"Explora y busca los puntos del minimapa"}
 $("observe").style.borderColor=target||focusTarget?"#c8ef89":"#d9d4a45c";$("observe").style.boxShadow=target||focusTarget?"0 0 12px #c8ef8966":"0 2px 10px #0007"}}
}
function orientation(){$("portrait").hidden=!(mobile&&innerHeight>innerWidth);engine.resize()}
window.addEventListener("resize",orientation);orientation();setQuality(quality);
$("start").textContent="Cargando bosque y modelos 3D…";await loadVegetation();await loadDetailedModels();
$("start").onclick=async()=>{selected=document.querySelector('input[name="avatar"]:checked').value;pony.setEnabled(selected==="female");selectDetailedAvatar(selected);started=true;$("intro").hidden=true;$("hud").hidden=false;ui();if(mobile){try{await document.documentElement.requestFullscreen?.();await screen.orientation?.lock?.("landscape")}catch{}}toast("Conduce por la vía. Detente para bajar con E o el botón.");orientation()};
engine.runRenderLoop(()=>{const dt=Math.min(.05,engine.getDeltaTime()/1000||.016);update(dt);scene.render()});
await Promise.race([scene.whenReadyAsync(),new Promise(resolve=>setTimeout(resolve,3500))]);$("start").disabled=false;$("start").textContent="Iniciar expedición";
window.__guardianes={engine,scene,car,person,fauna,roadMesh,water,avatarModels,rollingWheels,get focus(){return focusTarget?.id||null},get vegetation(){return {ready:vegetationReady,high:highMeshes.length,low:lowMeshes.length,trees:treePositions.length,guadua:guaduaPositions.length,understory:underPositions.length}},get state(){return {started,driving,found,speed,quality}}};
}catch(e){fail(e)}
})();
