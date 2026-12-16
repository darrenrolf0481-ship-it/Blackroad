const $=id=>document.getElementById(id),T=THREE,pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),V=T.Vector3;
let R;try{R=new T.WebGLRenderer({canvas:$('view'),antialias:devicePixelRatio<1.5,powerPreference:'high-performance'})}catch(e){$('modal').style.display='flex';$('page').innerText='BLACKTOP requires WebGL 2. Open this file in Chrome or Edge with graphics acceleration enabled.';throw e}
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.26;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let scene=new T.Scene,cam=new T.PerspectiveCamera(62,1,.055,600);cam.layers.enable(2);
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,2,2000/innerWidth));R.setSize(innerWidth,innerHeight,false)}onresize=resize;resize();
let seed=792;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
scene.fog=new T.FogExp2(0x643a58,.0062);
let hemi=new T.HemisphereLight(0xc4d2ff,0x5a416e,1.22);scene.add(hemi);
let sun=new T.DirectionalLight(0xffa175,2.35);sun.position.set(-42,40,-46);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.near=2;sun.shadow.camera.far=190;sun.shadow.camera.left=-56;sun.shadow.camera.right=56;sun.shadow.camera.top=56;sun.shadow.camera.bottom=-56;sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.autoUpdate=false;scene.add(sun,sun.target);
let fill=new T.DirectionalLight(0x6f8dff,.72);fill.position.set(38,22,30);scene.add(fill);
let moonL=new T.DirectionalLight(0xd7e4ff,.4);moonL.position.set(25,56,-52);scene.add(moonL);
let skyT={value:0};
let sky=new T.Mesh(new T.SphereGeometry(480,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:skyT,uFlash:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float uT;uniform float uFlash;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){vec3 p=normalize(v);float h=max(0.,p.y);
vec3 c=mix(vec3(.98,.32,.13),vec3(.58,.13,.30),smoothstep(0.,.10,h));
c=mix(c,vec3(.16,.075,.32),smoothstep(.06,.24,h));
c=mix(c,vec3(.03,.038,.155),smoothstep(.18,.46,h));
c=mix(c,vec3(.004,.009,.05),smoothstep(.38,.84,h));
vec3 sd=normalize(vec3(.13,.225,-1.));float ang=acos(clamp(dot(p,sd),-1.,1.));
c+=vec3(1.,.46,.16)*exp(-ang*5.2)*.58;
c+=vec3(1.,.72,.38)*exp(-ang*16.)*.62;
c=mix(c,vec3(1.,.9,.7),1.-smoothstep(.03,.038,ang));
float cl=fbm(vec2(atan(p.x,p.z)*2.6+uT*.006,p.y*12.));
float band=smoothstep(.012,.12,h)*(1.-smoothstep(.18,.5,h));
c=mix(c,vec3(.66,.26,.32),smoothstep(.5,.82,cl)*band*.52);
c=mix(c,vec3(.2,.09,.34),smoothstep(.62,.92,cl)*band*.3);
vec3 md=normalize(vec3(.18,.3,-.94));
float mang=acos(clamp(dot(p,md),-1.,1.));
float crater=noise(vec2(p.x*20.+2.2,p.y*20.-1.1));
float disc=1.-smoothstep(.042,.049,mang);
vec3 moon=vec3(.96,.94,.88)*(.7+.3*crater)*mix(.74,1.,smoothstep(.046,.008,mang));
c=mix(c,moon,disc);
c+=vec3(.72,.8,1.)*exp(-mang*12.)*.55;
c+=vec3(.38,.48,.82)*exp(-mang*2.5)*.18;
vec3 mwN=normalize(vec3(.7,-.04,.72));
float mw=exp(-abs(dot(p,mwN))*7.5);
float dust=noise(vec2(atan(p.z,p.x)*3.2+1.4,p.y*6.));
c+=vec3(.4,.46,.78)*mw*dust*smoothstep(.16,.6,h)*.42;
c+=vec3(.9,.92,1.)*mw*smoothstep(.55,.9,dust)*smoothstep(.28,.65,h)*.28;
vec2 cell=p.xz/(h+.012)*220.;vec2 iq=floor(cell);vec2 f=fract(cell)-.5;float hs=hash(iq);
float star=smoothstep(.46,.02,length(f))*step(.9945,hs);
float tw=.5+.5*sin(uT*(.7+hs*2.6)+hs*28.);
c+=vec3(.84,.9,1.)*star*tw*smoothstep(.08,.34,h);
vec2 cell2=p.xz/(h+.012)*78.;vec2 iq2=floor(cell2);vec2 f2=fract(cell2)-.5;float hs2=hash(iq2+4.);
float bright=smoothstep(.38,0.,length(f2))*step(.993,hs2);
c+=vec3(1.,.94,.82)*bright*(.65+.35*sin(uT*1.4+hs2*18.))*smoothstep(.14,.48,h)*1.05;
c+=vec3(.45,.55,.85)*uFlash*(.25+.75*max(0.,p.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));scene.add(sky);
const cube=new T.BoxGeometry,cone=new T.ConeGeometry(1,1,8),ball=new T.SphereGeometry(1,12,9),cyl=new T.CylinderGeometry(1,1,1,20),materials={},batches=new Map;let batchTag='';
function group(parent=scene,x=0,y=0,z=0){let a=new T.Group;parent.add(a);a.position.set(x,y,z);return a}
function mat(c){if(typeof c!='string')return c;return materials[c]??=(c[0]=='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c}))}
function obj(p,x,y,z,w,h,l,c,geo=cube,rx=0,ry=0,rz=0){let m=mat(c),a=new T.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(w,h,l);a.rotation.set(rx,ry,rz);if(p)p.add(a);else{a.updateMatrix();let key=geo.id+'-'+m.id;if(!batches.has(key))batches.set(key,{geo,m,arr:[]});let b=batches.get(key);b.arr.push(a.matrix);if(batchTag)b.tag=batchTag}return a}
function flat(x,y,z,w,h,l,c,...a){return obj(null,x,y,z,w,h,l,c,...a)}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function additive(c,o=.5){return new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending})}
function metal(c,m=.65,r=.32){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r})}
let soft=texture(256,256,c=>{let a=c.createRadialGradient(128,128,0,128,128,128);a.addColorStop(0,'#ffffffff');a.addColorStop(.16,'#ffffffdd');a.addColorStop(.42,'#ffffff66');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,256,256)});
let envTex=texture(512,256,c=>{let g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#040816');g.addColorStop(.42,'#1a1236');g.addColorStop(.56,'#7a3d58');g.addColorStop(.64,'#c9724a');g.addColorStop(.68,'#241a2c');g.addColorStop(1,'#05050c');c.fillStyle=g;c.fillRect(0,0,512,256);for(let i=0;i<26;i++){let x=Math.random()*512,y=60+Math.random()*100,r=6+Math.random()*22,gg=c.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,i%3?'#ffd9a066':'#8fc8ff55');gg.addColorStop(1,'#00000000');c.fillStyle=gg;c.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<160;i++){c.fillStyle='#ffffff'+(i%4?'18':'30');c.fillRect(Math.random()*512,Math.random()*110,1.5,1.5)}c.fillStyle='#f6f1e6';c.beginPath();c.arc(150,42,13,0,7);c.fill();let mg=c.createRadialGradient(150,42,0,150,42,48);mg.addColorStop(0,'#e6eeff99');mg.addColorStop(1,'#00000000');c.fillStyle=mg;c.fillRect(100,0,100,96)});envTex.mapping=T.EquirectangularReflectionMapping;let pmrem=new T.PMREMGenerator(R);scene.environment=pmrem.fromEquirectangular(envTex).texture;pmrem.dispose();
function glow(p,x,y,z,w,h,c,o=.65){let a=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending}));a.scale.set(w,h,1);a.position.set(x,y,z);p.add(a);return a}
function pool(p,x,z,w,l,c,o){let a=obj(p,x,.045,z,w,l,1,new T.MeshBasicMaterial({map:soft,transparent:true,color:c,opacity:o,depthWrite:false,blending:T.AdditiveBlending}),new T.PlaneGeometry,-pi/2);return a}
function sign(p,x,y,z,w,h,t,c,rot=0){let map=texture(1024,256,a=>{let g=a.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1b1428');g.addColorStop(.5,'#0d0c19');g.addColorStop(1,'#1c1023');a.fillStyle=g;a.fillRect(0,0,1024,256);a.fillStyle='#ffffff08';for(let i=0;i<256;i+=6)a.fillRect(0,i,1024,1.5);a.strokeStyle=c;a.shadowColor=c;a.shadowBlur=30;a.lineWidth=8;a.strokeRect(14,14,996,228);a.shadowBlur=10;a.lineWidth=2;a.strokeStyle='#fff0d580';a.strokeRect(28,28,968,200);a.font='900 150px Impact, "Arial Black", Arial';a.textAlign='center';a.textBaseline='middle';a.fillStyle=c;a.shadowColor=c;a.shadowBlur=36;a.fillText(t,512,134,940);a.shadowBlur=6;a.fillStyle='#fff7e8';a.globalAlpha=.5;a.fillText(t,512,131,940);a.globalAlpha=1});return obj(p,x,y,z,w,h,1,new T.MeshBasicMaterial({map}),new T.PlaneGeometry,0,rot)}
let terrainTex=texture(512,512,c=>{c.fillStyle='#173032';c.fillRect(0,0,512,512);for(let i=0;i<900;i++){let x=rand()*512,y=rand()*512,r=8+rand()*46,g=c.createRadialGradient(x,y,0,x,y,r),col=rand()>.5?'#315349':'#241d3e';g.addColorStop(0,col+'3d');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<16000;i++){c.fillStyle=rand()>.5?'#ffffff0a':'#0000001c';c.fillRect(rand()*512,rand()*512,1.5,1.5)}for(let i=0;i<380;i++){let x=Math.random()*512,y=Math.random()*512,r=12+Math.random()*48,g=c.createRadialGradient(x,y,0,x,y,r),col=Math.random()>.62?'#6a4030':Math.random()>.5?'#14382f':'#2a1d40';g.addColorStop(0,col+'66');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}});terrainTex.wrapS=terrainTex.wrapT=T.RepeatWrapping;terrainTex.repeat.set(34,34);let groundMat=new T.MeshStandardMaterial({map:terrainTex,roughness:.92,metalness:.05,color:'#a3b5ad'});
let grit=texture(512,512,c=>{c.fillStyle='#2b3142';c.fillRect(0,0,512,512);let g=c.createLinearGradient(0,0,512,0);g.addColorStop(0,'#00000040');g.addColorStop(.24,'#ffffff0c');g.addColorStop(.5,'#00000024');g.addColorStop(.76,'#ffffff0c');g.addColorStop(1,'#00000040');c.fillStyle=g;c.fillRect(0,0,512,512);for(let i=0;i<60000;i++){c.fillStyle=rand()>.5?'#ffffff14':'#00000030';c.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2)}for(let i=0;i<26;i++){c.strokeStyle='#0a0c1244';c.lineWidth=1+rand()*2;c.beginPath();let x=rand()*512,y=rand()*512;c.moveTo(x,y);for(let j=0;j<3;j++){x+=(rand()-.5)*60;y+=rand()*40;c.lineTo(x,y)}c.stroke()}});grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(1,44);let asphalt=new T.MeshStandardMaterial({map:grit,color:'#d4d2e4',roughness:1,metalness:.5,envMapIntensity:1.7});
function dataTex(n,draw){let t=texture(n,n,draw);t.colorSpace=T.LinearSRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
let roadRough=dataTex(256,c=>{let d=c.createImageData(256,256),px=d.data;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let n=Math.random(),wet=Math.pow(Math.sin(y*.31+Math.sin(x*.045)*2.2)*.5+.5,2.4),r=Math.min(.62,Math.max(.055,.32+n*.16-wet*.24)),v=r*255|0,i=(y*256+x)*4;px[i]=px[i+1]=px[i+2]=v;px[i+3]=255}c.putImageData(d,0,0)});roadRough.repeat.set(1,44);
let roadNorm=dataTex(128,c=>{const N=128,h=new Float32Array(N*N),b=new Float32Array(N*N);for(let i=0;i<h.length;i++)h[i]=Math.random();for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)a+=h[((y+oy+N)%N)*N+(x+ox+N)%N];b[y*N+x]=a/9}let d=c.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let l=b[y*N+(x+N-1)%N],r=b[y*N+(x+1)%N],dn=b[((y+N-1)%N)*N+x],up=b[((y+1)%N)*N+x],nx=(l-r)*5,ny=(dn-up)*5,nz=1,len=Math.hypot(nx,ny,nz)||1,o=(y*N+x)*4;d.data[o]=(nx/len*.5+.5)*255;d.data[o+1]=(ny/len*.5+.5)*255;d.data[o+2]=(nz/len*.5+.5)*255;d.data[o+3]=255}c.putImageData(d,0,0)});roadNorm.repeat.set(2,88);
asphalt.roughnessMap=roadRough;asphalt.normalMap=roadNorm;asphalt.normalScale=new T.Vector2(.42,.42);grit.anisotropy=8;
let groundNorm=dataTex(128,c=>{const N=128,h=new Float32Array(N*N),b=new Float32Array(N*N);for(let i=0;i<h.length;i++)h[i]=Math.random();for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)a+=h[((y+oy+N)%N)*N+(x+ox+N)%N];b[y*N+x]=a/9}let d=c.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let l=b[y*N+(x+N-1)%N],r=b[y*N+(x+1)%N],dn=b[((y+N-1)%N)*N+x],up=b[((y+1)%N)*N+x],nx=(l-r)*3.2,ny=(dn-up)*3.2,nz=1,len=Math.hypot(nx,ny,nz)||1,o=(y*N+x)*4;d.data[o]=(nx/len*.5+.5)*255;d.data[o+1]=(ny/len*.5+.5)*255;d.data[o+2]=(nz/len*.5+.5)*255;d.data[o+3]=255}c.putImageData(d,0,0)});groundNorm.repeat.set(34,34);groundMat.normalMap=groundNorm;groundMat.normalScale=new T.Vector2(.55,.55);groundMat.roughness=.94;groundMat.envMapIntensity=.22;
let waterMat=new T.MeshPhysicalMaterial({color:'#1c6d86',metalness:.15,roughness:.06,transmission:0,transparent:true,opacity:.9,envMapIntensity:2,clearcoat:1,clearcoatRoughness:.08});
flat(0,-.16,0,1000,.3,1000,groundMat);
let roads=[-240,-120,0,120,240],near=x=>Math.abs(x-Math.round(x/120)*120);
for(let r of roads)for(let j=0;j<2;j++){
 let at=(x,y,z,w,h,l,c)=>flat(j?z:r+x,y,j?r+x:z,w,h,l,c,cube,0,j?pi/2:0);
 at(0,.003+j*.004,0,12,.014,566,asphalt);
 for(let s of [-1,1]){for(let t=-300;t<=300;t+=120){at(s*5.6,.019,t,.1,.01,107,'!#e9dec8');at(s*.12,.02,t,.075,.01,107,'!#ffb45e')}}
 for(let z=-240;z<=240;z+=120)at(0,.032,z,11.8,.01,11.8,'#373643');
 for(let z=-260;z<280;z+=40){
 at(6.7,4,z,.18,8,.18,'#392c31');at(6.7,7.3,z,2.4,.14,.14,'#392c31');at(6.7,7.75,z+20,.035,.035,40,'#171624');at(5.65,7.19,z,.5,.1,.36,'!#ffde91')
 }
 for(let t=-264;t<=264;t+=24)if(near(t)>=9)for(let s of [-1,1]){at(s*6.08,.34,t,.06,.68,.06,'#20242f');at(s*6.08,.72,t,.11,.08,.11,'!#ffd189')}
}
let places=[['Blue Moon Motel',-10,-4,'#ff5b83','MOTEL'],['Last Stop Diner',-10,-120,'#56fff1','DINER'],['County Archives',110,-120,'#ffd18d','ARCHIVES'],['Mercy Chapel',230,0,'#ffddad','CHAPEL'],['KRVN Radio',-130,-240,'#ff624c','KRVN 66'],['Blackpine Cemetery',-250,120,'#bbaaff','BLACKPINE'],['Rook’s Garage',110,120,'#ffa955','GARAGE'],['Hollow Creek',-10,240,'#63e5e8','CREEK'],['Fire Watch',-130,0,'#edb276','LOOKOUT']].map(([name,x,z,c,title],i)=>({name,x,z,c,title,i}));
let blocks=[];
function block(x,z,w,l){blocks.push({x,z,w:w/2,l:l/2})}
function house(x,z,w,l,h,c){block(x,z,w,l);flat(x,h/2,z,w,h,l,c);flat(x,h,z,w+.55,.36,l+.55,'#242131');for(let side of [-1,1])for(let t=-l/2+2;t<l/2;t+=4)flat(x+side*(w/2+.02),2,z+t,.04,1.55,1.85,rand()>.48?'!#ffb76e':'#203142')}
let flickers=[],silhouettes=[],windowGlows=[],beacons=[],lightning=0,lightningNext=7,flickT=0;
for(let a of places){
 let {x,z,c,title,i}=a;
 flat(x-6,0,z,22,.045,32,'#514957');
 if(i==4||i==8){let h=i==4?42:17;for(let k=0;k<h;k+=4){for(let s of [-1,1]){flat(x-6+s*1.8,k+2,z,.22,4,.22,'#792d29');flat(x-6,k+2,z,.13,5.3,.13,'#e9b995',cube,0,0,s*.73)}flat(x-6,k+4,z,4,.2,3,'#423544')}glow(scene,x-6,h+2,z,7,7,'#ff1500');flat(x-6,h+2,z,.5,.6,.5,'!#ff2511')}
 else if(i==5){for(let n=0;n<32;n++){let xx=x-3-n%4*3,zz=z-11+Math.floor(n/4)*3;flat(xx,.65,zz,.3,1.3,.85,'#777583');flat(xx,.98,zz,.35,.15,1.25,'#777583')}}
 else if(i==7){flat(x-17,.05,z,23,.08,75,waterMat);for(let n=0;n<15;n++)flat(x-4-n,.27,z,.94,.2,4,'#865634')}
 else{
 house(x-9,z,11,i==0?30:19,5,i==3?'#b7a59c':'#734550');
 for(let n=-8;n<=8;n+=4){flat(x-3.4,1.42,z+n,.1,2.84,1.25,'#352636');flat(x-1,.0+1.6,z+n,.12,3.2,.12,'#d4bd9c')}
 flat(x-2,3.25,z,3.6,.2,21,'#393044');flat(x-.18,3.3,z,.07,.13,21,'!'+c);flat(x-3.38,4.85,z,.12,.15,20,'!'+c);
 if(i==3){flat(x-8,8,z,4,8,4,'#b5a69d');flat(x-8,15,z,3.3,7,3.3,'#313445',cone);flat(x-8,19,z,.17,3,.17,'!#ffdc92');flat(x-8,19.4,z,.17,.17,1.6,'!#ffdc92')}
 sign(scene,x-3.32,4.05,z,6,1.25,i?' '+title:'BLUE MOON',c,pi/2)
 }
 let sx=x+2,sz=z-6;flat(sx,2.85,sz,.17,5.7,.17,'#262433');let fs=sign(scene,sx,5.3,sz+.02,5.5,1.55,title,c);sign(scene,sx,5.3,sz-.02,5.5,1.55,title,c,pi);let fg=glow(scene,sx,5.3,sz+.1,9,4,c,.28);flickers.push({m:fs.material,g:fg,ph:rand()*9,o:.28});pool(scene,x,z,13,16,c,.32);
}
let countyX=9.5,countyZ=-16;flat(countyX,1.6,countyZ,.14,3.2,.14,'#2a2633');sign(scene,countyX,3.35,countyZ+.02,4.8,1.2,'HOLLOW CO.','#ffb36b');sign(scene,countyX,3.35,countyZ-.02,4.8,1.2,'HOLLOW CO.','#ffb36b',pi);glow(scene,countyX,3.35,countyZ+.1,7,3,'#ffb36b',.25);pool(scene,countyX,countyZ,8,8,'#ffb36b',.15);
for(let i=0;i<6;i++){let z=countyZ-8+i*4;flat(countyX+3.2,.55,z,.12,1.1,.12,'#2a2024');flat(countyX+3.2,.85,z,2.8,.1,.08,'#3a2c2a')}
[[8,-10],[15,-20],[20,-6],[-16,14],[-18,-18],[8,-18]].forEach(([x,z])=>{flat(x,.35,z,1.3,.7,1.3,'#1b2b2b',ball);flat(x+.8,.18,z+.4,.8,.35,.6,'#3a3444',ball)});
sign(scene,-13.32,2.7,-2,2.8,.7,'NO VACANCY','#ff5b83',pi/2);glow(scene,-13.32,2.7,-1.9,4,1.5,'#ff5b83',.25);
for(let i=0;i<100;i++){let x=rand()*520-260,z=rand()*520-260;if(near(x)<24||near(z)<22||places.some(a=>d(a,{x,z})<40)||blocks.some(b=>d(b,{x,z})<24))continue;house(x,z,12,14,4+rand()*6,'#544854')}
for(let i=0;i<2600;i++){let x=rand()*740-370,z=rand()*740-370;if(near(x)<10||near(z)<10||places.some(a=>d(a,{x,z})<23)||blocks.some(b=>d(b,{x,z})<11))continue;let h=4+rand()*12;batchTag='tree';flat(x,h*.21,z,.38,h*.42,.38,'#352530');for(let k=0;k<3;k++)flat(x,h*(.45+k*.2),z,h*(.22-.04*k),h*.56,h*(.22-.04*k),k?'#173635':'#132929',cone);batchTag=''}
function shaft(color){return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,uniforms:{uO:{value:.12},uC:{value:new T.Color(color)}},vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vE;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix)*normal);vE=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vE;uniform float uO;uniform vec3 uC;void main(){float along=pow(clamp(vUv.y,0.,1.),1.15);float face=abs(dot(normalize(vN),normalize(vE)));float a=along*mix(.32,1.,face)*uO;if(a<.003)discard;gl_FragColor=vec4(uC,a);}'})}
let lampCone=new T.ConeGeometry(1,1,14,1,true),lampShaft=shaft('#ffd7a4');lampShaft.uniforms.uO.value=.11;
function streetLamp(x,z,dx,dz){
 flat(x,3.9,z,.16,7.8,.16,'#1b202b');
 flat(x+dx*1.35,7.62,z+dz*1.35,dx?2.9:.16,.12,dz?2.9:.16,'#1b202b');
 let lx=x+dx*2.6,lz=z+dz*2.6;
 flat(lx,7.54,lz,dx?.56:.38,.1,dz?.56:.38,'!#ffe7b0');
 glow(scene,lx,6.3,lz,6.4,9,'#ffbf7d',.28);
 glow(scene,lx,7.46,lz,5.2,5.2,'#ffe2b0',.62);
 pool(scene,lx,lz,13,13,'#ffc98d',.28);
 obj(scene,lx,3.85,lz,6.6,7.5,6.6,lampShaft,lampCone);
}
[[7,22,-1,0],[-7,-26,1,0],[7,-70,-1,0],[-7,-112,1,0],[7,66,-1,0],[-7,112,1,0],[7,164,-1,0],[-7,-168,1,0],[24,7,0,-1],[-44,7,0,-1],[80,-7,0,1]].forEach(([x,z,dx,dz])=>streetLamp(x,z,dx,dz));
function shadeRidge(sh){sh.vertexShader='varying float vH;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');sh.fragmentShader='varying float vH;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat k=clamp(vH+.5,0.,1.);diffuseColor.rgb*=mix(.36,1.18,k);diffuseColor.rgb+=vec3(.55,.2,.12)*k*k*.48;');}function ridge(rad,col,n,base,hmin,hmax,off=0){let m=new T.MeshBasicMaterial({color:col,fog:false});m.onBeforeCompile=shadeRidge;for(let i=0;i<n;i++){let a=i/n*pi*2+off,h=hmin+rand()*(hmax-hmin);flat(rad*Math.sin(a),h*.47,rad*Math.cos(a),base,h,base*.95,m,cone)}}
ridge(448,'#3b2d59',64,118,36,88,.03);ridge(400,'#2b2448',52,100,28,66,.07);ridge(354,'#1f1b39',40,80,20,44,.02);
// ===== visual layer: wet road, roadside detail, place identity, lit windows, silhouettes =====
let puddleMat=new T.MeshPhysicalMaterial({color:'#2c4468',metalness:.2,roughness:.04,transparent:true,opacity:.72,envMapIntensity:2.1,clearcoat:1,clearcoatRoughness:.05}),skidMat=new T.MeshBasicMaterial({color:'#07070c',transparent:true,opacity:.55,depthWrite:false}),gravelMat=new T.MeshStandardMaterial({color:'#34323e',roughness:.95});
let roadSpot=(r,side,lx,lz,y,w,l,c,geo=cube,rot=0)=>flat(side?lx:r+lx,y,side?r+lz:lz,side?l:w,.012,side?w:l,c,geo,0,side*pi/2+rot);
for(let i=0;i<64;i++){let r=roads[Math.floor(rand()*roads.length)],side=i%2,lx=(rand()-.5)*9,lz=rand()*540-270;roadSpot(r,side,lx,lz,.034,1.6+rand()*3.2,3+rand()*7,['#1c1e29','#242633','#2e2f3d'][i%3],cube,(rand()-.5)*.35)}
for(let i=0;i<56;i++){let r=roads[Math.floor(rand()*roads.length)],side=i%2,lx=(rand()-.5)*9,lz=rand()*540-270;roadSpot(r,side,lx,lz,.036,.035+rand()*.04,2+rand()*6,'#0b0c13',cube,(rand()-.5)*1.4)}
for(let [r,side,lx,lz,an] of [[0,0,-2,-34,.2],[0,0,1.8,28,-.18],[-120,0,2.4,10,.45],[120,0,-2.2,-12,-.4],[0,1,26,-2.4,.3],[-120,1,-22,2.2,-.25],[0,0,2.4,-72,.55],[240,0,-2.6,20,.15]])for(let s of [-1,1])roadSpot(r,side,lx+s*.42,lz,.037,.16,5+rand()*4,skidMat,cube,an);
for(let r of roads){flat(r-6.35,.024,0,.55,.01,560,gravelMat);flat(r+6.35,.024,0,.55,.01,560,gravelMat);flat(0,.024,r-6.35,560,.01,.55,gravelMat);flat(0,.024,r+6.35,560,.01,.55,gravelMat)}
for(let i=0;i<180;i++){let r=roads[Math.floor(rand()*roads.length)],side=i%2,lx=(rand()>.5?1:-1)*(6.1+rand()*.9),lz=rand()*540-270;roadSpot(r,side,lx,lz,.032,.08+rand()*.22,.06+rand()*.28,['#484452','#262531','#5a5566'][i%3],cube,rand()*pi)}
for(let i=0;i<30;i++){let r=roads[Math.floor(rand()*roads.length)],side=i%2,lx=(rand()-.5)*11,lz=rand()*530-265,px=side?lx:r+lx,pz=side?r+lz:lz;obj(scene,px,.039,pz,1.2+rand()*2.2,.7+rand()*1.5,1,puddleMat,new T.CircleGeometry(1,14),-pi/2)}
for(let s of [-1,1])for(let z of [-80,-40,40,90,180]){flat(s*2.55,.035,z,.14,.012,26,skidMat);flat(s*3.15,.035,z,.14,.012,26,skidMat)}
let railV=(cx,z1,z2,sx)=>{let x=cx+sx*6.35,zc=(z1+z2)/2,len=Math.abs(z2-z1);flat(x,.64,zc,.09,.13,len,'#8b8e9c');flat(x,.34,zc,.06,.08,len,'#5b5f6c');for(let z=z1;z<=z2;z+=4)flat(x,.33,z,.1,.66,.1,'#3a3440')};
for(let sx of [-1,1]){railV(0,203,229,sx);railV(0,251,277,sx);railV(-240,86,110,sx);railV(-240,130,154,sx)}
function windowArt(type,col){return texture(256,192,q=>{let P=(x,b,s,cl)=>{q.fillStyle=cl;q.beginPath();q.arc(x,b-s*35,s*12,0,7);q.fill();q.beginPath();q.moveTo(x-s*21,b);q.quadraticCurveTo(x-s*19,b-s*23,x,b-s*25);q.quadraticCurveTo(x+s*19,b-s*23,x+s*21,b);q.closePath();q.fill()};let glowAt=(x,y,r,cl)=>{let rg=q.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,cl);rg.addColorStop(1,'#00000000');q.fillStyle=rg;q.fillRect(x-r,y-r,r*2,r*2)};let g=q.createLinearGradient(0,0,0,192);
if(type=='diner'){g.addColorStop(0,'#173b44');g.addColorStop(.55,'#12303a');g.addColorStop(1,'#1c1118');q.fillStyle=g;q.fillRect(0,0,256,192);q.fillStyle='#0c1b22';q.fillRect(0,118,256,74);q.fillStyle='#b36a4a';q.fillRect(0,124,256,8);q.fillStyle='#2a171f';q.fillRect(0,132,256,60);for(let i=0;i<5;i++){q.fillStyle='#d2a26a';q.beginPath();q.ellipse(30+i*46,140,12,4,0,0,7);q.fill();q.fillStyle='#171017';q.fillRect(28+i*46,140,4,30)}q.fillStyle='#3a1630';q.fillRect(20,46,52,80);q.fillStyle='#ff5b9b';q.beginPath();q.arc(46,68,20,pi,0);q.fill();q.fillStyle='#ffd27a';q.fillRect(28,80,36,4);q.fillRect(28,88,36,4);q.fillStyle='#e9d6b8';q.fillRect(194,104,18,18);q.fillStyle='#3a221c';q.fillRect(198,107,10,4);P(166,160,1.04,'#170d16');q.fillStyle='#e7d6bd';q.fillRect(158,130,16,26);glowAt(128,60,130,col+'33');q.fillStyle='#ffd69a';q.font='900 38px Impact,Arial';q.textAlign='center';q.fillText('EAT',130,46);q.fillStyle='#ff6b8a';q.fillRect(218,42,20,20)}
else if(type=='motel'){g.addColorStop(0,'#3a2236');g.addColorStop(.6,'#1e1628');g.addColorStop(1,'#110d18');q.fillStyle=g;q.fillRect(0,0,256,192);q.fillStyle='#4a2c2c';q.fillRect(0,128,256,12);q.fillStyle='#1d1420';q.fillRect(0,140,256,52);for(let i=0;i<4;i++)for(let j=0;j<3;j++){q.fillStyle='#c9a15e';q.fillRect(176+j*18,44+i*18,10,12);q.fillStyle='#0d0912';q.fillRect(178+j*18,47+i*18,3,4)}q.fillStyle='#2a1a22';q.fillRect(22,92,70,48);q.fillStyle='#ffd39a';q.beginPath();q.arc(46,84,15,0,7);q.fill();glowAt(46,84,50,'#ffcf8a88');q.fillStyle='#151020';q.fillRect(42,98,8,28);P(124,154,1.02,'#170e19');glowAt(128,70,120,col+'2e');q.fillStyle='#ffd69a';q.font='900 17px Courier New,monospace';q.textAlign='center';q.fillText('OFFICE',128,30)}
else if(type=='archives'){g.addColorStop(0,'#25301e');g.addColorStop(.6,'#161c1c');g.addColorStop(1,'#0d1012');q.fillStyle=g;q.fillRect(0,0,256,192);for(let r=0;r<4;r++){q.fillStyle='#3a2e22';q.fillRect(10,28+r*32,100,4);for(let i=0;i<12;i++){q.fillStyle=['#8a5a3a','#4a6a5a','#7a3a4a','#b08a4a'][i%4];q.fillRect(14+i*8,8+r*32+rand()*4,6,20)}}q.fillStyle='#2a1e1a';q.fillRect(150,128,96,8);q.fillRect(160,136,6,48);q.fillRect(232,136,6,48);q.fillStyle='#ffd27a';q.beginPath();q.moveTo(190,110);q.lineTo(220,110);q.lineTo(214,138);q.lineTo(196,138);q.closePath();q.fill();glowAt(205,104,48,'#ffd27a88');P(126,158,1.0,'#120e16');glowAt(128,70,120,col+'33');q.fillStyle='#ffd69a';q.font='900 13px Courier New,monospace';q.textAlign='center';q.fillText('ARCHIVES',204,22)}
else if(type=='chapel'){g.addColorStop(0,'#1c1e42');g.addColorStop(.6,'#12142c');g.addColorStop(1,'#0a0a18');q.fillStyle=g;q.fillRect(0,0,256,192);for(let i=0;i<4;i++){q.fillStyle=['#ff6b7a','#ffc46b','#6ba8ff','#b78cff'][i];q.beginPath();q.moveTo(168,28+i*22);q.lineTo(232,28+i*22);q.lineTo(236,48+i*22);q.lineTo(164,48+i*22);q.closePath();q.fill();q.fillStyle='#0b0b18';q.fillRect(166,48+i*22,68,4)}for(let i=0;i<3;i++){q.fillStyle='#241a2c';q.fillRect(24,122+i*22,112,10);q.fillRect(34,132+i*22,8,26);q.fillRect(118,132+i*22,8,26)}for(let i=0;i<6;i++){q.fillStyle='#ffd9a0';q.fillRect(150+i*16,108+((i%2)*8),3,12);glowAt(151+i*16,108+((i%2)*8),14,'#ffd9a088')}P(76,120,1.1,'#0c0a16');glowAt(200,60,100,'#8f9dff55');q.fillStyle='#ffd69a';q.font='900 14px Georgia,serif';q.textAlign='center';q.fillText('MERCY',44,34)}
else if(type=='garage'){g.addColorStop(0,'#3a2a1e');g.addColorStop(.6,'#201816');g.addColorStop(1,'#100d10');q.fillStyle=g;q.fillRect(0,0,256,192);q.fillStyle='#16141c';q.fillRect(150,60,92,104);for(let i=0;i<6;i++){q.fillStyle='#2a2630';q.fillRect(150,66+i*16,92,3)}q.fillStyle='#5a3a2a';q.fillRect(24,120,98,36);q.fillStyle='#120e14';q.fillRect(32,132,10,20);q.fillRect(56,136,10,16);q.fillRect(92,132,10,20);q.fillStyle='#3a6a7a';q.fillRect(42,108,56,14);q.fillStyle='#0c0a10';q.fillRect(46,112,12,6);q.fillRect(62,112,22,6);P(186,168,1.02,'#140e14');q.strokeStyle='#c9a15e';q.lineWidth=4;q.beginPath();q.moveTo(166,128);q.lineTo(178,116);q.stroke();q.fillStyle='#ffb45e';q.fillRect(22,38,80,10);glowAt(62,44,60,'#ffb45e66');q.fillStyle='#ffd69a';q.font='900 18px Impact,Arial';q.textAlign='center';q.fillText('ROOK',62,34)}
else if(type=='radio'){g.addColorStop(0,'#3a1620');g.addColorStop(.6,'#1c1018');g.addColorStop(1,'#0d0a10');q.fillStyle=g;q.fillRect(0,0,256,192);q.fillStyle='#1a161e';q.fillRect(18,112,140,56);for(let i=0;i<6;i++){q.fillStyle=['#ff4b3a','#ffb45e','#7dfcff','#ff4b3a'][i%4];q.fillRect(28+i*20,122,8,8);q.fillRect(28+i*20,136,8,8)}q.fillStyle='#0d0b12';q.fillRect(170,82,44,44);q.beginPath();q.arc(192,104,15,0,7);q.fill();q.strokeStyle='#ff5b4a';q.lineWidth=3;q.beginPath();q.moveTo(192,126);q.lineTo(192,152);q.stroke();P(76,150,1.3,'#120c14');q.strokeStyle='#b8c4dd';q.lineWidth=3;q.beginPath();q.arc(52,132,14,pi*.7,pi*1.3);q.stroke();glowAt(128,70,130,col+'38');q.fillStyle='#ff5b4a';q.font='900 16px Courier New,monospace';q.textAlign='center';q.fillText('ON AIR',128,34)}
else{g.addColorStop(0,'#3a2c22');g.addColorStop(.6,'#1c1820');g.addColorStop(1,'#0e0d14');q.fillStyle=g;q.fillRect(0,0,256,192);q.fillStyle='#2a1e22';q.fillRect(0,130,256,10);q.fillStyle='#120e16';q.fillRect(150,50,60,72);q.fillStyle='#a86a5a';q.fillRect(158,58,44,20);q.fillStyle='#ffd39a';q.beginPath();q.arc(62,92,14,0,7);q.fill();glowAt(62,92,48,'#ffcf8a88');q.fillStyle='#151020';q.fillRect(58,106,8,26);P(196,158,1.0,'#140e16');glowAt(128,70,120,col+'2a')}
q.fillStyle='#ffffff12';q.beginPath();q.moveTo(0,0);q.lineTo(74,0);q.lineTo(0,96);q.closePath();q.fill();q.fillStyle='#ffffff08';q.beginPath();q.moveTo(180,0);q.lineTo(256,0);q.lineTo(256,70);q.closePath();q.fill();q.fillStyle='#08070e';q.fillRect(0,0,256,9);q.fillRect(0,183,256,9);q.fillRect(0,0,9,192);q.fillRect(247,0,9,192);q.fillRect(124,0,8,192);q.fillRect(0,91,256,5);q.strokeStyle='#2e2436';q.lineWidth=3;q.strokeRect(13,13,230,166)})}
let winKind={0:'motel',1:'diner',2:'archives',3:'chapel',6:'garage'};
for(let p of places){let wt=winKind[p.i];if(!wt)continue;let ozs=p.i===0?[-11,-4,4,11]:[-6,0,6];for(let oz of ozs){obj(scene,p.x-3.42,2.05,p.z+oz,2.3,1.85,1,new T.MeshBasicMaterial({map:windowArt(wt,p.c)}),new T.PlaneGeometry,0,pi/2);let wg=glow(scene,p.x-3.15,2.1,p.z+oz,3.3,2.7,p.c,.13);windowGlows.push({g:wg,ph:rand()*9,o:.13})}}
// diner awning, rooftop cup, motel pool and vending machine
{let dp=places[1];for(let i=0;i<8;i++)flat(dp.x-2.9,3.25,dp.z-7+i*2,.65,.12,2,i%2?'#c9454a':'#ead8c0');flat(dp.x-8,6.2,dp.z+4,1.9,2.2,1.9,'#2c1c24',cyl);flat(dp.x-8,7.35,dp.z+4,2.1,.2,2.1,'#ff5b83');let hm=new T.Mesh(new T.TorusGeometry(.7,.09,6,16),mat('!#ff5b83'));hm.position.set(dp.x-7.05,6.2,dp.z+4);hm.rotation.y=pi/2;scene.add(hm);glow(scene,dp.x-8,6.6,dp.z+4,4.4,4.4,'#ff5b83',.32)}
{let mp=places[0];flat(mp.x+1.5,.06,mp.z+10,6,.08,9,waterMat);flat(mp.x+1.5,.14,mp.z+10,6.5,.07,9.5,'#6a6470');glow(scene,mp.x+1.5,.3,mp.z+10,8.5,10,'#5fd1ff',.18);obj(scene,mp.x-2.9,1.25,mp.z-11,.9,1.6,.7,new T.MeshBasicMaterial({color:'#143a4a'}));obj(scene,mp.x-2.42,1.3,mp.z-11,.62,.9,1,new T.MeshBasicMaterial({color:'#7dfcff'}),new T.PlaneGeometry);glow(scene,mp.x-2.3,1.4,mp.z-11,1.8,2,'#7dfcff',.3);for(let i=0;i<3;i++)flat(mp.x+3.3,.35,mp.z+3+i*2.4,1.6,.08,.6,'#3a3444')}
// archives columns and clock, chapel cross, garage pumps, radio studio, fire watch cabin
{let ap=places[2];for(let oz of [-5,-2,2,5]){flat(ap.x-3,2.1,ap.z+oz,.34,4.2,.34,'#9a8e8a');flat(ap.x-3,4.25,ap.z+oz,.55,.22,.55,'#b7a59c')}flat(ap.x-3,4.75,ap.z,1,1.8,.4,'#a99b92');obj(scene,ap.x-2.48,6.6,ap.z,1.4,1.4,1,new T.MeshBasicMaterial({map:texture(128,128,q=>{q.fillStyle='#ede2c4';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.strokeStyle='#3a2c2a';q.lineWidth=5;q.stroke();for(let i=0;i<12;i++){let a=i*pi/6;q.beginPath();q.moveTo(64+Math.cos(a)*48,64+Math.sin(a)*48);q.lineTo(64+Math.cos(a)*54,64+Math.sin(a)*54);q.stroke()}q.lineWidth=4;q.beginPath();q.moveTo(64,64);q.lineTo(64+Math.cos(-pi/3)*36,64+Math.sin(-pi/3)*36);q.stroke();q.beginPath();q.moveTo(64,64);q.lineTo(64+Math.cos(pi*.2)*46,64+Math.sin(pi*.2)*46);q.stroke();q.fillStyle='#3a2c2a';q.beginPath();q.arc(64,64,4,0,7);q.fill()})}),new T.PlaneGeometry,0,pi/2)}
{let cp=places[3];flat(cp.x-8,21.6,cp.z,.18,3.2,.18,'#ffdc92');flat(cp.x-8,21.8,cp.z,.18,.18,1.7,'#ffdc92');for(let i=0;i<5;i++)flat(cp.x+1.8,.55,cp.z-8+i*4,.55,1.1,.5,'#4a4558');glow(scene,cp.x-8,20.5,cp.z,3.4,3.4,'#ffdc92',.35)}
{let gp=places[6];for(let s of [-1,1]){flat(gp.x-1.2,2.6,gp.z+s*2.6,.18,3.8,.18,'#2b2533');flat(gp.x-1.2,1.1,gp.z+s*2.6,.5,1.4,.4,'#8a3a2e');obj(scene,gp.x-1.22,1.5,gp.z+s*2.6-.21,.36,.26,1,new T.MeshBasicMaterial({color:'#ffd27a'}),new T.PlaneGeometry);glow(scene,gp.x-1.2,1.5,gp.z+s*2.6-.25,1.4,1.4,'#ffb45e',.32)}flat(gp.x-1.2,4.55,gp.z,5.8,.22,7.2,'#2b2533');flat(gp.x-1.2,4.72,gp.z,5.4,.05,6.8,'#ff5b83');glow(scene,gp.x-1.2,4.5,gp.z,6,2.2,'#ff5b83',.16);for(let i=0;i<3;i++)flat(gp.x+1.6,.25+i*.34,gp.z-7,1.05,.32,.7,'#14121a',cyl)}
{let rp=places[4];flat(rp.x-1.2,1.6,rp.z+6,5,3.2,5.5,'#3a2f42');flat(rp.x-1.2,3.3,rp.z+6,5.6,.3,6,'#221a2b');obj(scene,rp.x+1.34,1.95,rp.z+6,2.2,1.6,1,new T.MeshBasicMaterial({map:windowArt('radio',rp.c)}),new T.PlaneGeometry,0,pi/2);let wg=glow(scene,rp.x+1.6,2,rp.z+6,3,2.4,rp.c,.16);windowGlows.push({g:wg,ph:rand()*9,o:.16});block(rp.x-1.2,rp.z+6,5,5.5);beacons.push(glow(scene,rp.x-6,45,rp.z,5,5,'#ff2a18',.75))}
{let fp=places[8];flat(fp.x-2,1.3,fp.z+5,4.2,2.6,4.5,'#3c302e');flat(fp.x-2,2.75,fp.z+5,4.8,.25,5.1,'#241d22');obj(scene,fp.x+.14,1.75,fp.z+5,1.8,1.25,1,new T.MeshBasicMaterial({map:windowArt('house',fp.c)}),new T.PlaneGeometry,0,pi/2);glow(scene,fp.x+.4,1.8,fp.z+5,2.6,2.2,fp.c,.16);block(fp.x-2,fp.z+5,4.2,4.5);beacons.push(glow(scene,fp.x-6,19.5,fp.z,4,4,'#ffb45e',.55))}
// cemetery arch and mausoleum, creek bridge and dock
{let cp=places[5];for(let s of [-1,1])flat(cp.x+2.6,2.3,cp.z+s*3.4,.6,4.6,.6,'#4a4658');flat(cp.x+2.6,4.75,cp.z,.7,.5,7.6,'#4a4658');sign(scene,cp.x+2.2,5.15,cp.z,5,1.1,'BLACKPINE','#bbaaff',pi/2);glow(scene,cp.x+2,5.2,cp.z,6,2.6,'#bbaaff',.2);flat(cp.x-10,2.1,cp.z-9,4.8,4.2,6,'#5a5668');flat(cp.x-10,4.3,cp.z-9,5.4,.4,6.6,'#3a3646');flat(cp.x-7.62,1.5,cp.z-9,.08,2.6,2.2,'#14111a',cube);for(let s of [-1,1])flat(cp.x-7.56,2.1,cp.z-9+s*1.5,.15,4.2,.3,'#777388');for(let i=0;i<3;i++){let tx=cp.x+3.4,tz=cp.z-11+i*9;flat(tx,.9,tz,.12,1.8,.12,'#2a1e22');flat(tx+.45,1.55,tz,.08,1.1,.08,'#2a1e22',cube,0,0,-.6);flat(tx-.4,1.45,tz,.08,1,.08,'#2a1e22',cube,0,0,.55)}for(let i=0;i<5;i++)glow(scene,cp.x-3+rand()*8,1,cp.z-10+rand()*20,2,2,'#bbaaff',.22);block(cp.x-10,cp.z-9,4.8,6)}
{let wp=places[7];flat(-17,.12,wp.z,27,.16,12,'#4b3529');for(let i=-13;i<=13;i+=2)flat(-17+i,.205,wp.z,.08,.02,12,'#2a1d18');for(let s of [-1,1]){flat(-17,.7,wp.z+s*5.8,27,.12,.12,'#8a7c66');for(let i=-12;i<=12;i+=4)flat(-17+i,.4,wp.z+s*5.8,.16,.8,.16,'#3a2a22')}let dock=group(scene,-24,.1,wp.z-14);obj(dock,0,0,0,2.2,.12,10,'#4b3529');for(let i=0;i<4;i++)obj(dock,0,.5,-3+i*2,.12,1,.12,'#33241d');glow(dock,0,1.1,3,2.4,2.4,'#ffcf96',.35);obj(dock,0,.2,-6,.9,.25,2.4,'#2a3440');glow(scene,-17,.3,wp.z,12,14,'#4fa8cc',.1)}
// billboards, water tower, wrecks
function billboard(x,z,txt,col){flat(x-3.2,3.4,z,.22,6.8,.22,'#1c1a26');flat(x+3.2,3.4,z,.22,6.8,.22,'#1c1a26');let sb=sign(scene,x,6.3,z,7.4,2.1,txt,col);let bg=glow(scene,x,6.3,z+.15,8,3,col,.18);flickers.push({m:sb.material,g:bg,ph:rand()*9,o:.18});block(x,z,7.4,1.2)}
billboard(12,-40,'66.6 FM','#ff624c');billboard(-12,32,'LAST STOP','#56fff1');billboard(12,-150,'NO SERVICE','#ff624c');billboard(-12,152,'BLACKPINE','#bbaaff');billboard(132,-100,'HOLLOW CO.','#ffb36b');billboard(-252,40,'66.6 FM','#ff624c');
function wreck(x,z,rot,col){let g0=group(scene,x,0,z);g0.rotation.y=rot;obj(g0,0,.45,0,1.9,.55,4.2,col);obj(g0,0,.88,.2,1.6,.45,1.9,col);obj(g0,0,.9,-1.1,1.55,.12,1.3,'#0b0c14',cube,-.15);for(let s of [-1,1])for(let j of [-1,1])obj(g0,s*.9,.28,j*1.35,.6,.55,.6,'#0c0b10',cyl,0,0,pi/2);obj(g0,0,.55,2.12,.9,.16,.1,'#29242e');glow(g0,0,.8,-2.2,1.6,1.4,col,.18);return g0}
wreck(9.8,-52,.5,'#3a3340');wreck(-232.2,100,2.2,'#2e3a44');wreck(-143.5,-224,1.2,'#40303a');
// water tower
{let wx=16,wz=38;block(wx,wz,7,7);for(let s of [-1,1])for(let j of [-1,1])flat(wx+s*2,wz+j*2,7.5,.28,15,.28,'#2a2534');for(let k=0;k<3;k++){flat(wx,3.5+k*4.2,wz,4.6,.18,4.6,'#2f2a3c');flat(wx,3.5+k*4.2,wz,4.6,.18,.18,'#2f2a3c',cube,0,0,0)}flat(wx,15.8,wz,6.4,5,6.4,'#3d3648',cyl);flat(wx,18.5,wz,6.9,.4,6.9,'#262130',cone);sign(scene,wx,15.9,wz+3.24,5.6,1.4,'HOLLOW CO.','#ffb36b');glow(scene,wx,18.8,wz,3,3,'#ff3b2a',.6);block(wx,wz,7,7)}
// Build a single indexed, vertex-coloured mesh per moving part. Profiles run
// bottom to top, with +Z facing forward. Radii and offsets are in world units.
// Fine woven grain on canvas and worn leather. Local projection keeps it
// attached to the animated pieces without a separate texture download.
const grain=dataTex(128,c=>{
 const pixels=c.createImageData(128,128);
 for(let i=0;i<128*128;i++){
  const v=215+Math.random()*36+((i^(i>>7))&1)*4;
  pixels.data.set([v,v,v,255],i*4)
 }
 c.putImageData(pixels,0,0)
});
const costume=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),
 fabric=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.9,bumpMap:grain,bumpScale:.0007}),
 hide=new T.MeshStandardMaterial({vertexColors:true,map:grain,bumpMap:grain,bumpScale:.00085,roughness:.63,metalness:.04}),
 brass=metal('#e3aa59',.6,.34);
class Sculpt{
 constructor(){this.pos=[];this.col=[];this.idx=[]}
 // Successive closed cross sections share vertices, including the back seam.
 surface(color,rows,n,sample){
  const base=this.pos.length/3,c=new T.Color(color),p=new V;
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   let k=base+i*n+j,l=base+i*n+(j+1)%n,shade=sample(p,i,2*pi*j/n)??1;
   this.pos.push(p.x,p.y,p.z);this.col.push(c.r*shade,c.g*shade,c.b*shade);
   if(i)this.idx.push(k-n,l-n,k,l-n,l,k);
   if(j>0&&j<n-1){
    if(!i)this.idx.push(base,l,k);
    if(i===rows-1)this.idx.push(base+i*n,k,l)
   }
  }
 }
 // Each row is [height, half width, depth radius, z, x, brightness].
 form(color,profile,n=16,power=1,shape){
  const round=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
  this.surface(color,profile.length,n,(p,i,t)=>{
   let [y,w,r,z=0,x=0,light=1]=profile[i];
   p.set(x+w*round(Math.sin(t)),y,z+r*round(Math.cos(t)));
   return light*(shape?.(p,t,i)??1)
  })
 }
 oval(color,x,y,z,w,h,r,n=12){
  const rows=[];
  for(let i=0;i<=n/2;i++){
   const a=(i*2/n-.5)*pi,f=Math.cos(a);
   rows.push([y+h*Math.sin(a),w*f,r*f,z,x,.88+.12*Math.sin(a)])
  }
  this.form(color,rows,n)
 }
 // Tapered curved seams, fingers, locks of hair and cloth edges.
 cord(color,r,points,end=1,n=6){
  const path=new T.CatmullRomCurve3(points.map(v=>new V(...v))),steps=(points.length-1)*3;
  const centers=path.getPoints(steps),{normals,binormals}=path.computeFrenetFrames(steps,false);
  this.surface(color,steps+1,n,(p,i,t)=>{
   let w=r*(1+(end-1)*i/steps);
   p.copy(centers[i]).addScaledVector(normals[i],Math.cos(t)*w).addScaledVector(binormals[i],Math.sin(t)*w)
  })
 }
 mesh(parent,material=costume,joint=null,waist=null){
  const geo=new T.BufferGeometry;
  geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
  if(material.map===grain){
   const uv=[];
   for(let i=0;i<this.pos.length;i+=3){
    let x=this.pos[i],y=this.pos[i+1],z=this.pos[i+2];
    uv.push((x+.72*z)*3.5,(y-.44*z)*3.5)
   }
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  geo.setIndex(this.idx);geo.computeVertexNormals();
  if(!joint){
   const mesh=new T.Mesh(geo,material);parent.add(mesh);return mesh
  }
  // Bind the garment in its rest pose. Blend a band either side of the
  // elbow or knee, and pin the tops of the trouser legs to the waistband.
  const bones=waist?[parent,joint,waist]:[parent,joint],indices=[],weights=[];
  for(let i=1;i<this.pos.length;i+=3){
   const y=this.pos[i],bend=T.MathUtils.smoothstep(joint.position.y-y,-.105,.105);
   const anchor=waist?T.MathUtils.smoothstep(y,-.175,-.021):0;
   indices.push(0,1,waist?2:0,0);weights.push(1-bend-anchor,bend,anchor,0)
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(geo,material);
  parent.add(mesh);parent.updateWorldMatrix(true,true);
  mesh.bind(new T.Skeleton(bones));
  return mesh
 }
}
// Fade the apparitions into mist. Normal blending keeps overlapping limbs
// and the coat from burning out against the night sky.
function spectralCloth(){
 const m=new T.MeshStandardMaterial({vertexColors:true,color:'#7392a5',emissive:'#417596',transparent:true,depthWrite:true,roughness:.9});
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying float ghostY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nghostY=position.y;');
  shader.fragmentShader='varying float ghostY;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float edge = 1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
    diffuseColor.a *= (.35+smoothstep(.05,1.6,ghostY))*(.85+.6*edge);
    diffuseColor.rgb += vColor.rgb*vec3(.25,.45,.65)*edge;
    totalEmissiveRadiance *= vColor.rgb;`)
 };
 return m
}
// Distant witnesses and the two apparitions share a clothed human silhouette.
function silhouette(parent,x,z,scale,col,hat=false,spirit=null){
 const g=group(parent,x,0,z),b=new Sculpt;
 const cloth=spirit?'#cfdfeb':col,shade=spirit?'#394973':col,trim=spirit?'#819abc':col;
 g.scale.setScalar(scale);
 b.form(cloth,[[.49,.29,.195,-.065],[.665,.247,.174,-.03],[.89,.2,.153,-.01],
  [1.11,.156,.125],[1.259,.168,.139],[1.39,.211,.151],[1.49,.227,.125],
  [1.55,.104,.088],[1.62,.064,.066,.025]],28,1,(p,t,i)=>{
  p.z+=Math.cos(7*t)*Math.max(0,4-i)*.008;
  if(!i)p.y+=.045*Math.cos(3*t);
  return .9+.15*Math.sin(t*7)
 });
 b.form(trim,[[1.073,.17,.134],[1.121,.161,.13]],18);
 b.form(col,[[1.565,.04,.049,.087],[1.614,.079,.097,.055],[1.69,.1,.125,.038],[1.766,.098,.115,.022],[1.825,.058,.072,.014],[1.84,.01,.02]],18);
 b.oval(col,0,1.66,.16,.013,.022,.019);
 b.cord(shade,.004,[[-.03,1.619,.151],[0,1.622,.155],[.03,1.619,.151]]);
 for(let v of [-1,1]){
  b.oval(shade,.044*v,1.691,.153,.023,.009,.008);
  b.cord(trim,.018,[[v*.119,1.528,.044],[v*.089,1.464,.126],[0,1.298,.154]],.55);
  const z=v*.058;
  b.form(trim,[[.08,.059,.071,z,.131*v],[.247,.064,.088,z-.02,.128*v],[.364,.07,.083,z-.004,.12*v],[.49,.068,.079,z+.03,.116*v],[.8,.092,.11,0,.098*v]],12);
  b.form(shade,[[.016,.077,.146,z+.053,.131*v],[.071,.079,.145,z+.053,.131*v],[.105,.067,.103,z+.02,.131*v],[.204,.067,.08,z,.131*v]],12);
  const wrist=v>0?.17:.071;
  b.form(cloth,[[.913,.053,.061,wrist,.285*v],[.996,.056,.072,wrist*.61,.311*v],[1.16,.062,.069,-.014,.298*v],[1.36,.077,.083,0,.257*v],[1.48,.069,.079,0,.215*v],[1.514,.018,.025,0,.195*v]],14);
  b.oval(col,.285*v,.882,wrist+.015,.039,.072,.05);
  for(let j=-1;j<=1;j++)b.cord(col,.014,[[v*.284,.86,wrist+j*.026],[v*.279,.809,wrist+.02+j*.026],[v*.264,.783,wrist+.028+j*.026]],.59)
 }
 if(hat){
  b.form(shade,[[1.742,.225,.202,.034],[1.757,.225,.202,.034],[1.772,.13,.147,.034],[1.874,.112,.122,.034],[1.89,.094,.108,.034]],24)
 }else{
  b.form(shade,[[1.38,.142,.065,-.086],[1.578,.126,.093,-.069],[1.687,.113,.115,-.003],[1.785,.119,.138,.022],[1.832,.089,.109,.019],[1.867,.031,.043,.021]],22);
  for(let v of [-1,1]){
   b.cord(shade,.033,[[.028*v,1.817,.092],[.092*v,1.754,.112],[.098*v,1.654,.082],[.127*v,1.529,.112],[.115*v,1.343,.196]],.08);
   b.cord(shade,.047,[[.062*v,1.803,.046],[.095*v,1.668,.023],[.118*v,1.529,-.025],[.173*v,1.331,-.084]],.34)
  }
 }
 b.mesh(g,spirit||costume);
 return g
}
{let gp=places[6],ch=places[3],mp=places[0];let s1=silhouette(scene,gp.x-1.2,gp.z+3.8,1.02,'#130f18');silhouettes.push({g:s1,ph:.6});let s2=silhouette(scene,ch.x-2.2,ch.z+7.5,1.06,'#0d0b16');silhouettes.push({g:s2,ph:1.9});let s3=silhouette(scene,mp.x-2.9,mp.z-9.2,1.0,'#120e18');silhouettes.push({g:s3,ph:3.1})}
let lightSpots=places.filter(p=>[0,1,3,4,6].includes(p.i)).map(p=>({x:p.x+1.5,y:4.2,z:p.z-4,c:p.c,b:22,dist:24,ph:p.i*.7}));
lightSpots.push({x:4.4,y:7,z:22,c:0xffc58a,b:140,dist:30,ph:0});
let placeLights=[0,1].map(()=>{let l=new T.PointLight(0xffffff,0,24,2);scene.add(l);return l});
for(let {geo,m,arr,tag} of batches.values()){
 let parts=[arr];
 if(arr.length>150){let mp=new Map;for(let mx of arr){let k=Math.floor((mx.elements[12]+400)/200)*100+Math.floor((mx.elements[14]+400)/200);let l=mp.get(k);if(!l)mp.set(k,l=[]);l.push(mx)}parts=[...mp.values()]}
 let tiled=parts.length>1;
 for(let part of parts){let mesh=new T.InstancedMesh(geo,m,part.length);part.forEach((a,i)=>mesh.setMatrixAt(i,a));if(tiled){mesh.frustumCulled=true;mesh.computeBoundingSphere()}else mesh.frustumCulled=false;if(tag==='tree')mesh.layers.set(2);mesh.receiveShadow=!m.transparent;mesh.castShadow=!m.transparent&&!m.map&&!m.isMeshBasicMaterial;scene.add(mesh)}
}
let car=group(),hero=group(),chassis=group(car),legs=[],arms=[],wheels=[],knees=[],elbows=[],feet=[],steerWheels=[],tailGlows=[],headGlows=[],headBeams=[],smokePuffs=[],exhaustTips=[],interior,glassCabin,windshield,brakeGlow,rearRefl,windRefl,mirrorRT,mirrorCam,mirrorMat,mirrorMesh,mirrorGhost,mirrorGhostT=8,mirrorGhostOn=0,steerWheel,dashCam=false,apparLife=0,apparNext=18,apparX=0,apparZ=0,hlNext=6,hlT=0,exT=0,tireT=0,dustT=0,mirrorGhostM,mirrorGrp,apparition,apparMat,apparGlow,tailK=0,ponytail,scarfTail,vDir=new V,vFocus=new V;
function auto(...args){return obj(chassis,...args)}
let paint=new T.MeshPhysicalMaterial({color:'#24567a',metalness:.82,roughness:.18,emissive:'#0c2032',emissiveIntensity:.42,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.55}),paint2=new T.MeshPhysicalMaterial({color:'#3c7ea6',metalness:.72,roughness:.2,emissive:'#102838',emissiveIntensity:.34,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.4}),chrome=metal('#e7eef6',.98,.1),glassMat=new T.MeshPhysicalMaterial({color:'#143044',metalness:.94,roughness:.035,emissive:'#0e2c40',emissiveIntensity:.32,clearcoat:1,envMapIntensity:1.85}),rearGlass=new T.MeshPhysicalMaterial({color:'#0b1c2c',metalness:.97,roughness:.03,emissive:'#071520',emissiveIntensity:.22,clearcoat:1,clearcoatRoughness:.025,envMapIntensity:2.2});chrome.envMapIntensity=2.2;
pool(car,0,0,4.3,7.6,'#000006',.96);
auto(0,.5,0,2.06,.38,5.02,paint);
auto(0,.78,0,2.17,.34,4.98,paint2);
auto(0,.97,-1.54,1.94,.11,1.92,paint);
auto(0,1,.21,1.9,.1,1.22,paint);
for(let s of [-1,1]){
 auto(s*.3,1.035,-1.54,.19,.018,1.9,'#d6c08e');
 auto(s*1.04,.71,-1.56,.17,.34,1.26,paint2);auto(s*1.04,.71,1.56,.17,.34,1.26,paint2);
 auto(s*1.085,.86,0,.035,.055,4.7,chrome);
 auto(s*1.13,1.03,-.46,.22,.1,.12,paint);auto(s*1.25,1.03,-.46,.03,.16,.2,chrome);
 auto(s*.68,.72,-2.56,.34,.22,.09,'!#fff6dc',ball);headGlows.push(glow(chassis,s*.68,.72,-2.68,1.9,1.7,'#ffe4b0',.7));
 auto(s*.64,.815,2.6,.62,.055,.055,'!#ff3522');auto(s*.64,.735,2.6,.62,.045,.055,'!#ff5a22');auto(s*.64,.78,2.66,.3,.028,.018,'!#ffd0c2');auto(s*.9,.775,2.6,.16,.1,.06,'!#ffb24d');tailGlows.push(glow(chassis,s*.66,.78,2.72,2.3,1.8,'#ff2b18',.62));
 auto(s*.55,.24,2.7,.07,.07,.18,metal('#8b929e',.9,.2),cyl,pi/2);auto(s*.55,.24,2.79,.045,.045,.02,'#0a0a0f',cyl,pi/2);auto(s*.8,.45,2.7,.08,.25,.08,chrome);
 auto(s*1.09,.9,-1.58,.03,.03,.95,chrome);auto(s*1.09,.9,1.58,.03,.03,.95,chrome);auto(s*1.09,.94,0,.015,.02,4.6,'#d6c08e');
}
let beamCone=new T.ConeGeometry(1,1,20,1,true),beamFar=shaft('#ffe6b8'),beamNear=shaft('#fff6dc');for(let s of [-1,1]){let a=obj(chassis,s*.68,1.02,-10.2,2.4,15.2,1.15,beamFar,beamCone,pi/2);a.userData.base=.12;headBeams.push(a);let b=obj(chassis,s*.68,.98,-7.7,1.25,10.2,.75,beamNear,beamCone,pi/2);b.userData.base=.2;headBeams.push(b)}
auto(0,.72,-2.56,1.02,.24,.08,'#090c14');
for(let i=-2;i<=2;i++)auto(i*.18,.72,-2.61,.05,.2,.03,chrome);
auto(0,.4,2.6,2.22,.15,.2,chrome);auto(0,.4,-2.6,2.22,.15,.2,chrome);auto(0,.78,2.59,1.92,.28,.05,'#080b12');
glassCabin=auto(0,1.2,.3,1.68,.36,1.98,glassMat);auto(0,1.42,.38,1.62,.1,1.46,paint2);
windshield=auto(0,1.22,-.62,1.64,.05,.62,glassMat,cube,-.5);auto(0,1.22,1.28,1.64,.05,.58,glassMat,cube,.58);
for(let s of [-1,1]){
 auto(s*.86,1.22,.32,.055,.42,.09,paint2);auto(s*.87,1.22,1.08,.055,.38,.08,paint2);auto(s*.87,1.22,-.42,.055,.42,.09,paint2);
 auto(s*1.09,.8,.25,.02,.38,.035,'#0a111c');auto(s*1.1,.92,-.22,.027,.055,.24,chrome);
}
auto(0,1.06,2.28,1.82,.06,.32,paint2);auto(0,1.09,2.44,1.7,.02,.04,chrome);
auto(0,1.24,1.48,1.42,.035,.72,rearGlass,cube,.46);auto(-.3,1.32,1.48,.45,.012,.025,'#3a6a86',cube,.46);
let reflTex=texture(256,128,c=>{c.clearRect(0,0,256,128);let g=c.createLinearGradient(0,0,256,128);g.addColorStop(0,'#ffffff00');g.addColorStop(.32,'#bfe6ff44');g.addColorStop(.46,'#ffffffcc');g.addColorStop(.54,'#9fd3ff44');g.addColorStop(.7,'#ffffff00');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,128);c.fillStyle='#ffffff88';c.fillRect(18,18,130,4);c.fillRect(70,30,150,3)});let reflMat=new T.MeshBasicMaterial({map:reflTex,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});rearRefl=obj(chassis,0,1.285,1.5,1.32,.64,1,reflMat,new T.PlaneGeometry,-pi/2+.46);windRefl=obj(chassis,0,1.25,-.64,1.5,.52,1,reflMat,new T.PlaneGeometry,-pi/2-.5);
for(let s of [-1,1])auto(s*.72,1.24,1.48,.03,.03,.74,chrome,cube,.46);
auto(0,1.08,1.86,1.42,.03,.03,chrome);auto(0,1.44,1.12,.5,.025,.02,'!#ff2b1e');
auto(0,1.48,.38,1.46,.03,1.28,'#0b1622');for(let s of [-1,1])auto(s*.8,1.44,.38,.025,.025,1.4,chrome);auto(0,1.42,1.12,1.42,.03,.03,chrome);
auto(0,1.5,.95,.012,.35,.012,'#1a1a1a');auto(0,1.68,.95,.03,.03,.03,'#ff5b4a');
auto(0,1.02,2.1,1.6,.02,.02,chrome);auto(0,1.02,1.95,1.7,.012,.02,'#0a111c');auto(0,.95,2.6,.12,.07,.02,chrome);
for(let s of [-1,1])for(let j of [-1,1]){
 let w=group(car,s*.98,.44,j*1.58);wheels.push(w);if(j<0)steerWheels.push(w);
 obj(w,0,0,0,.445,.34,.445,'#08080e',cyl,0,0,pi/2);obj(w,s*.19,0,0,.285,.04,.285,chrome,cyl,0,0,pi/2);obj(w,s*.215,0,0,.19,.05,.19,'#151a26',cyl,0,0,pi/2);obj(w,s*.245,0,0,.065,.055,.065,chrome,cyl,0,0,pi/2);
 for(let k=0;k<5;k++){let a=k*pi*2/5;obj(w,s*.235,Math.cos(a)*.115,Math.sin(a)*.115,.035,.075,.045,'#aeb8c6',cube,a,0,0)}
}
for(let s of [-1,1]){let sp=new T.SpotLight(0xffe2ae,380,48,.52,.68,1.6);sp.position.set(s*.68,.78,-2.35);sp.target.position.set(s*.5,0,-18);chassis.add(sp,sp.target)}
sign(chassis,0,.65,2.65,.68,.235,'NOX 71','#ffdf99');
for(let s of [-1,1]){pool(car,s*.75,-6.2,4.2,12.5,'#fff0be',.36);pool(car,s*.73,3.0,1.7,2.8,'#ff2619',.36)}
pool(car,0,-7.2,5.2,9,'#ffe7b0',.16);
brakeGlow=glow(chassis,0,.95,2.75,3.2,1.8,'#ff2a18',0);
interior=group(chassis,0,0,0);interior.visible=false;
obj(interior,0,1.04,-.44,1.62,.18,.46,'#120f1a');obj(interior,0,1.2,-.52,1.66,.055,.3,'#1f1926');obj(interior,0,1.235,-.64,1.66,.02,.05,'#2b2434');
obj(interior,-.36,1.225,-.42,.34,.1,.06,'#0a0810');obj(interior,-.45,1.225,-.385,.08,.08,.02,'!#ffb45e',cyl,pi/2);obj(interior,-.32,1.225,-.385,.08,.08,.02,'!#7dfcff',cyl,pi/2);obj(interior,.08,1.14,-.36,.24,.08,.04,'#0a0810');obj(interior,.02,1.13,-.33,.04,.03,.02,'!#7dfcff');obj(interior,.12,1.13,-.33,.04,.03,.02,'!#ff5b4a');
steerWheel=new T.Mesh(new T.TorusGeometry(.14,.022,8,24),mat('#241d2c'));steerWheel.position.set(-.34,1.08,-.5);steerWheel.rotation.x=-1.2;interior.add(steerWheel);obj(steerWheel,0,0,0,.25,.024,.03,'#2f2738');obj(steerWheel,0,0,0,.024,.25,.03,'#2f2738');obj(interior,-.34,1.02,-.42,.07,.07,.28,'#1b1624',cube,-.55);
let dl=new T.PointLight(0xffb36b,.55,2.2,2);dl.position.set(-.2,1.3,-.1);interior.add(dl);
mirrorRT=new T.WebGLRenderTarget(256,88);mirrorRT.texture.colorSpace=T.SRGBColorSpace;mirrorCam=new T.PerspectiveCamera(34,256/88,.1,200);mirrorCam.layers.enable(1);mirrorMat=new T.MeshBasicMaterial({map:mirrorRT.texture,toneMapped:false});mirrorMat.color.setScalar(.95);
mirrorGrp=group(interior,-.1,1.515,-.635);obj(mirrorGrp,0,.07,-.035,.009,.08,.009,'#2a2334');obj(mirrorGrp,0,.045,-.02,.012,.012,.08,'#2a2334',cube,-.5);obj(mirrorGrp,0,0,0,.16,.062,.028,'#0a0810',cube,-.12);
mirrorMesh=new T.Mesh(new T.PlaneGeometry(.132,.046),mirrorMat);mirrorMesh.position.set(0,0,.016);mirrorMesh.rotation.x=-.12;mirrorGrp.add(mirrorMesh);
mirrorGhostM=spectralCloth();
mirrorGhost=silhouette(scene,0,0,1.24,'#ffffff',true,mirrorGhostM);
mirrorGhost.traverse(o=>o.layers.set(1));mirrorGhost.visible=false;
apparMat=spectralCloth();
apparition=silhouette(scene,0,0,1.54,'#ffffff',false,apparMat);
apparGlow=glow(apparition,0,1,0,2.3,3.4,'#bfe8ff',.3);apparition.visible=false;
car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
// The investigator. The spine turns above the hips and the head can track
// independently so the pack, collar and hair stay anchored during a stride.
const spine=group(hero,0,1,0),torso=group(spine,0,-1,0),head=group(torso,0,1.61,.02);
torso.scale.x=.93;
head.scale.set(1.09,1.02,1.02);
const leather='#914428',leatherD='#52261d',denim='#394c62',skin='#cc8765',
 hair='#46201c',lock='#6b3323',stitch='#d69251',lining='#30222a',scarf='#b52222';
const eyelids=group(head,0,.133,0);
function makeHead(){
 const face=new Sculpt,detail=new Sculpt,eyes=new Sculpt,mane=new Sculpt;
 // Recess the orbits under the brow, lift the cheeks and bring the bridge
 // out of the same continuous surface as the forehead and jaw.
 const cheek=(x,y,w,h)=>Math.exp(-x*x/(w*w)-y*y/(h*h));
 face.form(skin,[
  [.009,.022,.028,.069],[.013,.037,.047,.057],[.024,.053,.068,.041],
  [.044,.073,.09,.016],[.054,.079,.1,.01],[.064,.084,.108,.004],
  [.076,.09,.112,0],[.083,.093,.115,-.003],[.089,.095,.119,-.006],
  [.095,.097,.121,-.008],[.104,.1,.124,-.01],[.115,.103,.126,-.012],
  [.125,.104,.127,-.013],[.135,.105,.126,-.013],[.144,.106,.126,-.013],
  [.154,.107,.129,-.013],[.165,.108,.13,-.013],[.181,.11,.13,-.014],
  [.201,.109,.13,-.018],[.228,.106,.124,-.023],[.251,.093,.114,-.027],
  [.276,.06,.075,-.03],[.285,.021,.033,-.03]
 ],64,.87,p=>{
  if(p.z<.035)return .78;
  const x=Math.abs(p.x),y=p.y,socket=cheek(x-.043,y-.135,.032,.019);
  const tip=cheek(x,y-.093,.016,.014),bridge=cheek(x,y-.112,.012,.044);
  p.z+=.023*tip+.016*bridge+.007*cheek(x-.053,y-.108,.03,.021)-.009*socket;
  return .98-.41*socket-.31*cheek(x,y-.079,.023,.006)-.18*cheek(x,y-.01,.09,.023)
 });
 for(let v of [-1,1]){
  face.oval(skin,.106*v,.116,-.001,.017,.032,.021);
  face.oval('#a0523e',.114*v,.117,.011,.009,.018,.009);
  detail.oval('#efbf72',.114*v,.09,.01,.007,.009,.007);
  face.oval(skin,.012*v,.09,.117,.009,.007,.008);
  face.oval('#713931',.011*v,.086,.124,.004,.0019,.0025);
  // Taper the lids into the outer corners.
  eyes.oval('#dfc5a6',v*.042,.133,.098,.021,.009,.009,16);
  eyes.oval('#291916',v*.041,.134,.106,.009,.009,.004);
  eyes.oval('#7d5b39',v*.041,.132,.109,.0065,.0065,.002);
  eyes.oval('#100e12',v*.041,.134,.11,.004,.006,.002);
  eyes.oval('#fff5da',v*.041-.003,.137,.112,.0022,.002,.0015,8);
  eyes.cord('#2b1115',.0028,[[v*.019,.132,.109],[v*.035,.142,.108],[v*.053,.143,.102],[v*.066,.138,.097],[v*.076,.141,.092]],.45);
  eyes.cord('#813e36',.0016,[[v*.021,.132,.107],[v*.044,.125,.105],[v*.061,.131,.099],[v*.066,.138,.096]],.6);
  detail.cord('#401c19',.006,[[v*.018,.156,.116],[v*.04,.162,.113],[v*.06,.165,.105],[v*.078,.157,.09]],.32,8);
  for(let i=0;i<4;i++)detail.oval('#a05b44',v*(.046+i*.006),.106+Math.sin(i*4)*.004,.111-i*.003,.0016,.0013,.0013,6);
  detail.cord('#8e3834',.004,[[0,.061,.114],[v*.009,.063,.114],[v*.018,.061,.112],[v*.031,.058,.106]],.3);
  detail.cord('#ab5547',.005,[[0,.055,.113],[v*.014,.055,.112],[v*.03,.058,.106]],.22);
  detail.cord('#542326',.0014,[[0,.059,.117],[v*.014,.059,.115],[v*.03,.058,.106]],.6)
 }
 face.mesh(head);detail.mesh(head);
 eyes.mesh(eyelids).position.y=-eyelids.position.y;
 // Swept auburn hair, curved hairline and loose temple strands.
 mane.form(hair,[[.172,.111,.139,-.021],[.195,.119,.15,-.026],[.231,.122,.147,-.03],[.269,.103,.133,-.033],[.297,.073,.087,-.038],[.31,.033,.042,-.04],[.312,.005,.008,-.04]],48,1,(p,t,i)=>{
  const back=.5-.5*Math.cos(t),groove=Math.cos(24*t+i*.45);
  p.y+=(.036-.17*back+.008*Math.sin(3*t))*(1-i/6);
  p.z+=.0015*groove-.027*back**2*Math.sin(i*pi/6);
  p.x*=1+.09*back;
  return .92+groove*.18
 });
 for(let v of [-1,1]){
  for(let i=0;i<6;i++){
   const strand=[[v*(.025+i*.006),.213+i*.011,.089-i*.011],[v*(.084-i*.004),.204+i*.016,.079-i*.019],[v*(.117-i*.006),.163+i*.021,-.021-i*.009],[v*(.091-i*.008),.142+i*.02,-.128-i*.006],[.028,.158,-.18]];
   mane.cord(i%2?hair:lock,.016,strand,.55,8);
   mane.cord('#82402c',.002,strand.map(([x,y,z])=>[x+v*.012,y+.008,z+.004]),.25)
  }
  mane.cord(hair,.014,[[v*.067,.217,.062],[v*.1,.187,.066],[v*.105,.143,.056],[v*.099,.111,.053],[v*.113,.069,.065],[v*.093,.037,.078]],.05,8);
  mane.cord(lock,.005,[[v*.071,.207,.06],[v*.113,.145,.065],[v*.113,.114,.077],[v*.109,.09,.081]],.1)
 }
 mane.cord(hair,.022,[[-.046,.247,.06],[-.023,.234,.112],[.047,.209,.114],[.087,.182,.087],[.093,.128,.072]],.09,10);
 mane.cord(lock,.007,[[-.046,.25,.077],[.006,.235,.132],[.063,.199,.111],[.091,.174,.087]],.3);
 for(let j=-3;j<=3;j++){
  const x=j*.027;
  mane.cord(j%2?hair:lock,.01,[[x,.259,.004],[x,.302-.004*j*j,-.042],[x,.257-.003*j*j,-.147],[x*.83,.205,-.181+Math.abs(x)*.27],[.036,.151,-.18]],.36)
 }
 mane.mesh(head,hide);
 ponytail=group(head,.036,.16,-.184);
 const tail=new Sculpt;
 tail.form(hair,[[-.423,.006,.01,-.072,.076],[-.352,.029,.028,-.044,.047],[-.283,.045,.039,-.05,.037],[-.193,.056,.048,-.066,.056],[-.095,.055,.047,-.048,.046],[-.03,.043,.044,-.016,.01],[.01,.035,.036],[.036,.016,.018]],24,1,(p,t,i)=>{
  let f=Math.sin(t*9+i*.4);p.x+=.002*f;return 1+f*.31
 });
 for(let j=0;j<9;j++){
  let t=j*2*pi/9,x=Math.sin(t),z=Math.cos(t);
  tail.cord(j%3?lock:hair,.011,[[.032*x,0,.032*z],[.047+.048*x,-.105,.043*z-.05],[.05+.051*x,-.224,.043*z-.058],[.042+.033*x,-.326,.032*z-.042],[.084+.03*x,-.396+.045*z,-.07]],.12)
 }
 tail.mesh(ponytail,hide);
 obj(ponytail,.005,-.027,-.012,.048,.032,.049,brass,cyl,.44,0,.23)
}
makeHead();
function makeJacket(){
 const coat=new Sculpt,wrap=new Sculpt;
 coat.form(skin,[[1.49,.09,.082],[1.56,.074,.074],[1.635,.06,.063,.013],[1.71,.072,.074,.022]]);
 coat.form(leather,[
  [1.044,.184,.14,0,0,.5],[1.087,.196,.147],[1.104,.209,.15],[1.137,.19,.139],
  [1.159,.194,.147],[1.186,.176,.137],[1.23,.174,.137],[1.31,.19,.145,.01],
  [1.39,.218,.166,.021],[1.445,.226,.156,.014],[1.504,.246,.128],
  [1.539,.221,.103],[1.571,.121,.09],[1.58,.081,.071]
 ],32,.92,(p,t,i)=>{
  const fold=Math.sin(5*t+i*.76);
  p.y+=.009*fold;p.z+=fold*.004;
  return .94+.1*fold-.32*Math.pow(Math.abs(Math.sin(t)),6)
 });
 coat.form(lining,[[1.028,.191,.148],[1.041,.196,.15],[1.082,.196,.149],[1.09,.19,.143]],32,.88);
 coat.form('#33242a',[[1.095,.008,.012,.146],[1.26,.041,.025,.139],[1.35,.057,.034,.161],[1.415,.081,.038,.16],[1.459,.103,.043,.139],[1.538,.116,.046,.076]],20,.75);
 for(let v of [-1,1]){
  coat.cord(leatherD,.016,[[v*.009,1.073,.153],[v*.021,1.238,.154],[v*.056,1.378,.19],[v*.104,1.487,.146],[v*.129,1.554,.06]]);
  coat.cord(stitch,.004,[[v*.008,1.073,.169],[v*.02,1.238,.17],[v*.055,1.378,.206],[v*.104,1.487,.162],[v*.129,1.554,.077]]);
  coat.form('#72351f',[[1.344,.008,.011,.195,v*.067],[1.436,.047,.02,.173,v*.097],[1.516,.048,.027,.128,v*.126],[1.565,.027,.023,.068,v*.12]],12,.75);
  coat.oval('#e7b069',v*.11,1.446,.195,.01,.01,.006);
  coat.cord(leatherD,.014,[[v*.101,1.121,.139],[v*.14,1.182,.094],[v*.175,1.24,.044]]);
  coat.cord(stitch,.0038,[[v*.101,1.122,.151],[v*.145,1.182,.105],[v*.182,1.24,.049]]);
 }
 coat.oval('#e7b069',0,1.214,.17,.011,.024,.009);
 coat.mesh(torso,hide);
 // Folded knit scarf, dipping across the chest.
 wrap.form(scarf,[[1.485,.104,.135,.041,0,.55],[1.51,.139,.156,.032],[1.536,.151,.157,.02],[1.555,.14,.133,.013,0,.7],[1.574,.15,.146,.012],[1.61,.137,.119,.01],[1.622,.102,.094,.011],[1.61,.07,.072]],32,1,(p,t,i)=>{
  p.y+=.018*Math.sin(t+i*.34)-.032*Math.cos(t);return .91+.12*Math.sin(4*t+i)
 });
 wrap.cord('#e6522c',.009,[[-.145,1.567,.041],[-.103,1.529,.136],[.008,1.511,.182],[.118,1.546,.112],[.141,1.578,.023]]);
 wrap.oval(scarf,-.119,1.555,-.1,.064,.056,.066);
 wrap.mesh(torso,fabric);
 scarfTail=group(torso,-.134,1.56,-.108);
 const ends=new Sculpt;
 ends.form(scarf,[[-.41,.052,.01,-.258,-.104],[-.356,.058,.012,-.253,-.12],[-.255,.053,.013,-.221,-.098],[-.172,.062,.016,-.188,-.059],[-.061,.048,.022,-.111,-.036],[0,.03,.031]],16,.72,(p,t,i)=>{
  p.y+=.021*Math.sin(t+i*.4);p.z+=.009*Math.cos(4*t+i);return .91+.19*Math.sin(4*t)
 });
 for(let j=0;j<2;j++)ends.cord(j?'#ef9d4b':'#7c1d20',.006,[[-.17,-.348+j*.024,-.265],[-.119,-.368+j*.024,-.272],[-.065,-.386+j*.024,-.267]]);
 ends.mesh(scarfTail,fabric)
}
function makePack(){
 const bag=new Sculpt,canvas='#6f6149',edge='#372525',strap='#663523',gold='#ebae58';
 bag.form(canvas,[[1.005,.124,.071,-.206,0,.56],[1.038,.192,.106,-.21],[1.092,.203,.109,-.21],[1.32,.209,.112,-.214],[1.406,.196,.101,-.198],[1.451,.151,.079,-.177],[1.46,.103,.06,-.169]],24,.58,(p,t,i)=>{
  p.z+=.005*Math.sin(6*t+i);return .9+.09*Math.cos(6*t+i)
 });
 bag.form('#534737',[[1.033,.138,.035,-.318],[1.059,.164,.058,-.315],[1.21,.168,.062,-.315],[1.242,.147,.046,-.313]],20,.49);
 bag.form('#887456',[[1.214,.163,.048,-.3,0,.65],[1.236,.196,.063,-.296],[1.364,.201,.061,-.292],[1.412,.178,.049,-.273],[1.452,.145,.038,-.228]],24,.52,(p,t,i)=>{
  if(i<2)p.y+=.024*Math.sin(t)**2
 });
 bag.cord(edge,.009,[[-.192,1.274,-.327],[-.13,1.239,-.36],[0,1.222,-.358],[.13,1.239,-.36],[.192,1.274,-.327]]);
 for(let v of [-1,1]){
  // Shoulder harness and fasteners.
  bag.cord(edge,.031,[[v*.19,1.143,-.232],[v*.208,1.2,-.067],[v*.187,1.324,.107],[v*.16,1.453,.134],[v*.171,1.54,.051],[v*.167,1.533,-.087],[v*.147,1.365,-.236]]);
  bag.cord('#ab6536',.006,[[v*.195,1.332,.128],[v*.165,1.45,.163],[v*.175,1.553,.073],[v*.173,1.553,-.086]]);
  bag.oval(gold,v*.178,1.38,.159,.024,.01,.008);
  bag.form(strap,[[1.065,.016,.011,-.377,v*.108],[1.096,.02,.01,-.381,v*.109],[1.188,.019,.011,-.379,v*.109],[1.29,.022,.015,-.356,v*.116],[1.405,.021,.014,-.336,v*.124],[1.447,.021,.017,-.26,v*.122]],12,.4);
  bag.cord(gold,.005,[[v*.084,1.149,-.39],[v*.082,1.188,-.395],[v*.136,1.188,-.395],[v*.134,1.149,-.39],[v*.084,1.149,-.39]]);
  bag.oval(gold,v*.11,1.103,-.392,.007,.007,.004);
  bag.form(strap,[[1.056,.033,.049,-.212,v*.204],[1.08,.049,.066,-.214,v*.204],[1.21,.05,.068,-.214,v*.204],[1.222,.047,.064,-.214,v*.204]],12,.6);
  bag.oval(edge,v*.209,1.207,-.224,.054,.037,.072)
 }
 // Enamel mountain badge, sunset, piping and the turquoise receiver light.
 bag.oval(edge,0,1.318,-.36,.072,.058,.009,20);
 bag.oval('#205259',0,1.318,-.369,.065,.05,.006,20);
 bag.oval(gold,-.018,1.332,-.376,.021,.021,.004,16);
 bag.cord('#ffda9d',.0055,[[-.052,1.302,-.377],[-.026,1.318,-.381],[-.012,1.302,-.38],[.016,1.337,-.38],[.052,1.301,-.377]]);
 bag.cord('#e1a252',.0035,[[-.031,1.293,-.377],[.031,1.293,-.377]]);
 bag.mesh(torso,fabric);
 obj(torso,.215,1.154,-.287,.014,.019,.011,'!#7dfcff',ball);
 glow(torso,.216,1.154,-.297,.135,.135,'#7dfcff',.48)
}
makeJacket();makePack();
function joint(parent,x,y){
 const bone=new T.Bone;bone.position.set(x,y,0);parent.add(bone);return bone
}
function makeLimbs(){
 const waist=joint(hero,0,0);
 const hips=new Sculpt,boot='#39201f',sole='#140f19';
 hips.form('#482b24',[[.996,.196,.145],[1.042,.192,.145]],24,.83);
 hips.form('#c68849',[[.996,.031,.006,.148],[1.001,.039,.012,.148],[1.032,.039,.012,.148],[1.037,.031,.006,.148]],12,.44);
 hips.mesh(hero,fabric);
 for(let v of [-1,1]){
  let a=joint(torso,v*.246,1.458),e=joint(a,0,-.329);
  let b=joint(waist,v*.105,.943),k=joint(b,0,-.435),ft=group(k,0,-.399,0);
  arms.push(a);elbows.push(e);legs.push(b);knees.push(k);feet.push(ft);
  const sleeve=new Sculpt,cuff=new Sculpt,thigh=new Sculpt,calf=new Sculpt,shoe=new Sculpt;
  sleeve.form(leather,[
   [-.621,.049,.055],[-.564,.056,.061],[-.537,.067,.072],[-.501,.062,.071],
   [-.444,.075,.081],[-.397,.071,.077],[-.362,.08,.087],[-.329,.074,.084],
   [-.302,.081,.086],[-.278,.069,.074],[-.255,.083,.087],[-.196,.079,.086],
   [-.094,.091,.101],[0,.096,.109,.002,-.01*v],[.062,.079,.095,0,-.018*v],
   [.088,.049,.072,0,-.027*v],[.098,.017,.025,0,-.035*v]
  ],20,1,(p,t,i)=>{
   p.y+=.011*Math.sin(3*t+i);return .89+.12*Math.cos(4*t+i)
  });
  sleeve.cord(leatherD,.006,[[v*.029,.071,-.041],[v*.072,.019,-.062],[v*.08,-.065,-.06],[v*.072,-.154,-.052],[v*.061,-.271,-.04]]);
  sleeve.cord(stitch,.003,[[v*.024,.071,-.048],[v*.065,.018,-.072],[v*.075,-.065,-.07],[v*.066,-.152,-.063]]);
  sleeve.oval(lining,v*.082,-.12,0,.014,.063,.059);
  sleeve.oval('#df9c4b',v*.089,-.12,0,.011,.053,.05);
  sleeve.oval('#264049',v*.093,-.12,0,.01,.046,.043);
  for(let j of [-1,1])sleeve.cord('#ffd89e',.004,[[v*.102,-.155,j*.021],[v*.104,-.09,0]]);
  sleeve.mesh(a,hide,e);
  cuff.form(lining,[[-.316,.045,.052],[-.301,.055,.063],[-.25,.057,.065],[-.244,.051,.06]]);
  cuff.form('#492821',[[-.39,.032,.047,.01],[-.371,.042,.055,.012],[-.326,.036,.049],[-.285,.04,.042]],12);
  for(let f=0;f<4;f++){
   let z=.046-f*.023;
   cuff.cord('#361d1c',.0125,[[v*.017,-.364,z],[v*.016,-.414+f*.004,z],[-v*.008,-.44+f*.004,z+.003],[-v*.028,-.429+f*.004,z+.008]],.76,8)
  }
  cuff.cord(boot,.019,[[0,-.334,.031],[-v*.034,-.368,.058],[-v*.036,-.398,.039]],.67,8);
  cuff.oval('#c7904b',v*.054,-.275,.011,.006,.011,.011);
  cuff.mesh(e,hide);
  thigh.form(denim,[
   [-.69,.064,.073],[-.66,.074,.081,-.011],[-.633,.066,.078,-.012],
   [-.599,.081,.094,-.018],[-.546,.079,.097,-.017],[-.514,.073,.081,-.01],
   [-.487,.083,.09,-.007],[-.465,.076,.081],[-.435,.08,.09,.005],
   [-.404,.079,.086,.003],[-.383,.087,.093],[-.354,.081,.089],[-.325,.086,.098],
   [-.258,.093,.111],[-.161,.103,.126],[-.104,.107,.134,-.006],[-.052,.109,.14,-.006],
   [.013,.11,.143,-.007],[.063,.104,.136],[.094,.093,.126]
  ],24,.95,(p,t,i)=>{
   // Join the two half-ellipses at the fly as the thighs widen into the hips.
   const blend=T.MathUtils.smoothstep(p.y,-.14,.005);
   const x=(.205-Math.max(0,p.y)*.26)*Math.max(-.035,v*Math.sin(t));
   p.x+=(v*(x-.105)-p.x)*blend;
   p.y+=.009*Math.sin(2*t+i)*(1-blend);
   return .91+.1*Math.cos(t*3+i)*(1-blend)
  });
  thigh.cord('#6a6561',.003,[[v*.1,0,-.027],[v*.104,-.12,-.029],[v*.093,-.253,-.025],[v*.078,-.412,-.022]]);
  thigh.mesh(b,fabric,k,waist);
  calf.form(boot,[[-.421,.056,.073],[-.379,.069,.087],[-.331,.062,.08,-.008],[-.313,.072,.082,-.006],[-.273,.073,.091,-.006],[-.213,.079,.096,-.011]],16);
  calf.form('#251b20',[[-.241,.082,.099,-.009],[-.208,.083,.101,-.011],[-.202,.077,.092,-.011]]);
  calf.form('#71402b',[[-.344,.069,.082,-.006],[-.322,.072,.086,-.007]]);
  calf.oval('#db9b53',v*.068,-.333,.002,.009,.017,.02);
  for(let j=0;j<4;j++)calf.cord('#926346',.004,[[-.034,-.237-j*.021,.077],[0,-.246-j*.021,.087],[.034,-.237-j*.021,.077]]);
  calf.mesh(k,hide);
  shoe.form(sole,[[-.127,.074,.143,.056],[-.118,.083,.156,.059],[-.094,.084,.157,.059],[-.088,.081,.153,.058]],20,.69);
  shoe.form(boot,[[-.092,.08,.151,.057],[-.081,.081,.151,.056],[-.052,.08,.144,.053],[-.034,.077,.132,.043],[-.013,.07,.097,.011],[.017,.064,.072],[.04,.053,.061]],20,.78);
  shoe.cord('#995b36',.003,[[-.075,-.09,.163],[-.055,-.09,.198],[0,-.09,.213],[.055,-.09,.198],[.075,-.09,.163]]);
  shoe.mesh(ft,hide)
 }
}
makeLimbs();
let contact=pool(hero,0,0,1.45,.87,'#090716',.8);
contact.material.blending=T.NormalBlending;contact.position.y=-.009;
// The knee folds backwards and the forearm forwards in local +Z. Set the
// body's height from the lower boot so the planted foot meets the road.
function poseHero(speed=0,onTitle=false){
 const gait=clamp(speed/5.8,0,1),run=clamp((speed-5.8)/4.2,0,1),swing=Math.cos(walking)*gait;
 const breath=Math.sin(time*1.65),reach=onTitle?0:clamp(Math.min((.38-delay)*16,delay*8),0,1);
 const lean=onTitle?0:clamp(dash*9,0,1);
 eyelids.scale.y=.11+.89*T.MathUtils.smoothstep(Math.abs(time%4.6-3.23),.014,.122);
 spine.rotation.set(.022+gait*.11+run*.13+lean*.24+breath*.008,
  swing*.16+.04*Math.sin(time*.84)-reach*.24+(onTitle?.19:0),-.019+gait*Math.sin(walking)*.041+lean*.3);
 head.rotation.set(-spine.rotation.x*.77+Math.sin(time*1.32)*.026,
  -spine.rotation.y*.61+.08*Math.sin(time*.8)+(onTitle?-.18:0),-.026-spine.rotation.z*.54);
 ponytail.rotation.set(.57+gait*.29+run*.22+gait*Math.cos(2*walking-.5)*.14+.035*breath,0,
  .29+.07*Math.sin(time*1.2)+gait*Math.sin(walking-.7)*.23);
 scarfTail.rotation.set(.1+gait*.35+run*.24+Math.sin(time*2.3)*.04,0,-.08+.055*breath+gait*Math.cos(walking)*.18);
 let lowest=0;
 legs.forEach((leg,i)=>{
  const v=i?1:-1,ph=walking+i*pi,step=Math.cos(ph)*gait,lift=Math.max(0,-Math.sin(ph))*gait;
  let knee=.09+gait*.14+lift*(1.04+.5*run)+lean*.39;
  let hip=-step*(.48+run*.19)-knee*.46-v*(1-gait)*.108;
  leg.rotation.set(hip,0,v*(.07-gait*.045));
  knees[i].rotation.x=knee;
  const roll=lift*.73+Math.max(0,-step)*.36;
  feet[i].rotation.set(roll-hip-knee,v*(.12-.08*gait),-leg.rotation.z);
  lowest=Math.max(lowest,(.435*Math.cos(hip)+.399*Math.cos(hip+knee))*Math.cos(leg.rotation.z)+.127*Math.cos(roll)+.2*Math.sin(roll));
  const strike=i?reach:0;
  const resting=(1-gait)*(1-strike);
  const pump=.17+step*.55+gait*.14+v*(breath*.024+.081*resting)+Math.min(step,0)*(.21+.19*run);
  arms[i].rotation.set(pump*(1-strike)-strike*1.49,0,v*(.118+.042*gait+.02*breath));
  elbows[i].rotation.x=(-.36-gait*(.4+.38*run)+step*.17)*(1-strike)-strike*.13;
  elbows[i].rotation.z=-v*(.13*resting+.1*gait)
 });
 bob=lowest-.968+gait*Math.pow(Math.cos(walking),4)*(.059+.089*run);
 contact.position.y=-.017-bob;
 contact.material.opacity=.81-gait*.2-.09*run
}
let lamp=new T.PointLight(0xffcf96,9,7,2);hero.add(lamp);lamp.position.set(1,2,1);let rim=new T.PointLight(0x8fb8ff,4,4,2);hero.add(rim);rim.position.set(0,2,-1);
hero.traverse(o=>{if(o.isMesh&&o!==contact){o.castShadow=true;o.receiveShadow=true}});
let glyph=group(scene),glyphRings=[];
obj(glyph,0,0,0,.28,.46,.28,'!#ffd27a',new T.OctahedronGeometry);
for(let i=0;i<2;i++){let r=new T.Mesh(new T.TorusGeometry(.62+i*.24,.022-i*.007,8,48),mat(i?'!#8affff':'!#ffcf7d'));r.rotation.x=pi/2+(i?.35:-.25);r.rotation.y=i?1.1:.4;glyph.add(r);glyphRings.push(r)}
glow(glyph,0,0,0,2.9,2.9,'#ffb45e',.45);
let ring=group(scene);
for(let [rad,tube,col,op] of [[1,.045,'#79fffb',.9],[.78,.022,'#bffcff',.55],[.5,.016,'#ffffff',.35]]){let m=new T.Mesh(new T.TorusGeometry(rad,tube,8,64),additive(col,op));m.rotation.x=pi/2;ring.add(m)}
for(let i=0;i<12;i++){let a=i*pi/6,t=new T.Mesh(new T.BoxGeometry(.12,.02,.035),mat('!#b8ffff'));t.position.set(Math.cos(a)*.91,0,Math.sin(a)*.91);t.rotation.y=-a;ring.add(t)}
glow(ring,0,.05,0,3.2,3.2,'#77fffb',.3);ring.visible=false;scene.add(ring);
let beam=group(scene);obj(beam,0,0,0,.07,.07,1,'!#d9ffff');obj(beam,0,0,0,.2,.2,1,additive('#4bdcff',.26));beam.visible=false;
let enemy=[],phase=0,fly=0,spark=glow(scene,0,0,0,1,1,'#b2fcff',0),ghost=glow(scene,0,0,0,2.6,3.2,'#7ffcff',0),sparkX=0,sparkZ=0;spark.visible=ghost.visible=false;
function particleField(count,color,size,radius,hmax){let pos=[];for(let i=0;i<count;i++)pos.push((rand()-.5)*radius*2,.4+rand()*hmax,(rand()-.5)*radius*2);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));let p=new T.Points(g,new T.PointsMaterial({map:soft,color,size,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true}));p.frustumCulled=false;scene.add(p);return p}
let motesWarm=particleField(130,'#ffd096',.15,34,9),motesCool=particleField(70,'#8ce9ff',.1,42,12);
const hunts=[
 {name:'The Last Bus',x:2,z:-60,c:'#ff924a',title:'ROUTE 9',kind:0,story:'An empty school bus passes this stop at midnight. The driver’s mirror shows a passenger running alongside.',traces:[['Scorched ticket','The paper is intact except for a pair of blazing paw prints.'],['Bent guardrail','A single impact buckled the rail. The gouges follow a straight line across both lanes.']],answer:1,why:'A Cinder Hound charges in a straight line. Step outside its circle, then strike while it recovers.'},
 {name:'A Borrowed Voice',x:122,z:60,c:'#cb91ff',title:'PAYPHONE',kind:1,story:'The disconnected phone rings whenever someone crosses the road. The caller always sounds like the person who answers.',traces:[['Copper receiver','The recording copies your voice, including the breath you take between words.'],['Reflection','Your reflection stays in the glass when you turn away. Then it appears behind you.']],answer:2,why:'A Mirror Shade copies voices and blinks behind you. Ward it to shatter the reflection.'},
 {name:'The Bell Below',x:-118,z:180,c:'#57ffe8',title:'FLOOD LINE',kind:2,story:'The valley was drained decades ago. Now a bell rings underground and the road fills with footprints of water.',traces:[['Survey marker','Blue rings spread from a buried bell. Each ring forms directly beneath your feet.'],['Waterlogged coat','The pockets contain river silt and a bell rope. The fabric vibrates before the next toll.']],answer:0,why:'A Drowned Bell calls down pools of sound. Strike during the windup to interrupt the toll.'}
];
const types=['Cinder Hound','Mirror Shade','Drowned Bell','The Broadcaster'],colors=['#ff762e','#cf78ff','#49ffee','#ff3653'];
let scanTime=0,evade=0,dash=0,chain=0,chainTime=0,moveX=0,moveZ=0,burstX=0,burstZ=0;
let traces=[];
hunts.forEach((q,k)=>{
 q.i=9+k;places.push(q);
 let x=q.x+5,z=q.z;
 obj(scene,x,2,z,.16,4,.16,'#29263b');sign(scene,x,3.6,z+.03,4,1,q.title,q.c);sign(scene,x,3.6,z-.03,4,1,q.title,q.c,pi);
 pool(scene,x,z,10,12,q.c,.4);
 if(!k){obj(scene,x+1,.58,z,1,.18,4,'#784236');for(let t of [-1,1])obj(scene,x+1,.28,z+t,.2,.56,.18,'#2a2933');let hh=silhouette(scene,x-1.2,z-1.4,1.08,'#0b0a14',true);glow(hh,0,1.5,-.2,1.3,2.2,'#8fe6ff',.12);silhouettes.push({g:hh,ph:4.4})}
 if(k===1){obj(scene,x,1.3,z,1.1,2.6,1.1,'#49284c');obj(scene,x-.56,1.6,z,.04,1,.7,'!#bb8ee2')}
 if(k===2){obj(scene,x,.95,z,1,1.5,1,'#886a3f',cone);obj(scene,x,.26,z,1,.14,1,'#b79660',cyl)}
 q.traces.forEach(([name,desc],j)=>{let a=group(scene,q.x+(j?3:-4),0,q.z+(j?7:-7));obj(a,0,.16,0,.42,.18,.35,'#e4b780');glow(a,0,.4,0,2,2,q.c);let hoop=obj(a,0,.7,0,.4,.4,.4,'!'+q.c,new T.OctahedronGeometry);traces.push({name,desc,a,hoop,x:a.position.x,z:a.position.z,k,j})})
});
// dynamic FX: rain, mist, smoke, bursts
let skyFlash=sky.material.uniforms.uFlash;
let dropN=1100,rainArr=new Float32Array(dropN*3),rainSp=new Float32Array(dropN);
for(let i=0;i<dropN;i++){rainArr[i*3]=Math.random()*64-32;rainArr[i*3+1]=Math.random()*26-1;rainArr[i*3+2]=Math.random()*64-32;rainSp[i]=15+Math.random()*11}
let rainGeo=new T.BufferGeometry;rainGeo.setAttribute('position',new T.BufferAttribute(rainArr,3));rainGeo.setAttribute('aSpeed',new T.BufferAttribute(rainSp,1));let rain=new T.Points(rainGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uLean:{value:0}},vertexShader:'attribute float aSpeed;varying float vF;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float dist=max(.001,-mv.z);gl_PointSize=clamp((118.+aSpeed*2.8)/dist,1.6,32.);vF=smoothstep(1.2,4.5,dist)*smoothstep(46.,12.,dist);}',fragmentShader:'varying float vF;uniform float uLean;void main(){vec2 p=gl_PointCoord-vec2(.5);p.x+=p.y*uLean;float a=smoothstep(.1,0.,abs(p.x))*smoothstep(.5,.02,abs(p.y))*vF*.7;if(a<.02)discard;gl_FragColor=vec4(vec3(.78,.88,1.),a);}'}));rain.frustumCulled=false;scene.add(rain);
let mist=[];for(let i=0;i<20;i++){let a=places[i%places.length],mx=a.x+(rand()-.5)*46,mz=a.z+(rand()-.5)*46,my=1.4+rand()*2.2,sp=new T.Sprite(new T.SpriteMaterial({map:soft,color:i%3?'#7a68b4':'#5f8fc0',transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending}));sp.position.set(mx,my,mz);sp.scale.set(20+rand()*22,6+rand()*6,1);scene.add(sp);mist.push({p:sp,x:mx,z:mz,ph:rand()*9,o:.11+rand()*.06})}
for(let i=0;i<14;i++){let z=-250+i*38+(rand()-.5)*16,sp=new T.Sprite(new T.SpriteMaterial({map:soft,color:'#6f69aa',transparent:true,opacity:.15,depthWrite:false,blending:T.AdditiveBlending}));sp.position.set((rand()-.5)*10,1.2+rand(),z);sp.scale.set(30+rand()*16,4+rand()*3,1);scene.add(sp);mist.push({p:sp,x:sp.position.x,z,ph:rand()*9,o:.12+rand()*.05})}
for(let i=0;i<34;i++){let sp=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,opacity:0,depthWrite:false}));sp.visible=false;scene.add(sp);smokePuffs.push({s:sp,life:0,max:1,vel:new V,s0:1,grow:1,o0:.2})}
let bursts=[];for(let i=0;i<3;i++){let r=new T.Mesh(new T.TorusGeometry(1,.055,6,40),additive('#ffffff',0));r.rotation.x=pi/2;r.visible=false;scene.add(r);let fl=glow(scene,0,0,0,1,1,'#ffffff',0);fl.visible=false;bursts.push({r,fl,t:0})}
function puff(x,y,z,vx,vy,vz,life,s0,grow,op,col){let q=smokePuffs.find(p=>p.life<=0);if(!q)return;q.life=q.max=life;q.s.visible=true;q.s.position.set(x,y,z);q.vel.set(vx,vy,vz);q.s0=s0;q.grow=grow;q.o0=op;q.s.material.color.set(col);q.s.material.opacity=op;q.s.scale.set(s0,s0,1)}
function burstAt(x,z,col){let q=bursts.find(b=>b.t<=0)||bursts[0];q.t=.55;q.r.visible=q.fl.visible=true;q.r.position.set(x,.9,z);q.fl.position.set(x,1.3,z);q.r.material.color.set(col);q.fl.material.color.set(col);q.r.scale.setScalar(1);q.fl.scale.setScalar(3);q.r.material.opacity=.85;q.fl.material.opacity=.7}
function ambient(dt){
 let vf=clamp(Math.abs(velocity)/30,0,1);
 lightningNext-=dt;if(lightningNext<=0){lightningNext=7+Math.random()*13;lightning=1;tone(41,.9,24)}
 let f=0;if(lightning>0){lightning=Math.max(0,lightning-dt*2.3);f=lightning*(.6+.4*Math.sin(time*67))*clamp(lightning*3,0,1)}
 skyFlash.value=f;fill.intensity=.72+f*7.5;fill.color.setRGB(.435+f*.31,.553+f*.28,1);hemi.intensity=1.22+f*.7;moonL.intensity=.4+f*.7;
 for(let i=0;i<flickers.length;i++){let q=flickers[i],k=1;if(Math.sin(time*1.15+q.ph*1.7)>.92)k=.32+.5*Math.abs(Math.sin(time*43+q.ph));q.m.color.setScalar(k);q.g.material.opacity=q.o*(.25+.75*k)}
 for(let q of windowGlows)q.g.material.opacity=q.o*(.78+.22*Math.sin(time*2.1+q.ph));
 for(let i=0;i<beacons.length;i++)beacons[i].material.opacity=.22+.5*(.5+.5*Math.sin(time*2.7+i*1.9));
 let lx=title?-2.7:s.x,lz=title?4:s.z,p1=null,p2=null,d1=1e9,d2=1e9;
 for(let q of lightSpots){let dd=(q.x-lx)*(q.x-lx)+(q.z-lz)*(q.z-lz);if(dd<d1){d2=d1;p2=p1;d1=dd;p1=q}else if(dd<d2){d2=dd;p2=q}}
 for(let i=0;i<placeLights.length;i++){let l=placeLights[i],sp=i?p2:p1;if(!sp){l.intensity=0;continue}if(l.userData.sp!==sp){l.userData.sp=sp;l.color.set(sp.c);l.position.set(sp.x,sp.y,sp.z);l.distance=sp.dist}l.intensity=sp.b*(.86+.14*Math.sin(time*2.3+sp.ph))+f*10}
 for(let q of silhouettes){q.g.rotation.y=Math.sin(time*.32+q.ph)*.16;q.g.position.y=Math.sin(time*.7+q.ph)*.025}
 for(let i=0;i<dropN;i++){let j=i*3;rainArr[j+1]-=rainSp[i]*dt;rainArr[j]+=(-4+velocity*Math.sin(steer)*.3)*dt;rainArr[j+2]+=7*dt;if(rainArr[j+1]<-1){rainArr[j+1]=24+Math.random()*4;rainArr[j]=Math.random()*64-32;rainArr[j+2]=Math.random()*64-32}}
 rain.position.set(cam.position.x,0,cam.position.z);rainGeo.attributes.position.needsUpdate=true;if(rain.material.uniforms)rain.material.uniforms.uLean.value=clamp(velocity/42,-.7,.7);
 for(let q of mist){q.p.position.x=q.x+Math.sin(time*.04+q.ph)*6;q.p.position.z=q.z+Math.cos(time*.03+q.ph)*6;q.p.material.opacity=q.o*(.75+.25*Math.sin(time*.5+q.ph))}
 for(let q of smokePuffs){if(q.life<=0)continue;q.life-=dt;if(q.life<=0){q.s.visible=false;continue}let a=1-q.life/q.max;q.s.position.addScaledVector(q.vel,dt);q.vel.y+=.25*dt;q.vel.multiplyScalar(Math.max(0,1-.7*dt));let sc=q.s0+q.grow*a;q.s.scale.set(sc,sc,1);q.s.material.opacity=q.o0*(1-a)*(1-a)}
 for(let q of bursts){if(q.t<=0)continue;q.t-=dt;if(q.t<=0){q.r.visible=q.fl.visible=false;continue}let a=1-q.t/.55;q.r.scale.setScalar(1+a*5.5);q.r.material.opacity=(1-a)*.85;q.fl.scale.setScalar(3+a*8);q.fl.material.opacity=(1-a)*.7}
}
const record=k=>s.files[k],known=k=>record(k).mask===3,openTrace=t=>!(record(t.k).mask&(1<<t.j))&&!s.clear.includes(t.k+9);
function targetTrace(){return traces.filter(t=>openTrace(t)&&d(t,s)<5).sort((a,b)=>d(a,s)-d(b,s))[0]}
function scan(){
 if(paused||s.drive)return;
 scanTime=7;tone(330,.26,880);
 let t=targetTrace();
 if(!t){let q=traces.filter(openTrace).sort((a,b)=>d(a,s)-d(b,s))[0];if(!q||d(q,s)>37)return note('No trace nearby · Choose a hunt in Cases');return note('Trace • '+Math.ceil(d(q,s))+' m · Follow the cyan radar dot')}
 let f=record(t.k);f.mask|=1<<t.j;s.track=t.k+9;save();
 panel(t.name,evidenceGrid(t.k,1<<t.j)+'<p>'+t.desc+'</p><b>'+ (known(t.k)?'BOTH TRACES RECOVERED':'1 / 2 TRACES · SCAN AGAIN NEAR THE NEXT DOT')+'</b>',[[known(t.k)?'Compare evidence':'Review case',()=>dossier(t.k),true]])
}
function cases(){panel('Night calls','<p>Choose a hunt. Scan both traces on foot within 5 m. Compare the evidence, then return to the amber marker to call the spirit.</p><p>Q scans · R dodges · F strikes · Space wards. Three chained hits trigger a stronger strike. Dodge out of red circles or ward nearby attackers to interrupt them.</p>',[...hunts.map((q,k)=>[q.name+'  /  '+(s.clear.includes(q.i)?'Closed':record(k).active?'Active':known(k)?'Evidence ready':'Search'),()=>dossier(k),s.track===q.i]),['Dead Air & character',journal]])}
function dossier(k){
 let q=hunts[k],f=record(k),done=s.clear.includes(q.i),here=d(s,q)<4.5&&!s.drive;
 let body='<p>'+q.story+'</p>'+evidenceGrid(k,f.mask)+'<div class="trace-notes">'+q.traces.map(([n,t],j)=>f.mask&(1<<j)?'<b>'+n+'</b><p>'+t+'</p>':'').join('')+'</div>';
 let opts=[];
 if(done)body+='<span class="stamp">CLOSED · '+types[k].toUpperCase()+'</span><p>'+q.why+'</p>';
 else{
 if(f.solved)body+='<span class="stamp">WEAKNESS CONFIRMED</span><p>'+q.why+'</p>';
 else if(known(k)){body+='<b>WHICH SPIRIT FITS?</b>';['Drowned Bell','Cinder Hound','Mirror Shade'].forEach((n,i)=>opts.push([n,()=>{if(i!==q.answer)return panel('Conflicting evidence','<p>'+['The bell leaves silt and expanding rings.','The hound leaves burns and straight impact marks.','The shade mimics voices and reflections.'][i]+' Look for both signs.</p>',[['Review traces',()=>dossier(k)]]);f.solved=true;reward(35,25);dossier(k)}]))}
 if(here&&!f.active)opts.push([f.solved?'Call '+types[k]:'Call spirit without a weakness',()=>{f.active=true;s.track=q.i;haunt(q.i,q.x,q.z-9,18+k*3);resume();note(types[k]+' · '+(f.solved?'Weakness identified':'Unidentified weakness'),2)},f.solved]);
 else opts.push([f.active?'Return to fight':'Track '+q.name,()=>track(q.i),true])
 }
 opts.push(['All cases',cases]);panel(q.name,body,opts)
}
function dodge(){
 if(paused||s.drive||evade>0)return;
 let l=Math.hypot(moveX,moveZ);burstX=l?moveX/l:-Math.cos(s.yaw);burstZ=l?moveZ/l:-Math.sin(s.yaw);
 dash=.23;evade=1.85;tone(240,.17,45)
}
function cancel(e){e.wind=0;e.zone.visible=false}
function disposeEnemy(e){
 scene.remove(e.a,e.zone);
 // Body meshes are shared templates. Only release the encounter's own effects.
 e.a.remove(e.model);
 for(const part of [e.zone,...e.a.children]){
  if(part.isMesh)part.geometry.dispose();
  part.material.dispose()
 }
}
function brain(e,dt){
 let l=d(s,e)||.01,boss=e.kind===3,kind=boss?(e.turn%3):e.kind;
 e.cd-=dt;e.exposed-=dt;
 if(s.drive||d(s,places[e.i])>34||l>31){
 cancel(e);e.x+=(e.home.x-e.x)*dt;e.z+=(e.home.z-e.z)*dt;e.cd=.85
 }else if(e.wind>0){
 if(kind===0&&e.wind<.25){let q=Math.min(1,dt/e.wind);e.x+=(e.tx-e.x)*q;e.z+=(e.tz-e.z)*q}e.wind-=dt;e.zone.material.opacity=.35+.52*(1-e.wind/e.duration);
 if(e.wind<=0){
 cancel(e);e.turn++;e.cd=boss?1.25:1.75;
 if(kind===0){e.x=e.tx;e.z=e.tz;e.exposed=1.45}
 if(kind===1){e.x=s.x-2*Math.sin(s.yaw);e.z=s.z+2*Math.cos(s.yaw)}
 if(d(s,{x:e.tx,z:e.tz})<e.radius&&dash<=0&&hurt<=0){
 s.hp-=boss?22:kind===0?16:12;hurt=.7;chain=0;tone(105,.35,30);
 if(s.hp<=0){s.hp=100;s.cash=Math.max(0,s.cash-25);s.x=-5;s.z=7;s.yaw=0;spawn();save();panel('Room 13','<p>You lost up to $25. Your evidence is safe.</p>');return true}
 }}
 }else if(l<[10,6,15][kind]&&e.cd<=0){
 e.duration=e.wind=[1.05,.88,1.4][kind];e.radius=[2.55,2.25,3.6][kind];e.tx=s.x;e.tz=s.z;e.zone.position.set(s.x,.11,s.z);e.zone.scale.setScalar(e.radius);e.zone.visible=true;tone(160,.34,420)
 }else if(l>[2,2.3,6][kind]){let f=[3.4,2.8,1.85][kind]*dt/l;e.x+=(s.x-e.x)*f;e.z+=(s.z-e.z)*f}
 let w=e.wind>0?1-e.wind/e.duration:0,p=.5+.5*Math.sin(time*2.8+e.i*1.2);
 poseSpirit(e,dt,w);
 e.aura.material.opacity=.14+.16*p+(w>0?.32*w:0);
 e.aura.scale.setScalar(2.05+.22*p+w*.5);e.aura.position.y=.09+.03*Math.sin(time*3+e.i);
 e.aura2.material.opacity=.04+.07*(1-p)+(w>0?.2*w:0);e.aura2.scale.setScalar(2.9+.3*(1-p)+w*.8);
 if(e.hitFlash>0){e.hitFlash-=dt;e.hit.material.opacity=.9*clamp(e.hitFlash/.22,0,1)}else e.hit.material.opacity=0;
 if(e.pop>0){e.pop-=dt;let q=clamp(e.pop/.22,0,1);e.a.rotation.z=(e.kind===0?.15:.22)*Math.sin((1-q)*22)*q}else e.a.rotation.z*=.85;
 if(e.wind>0){if(kind===1)e.a.position.x+=Math.sin(time*55+e.i)*.05*w;if(kind===2)e.a.rotation.y+=Math.sin(time*38)*.06*w}
}
// Cache the sculpted parts per species. Clones share geometry and materials
// while their joints and combat effects animate independently.
const spiritModels=[];
function cinderHound(model){
 const fur='#341c26',shadow='#1d141f',rust='#833527',ash='#bd6941';
 const body=new Sculpt,fire=new Sculpt;
 body.form(fur,[[.56,.1,.18,.36],[.67,.236,.48,.23],[.79,.284,.796,-.062],[1.01,.316,.938,-.078],[1.19,.322,.846,-.041],[1.325,.271,.56,.12],[1.418,.156,.246,.39]],24,1,(p,t,i)=>{
  p.y+=Math.max(0,-p.z)*.16*(i<3?1:0);return .91+.14*Math.cos(6*t)
 });
 body.form(fur,[[.728,.21,.215,.475],[.865,.297,.256,.506],[1.08,.342,.319,.566],[1.25,.375,.361,.493],[1.434,.273,.323,.397],[1.54,.13,.23,.416]]);
 for(let v of [-1,1]){
  body.oval(fur,v*.195,.996,-.676,.183,.325,.307,16);
  body.oval('#53252a',v*.216,1.004,.435,.178,.347,.256,16);
  for(let j=0;j<5;j++){
   const y=1.33-j*.106,x=.236+.045*Math.sin(j*.8);
   body.cord(j%2?fur:rust,.119,[[v*x,y,.61],[v*(x+.065),y-.052,.426],[v*(x+.12),y-.135,.263]],.035,8);
   fire.cord('#ff6421',.022,[[v*(x+.067),y+.068,.61],[v*(x+.138),y-.012,.426],[v*(x+.12),y-.135,.263]],.05)
  }
  fire.cord('#ff8d22',.018,[[v*.195,1.05,.815],[v*.095,.891,.771],[v*.115,.836,.742],[v*.018,.754,.687]],.19)
 }
 for(let i=0;i<7;i++){
  const z=.45-i*.187,y=1.43-i*.036;
  body.cord(fur,.125,[[0,y-.09,z],[0,y+.053,z-.121],[0,y+.206,z-.343]],.03,8);
  fire.cord('#ff6d19',.054,[[0,y+.059,z],[0,y+.109,z-.106],[0,y+.227,z-.29]],.04)
 }
 const h=group(model,0,1.262,.739);h.name='snout';
 const skull=new Sculpt,eyes=new Sculpt;
 skull.form(fur,[[-.245,.11,.196,.115],[-.117,.219,.283,.105],[.063,.263,.308,.041],[.194,.198,.245,.016],[.263,.106,.159,0],[.278,.01,.014]]);
 skull.form('#612625',[[-.174,.071,.121,.346],[-.114,.134,.228,.323],[-.025,.143,.229,.312],[.053,.102,.139,.245]]);
 skull.oval(shadow,0,-.075,.528,.108,.07,.063);
 skull.oval(shadow,0,-.187,.331,.124,.057,.22);
 skull.oval(fur,0,-.247,.302,.111,.051,.199);
 for(let v of [-1,1]){
  skull.form(fur,[[.084,.128,.137,-.036,v*.163],[.224,.095,.084,-.038,v*.194],[.458,.009,.014,-.138,v*.29]],12);
  skull.cord(rust,.049,[[v*.172,.144,.079],[v*.214,.24,.013],[v*.278,.414,-.095]],.08);
  skull.cord(shadow,.066,[[v*.049,.093,.309],[v*.151,.129,.28],[v*.278,.148,.163]],.33);
  eyes.cord('#ffda68',.028,[[v*.088,.055,.352],[v*.147,.069,.318],[v*.215,.104,.268]],.52,8);
  glow(h,v*.15,.068,.342,.465,.34,'#ff4509',.89);
  skull.form('#efc590',[[-.254,.003,.004,.452,v*.101],[-.166,.027,.03,.463,v*.107],[-.127,.029,.033,.455,v*.102]],10);
  for(let i=0;i<3;i++)skull.cord(ash,.076,[[v*.189,.015-i*.07,.158],[v*.277,-.021-i*.07,.094],[v*.372,-.046-i*.096,-.025]],.04,8)
 }
 skull.mesh(h);eyes.mesh(h,new T.MeshBasicMaterial({vertexColors:true}));
 const tail=group(model,0,1.099,-.852),plume=new Sculpt;tail.name='tail';
 plume.cord(fur,.107,[[0,0,0],[.046,-.172,-.33],[.16,-.217,-.654],[.222,-.124,-.904],[.245,.083,-1.133]],.1,10);
 plume.cord(rust,.07,[[.044,-.176,-.289],[.123,-.25,-.633],[.22,-.235,-.929]],.05);
 plume.mesh(tail);
 for(let v of [-1,1])for(let front of [false,true]){
  let leg=group(model,v*.247,.949,front?.502:-.656),limb=new Sculpt;
  leg.name='paw';
  let z=front?.06:-.112;
  limb.form(fur,[[-.88,.072,.083,z],[-.774,.062,.081,z-.021],[-.57,.077,.085,front?.01:-.21],[-.49,.094,.094,front?-.024:-.17],[-.303,.105,.119,front?-.075:.018],[-.19,.14,.163,front?-.033:.066],[.025,.145,.191,0],[.11,.103,.124]],14);
  limb.oval(shadow,0,-.858,z+.066,.119,.079,.162);
  for(let i=-1;i<=1;i++){
   limb.oval(fur,.067*i,-.876,z+.149,.047,.062,.104);
   limb.cord(ash,.021,[[.067*i,-.88,z+.22],[.072*i,-.909,z+.275]],.09)
  }
  limb.mesh(leg)
 }
 body.mesh(model);fire.mesh(model,new T.MeshBasicMaterial({vertexColors:true}))
}
function wraith(model,kind,c){
 const shade=kind===1,bell=kind===2,boss=kind===3;
 const robe=new Sculpt,sigil=new Sculpt,trim=shade?'#9473a8':bell?'#a08254':'#b06842';
 const cloth=shade?'#372850':bell?'#16343c':'#46182a',dark='#120d1e';
 const luminous=new T.MeshBasicMaterial({color:c});
 const weave=new T.MeshStandardMaterial({vertexColors:true,emissive:c,emissiveIntensity:.048,roughness:.64,metalness:bell?.28:.11});
 // Wind-blown skirt with scalloped, torn edges and a fitted waist.
 robe.form(cloth,[[.116,.497,.391,-.182],[.38,.504,.393,-.107],[.74,.387,.316,-.051],[1.077,.242,.195],[1.206,.221,.176],[1.406,.312,.214],[1.582,.413,.218],[1.69,.242,.184],[1.72,.165,.153]],56,1,(p,t,i)=>{
  const fold=Math.sin(t*12+i*.54),edge=Math.max(0,1-i/4);
  p.x+=.049*fold*Math.sin(t);p.z+=.042*fold*Math.cos(t);
  p.y+=edge*(.128*Math.sin(7*t)+.074*Math.sin(15*t));p.x+=edge*.15;
  return .78+fold*.32
 });
 robe.form(dark,[[1.063,.252,.21],[1.124,.248,.214],[1.176,.246,.211]],22);
 for(let v of [-1,1]){
  robe.cord(trim,.019,[[v*.322,.284,.271],[v*.196,.76,.28],[v*.116,1.113,.188],[v*.179,1.408,.225],[v*.362,1.605,.143]],.65);
  for(let j=0;j<3;j++)robe.cord(j===1?trim:dark,.033,[[v*.426,1.624,.015],[v*.277,1.588-j*.063,.165],[0,1.462-j*.098,.238]],.72);
  robe.cord(dark,.154,[[v*.132,1.578,.018],[v*.318,1.598,.012],[v*.491,1.518,.012]],.77,10);
  const arm=group(model,v*.437,1.528,.02),sleeve=new Sculpt;
  arm.name='sleeve';
  sleeve.form(cloth,[[-.614,.178,.177,.164,v*.191],[-.484,.127,.139,.076,v*.179],[-.338,.093,.114,0,v*.13],[-.14,.111,.128,-.028,v*.07],[0,.128,.134],[.082,.071,.089,0,-v*.034]],28,1,(p,t,i)=>{
   p.x+=Math.sin(t*7)*.013;
   if(!i)p.y+=.061*Math.sin(t*5)-.125*Math.cos(t+pi)
  });
  sleeve.cord(trim,.015,[[v*.087,.031,.059],[v*.187,-.19,.061],[v*.242,-.361,.031],[v*.344,-.652,.199]]);
  sleeve.cord(dark,.074,[[v*.178,-.421,.132],[v*.219,-.596,.294],[v*.236,-.705,.371]],.75,8);
  sleeve.oval(dark,v*.227,-.704,.362,.082,.111,.074);
  for(let j=-2;j<=2;j++){
   let x=v*(.233+j*.033);
   sleeve.cord(trim,.019,[[x,-.716,.371],[x,-.792,.435],[x-v*.018,-.859+j*j*.014,.49],[x-v*.054,-.907+j*j*.017,.483]],.14)
  }
  sleeve.mesh(arm,weave)
 }
 robe.oval(dark,0,1.884,.044,.254,.331,.238,22);
 if(shade){
  robe.form('#d5cee9',[[1.637,.031,.028,.241],[1.734,.122,.069,.231],[1.889,.189,.086,.224],[2.023,.169,.066,.207],[2.108,.098,.026,.165]],24,.85);
  robe.cord(dark,.013,[[.036,2.075,.225],[-.012,1.946,.31],[.022,1.881,.316],[-.017,1.766,.309],[0,1.67,.276]],.37);
  for(let v of [-1,1]){
   robe.cord(cloth,.108,[[v*.139,1.575,.146],[v*.242,1.878,.095],[v*.191,2.13,.082],[0,2.243,.04]],.82,10);
   robe.cord(trim,.014,[[v*.133,1.622,.231],[v*.201,1.9,.218],[v*.165,2.114,.184],[0,2.214,.148]]);
   for(let j=0;j<3;j++){
    const shard=obj(model,v*(.681+.14*j),1.302+.399*j,0,.105-j*.016,.413-j*.044,.072,luminous,new T.OctahedronGeometry,0,0,-v*.51);
    glow(model,shard.position.x,shard.position.y,0,.85,.94,c,.23)
   }
  }
 }else if(bell){
  robe.form('#876444',[[1.956,.348,.307,.017],[1.998,.354,.311,.017],[2.036,.298,.271],[2.17,.234,.226],[2.324,.196,.198],[2.399,.094,.11],[2.402,.069,.071]],32,1,(p,t)=>.84+.21*Math.sin(t*14));
  robe.form(trim,[[2.025,.337,.297],[2.053,.321,.292],[2.069,.283,.259]],32);
  sigil.form(c,[[1.941,.342,.304,.016],[1.97,.348,.309,.016]],32);
  obj(model,0,2.466,0,.139,.139,.139,brass,new T.TorusGeometry(1,.23,8,20));
  for(let j=0;j<3;j++)obj(model,0,.64+j*.357,0,1,1,1,additive(c,.25-j*.046),new T.TorusGeometry(.727+j*.23,.014,6,44),pi/2)
 }else{
  // The Broadcaster's aerial crown and illuminated speaker grille.
  for(let j=-4;j<=4;j++){
   let x=j*.087,y=2.32+.226*Math.cos(j*1.39);
   robe.cord(trim,.034,[[x*.53,2.002,0],[x*.918,2.21,0],[x*1.48,y+.144,0]],.3);
   sigil.oval(c,x*1.48,y+.144,0,.028,.039,.028);
   sigil.cord(c,.008,[[j*.022,1.699,.245],[j*.022,1.77+.038*Math.cos(j*2.401),.287]])
  }
  for(let k=0;k<3;k++){
   obj(model,0,1.46+k*.287,0,1,1,1,additive(c,.42-k*.079),new T.TorusGeometry(.736+k*.165,.013,6,48),pi/2+k*.246,k*.521)
  }
 }
 for(let v of [-1,1]){
  const z=shade?.31:.269;
  robe.cord('#090811',.038,[[v*.034,1.87,z],[v*.109,1.897,z-.007],[v*.167,1.946,z-.041]],.58);
  sigil.cord(c,.017,[[v*.053,1.879,z+.036],[v*.092,1.89,z+.031],[v*.14,1.917,z+.008]],.85);
  glow(model,v*.095,1.89,z+.054,.424,.324,c,.7);
  sigil.cord(c,.011,[[v*.313,1.58,.185],[v*.178,1.363,.23],[0,1.201,.248]],.6)
 }
 sigil.oval(c,0,1.172,.215,.051,.078,.051);
 robe.mesh(model,weave);sigil.mesh(model,luminous);
 obj(model,0,bell?2.137:2.003,-.185,1,1,1,boss?luminous:additive(c,.52),new T.TorusGeometry(boss?.827:.684,boss?.022:.014,6,56));
}
function spiritModel(a,kind,c){
 if(!spiritModels[kind]){
  const model=new T.Group;
  if(kind===0)cinderHound(model);else wraith(model,kind,c);
  spiritModels[kind]=model
 }
 const model=spiritModels[kind].clone();
 a.add(model);
 if(kind>1)a.scale.setScalar(kind===3?1.75:1.18);
 return model
}
function poseSpirit(e,dt,w){
 const phase=time*2.7+e.i;
 if(e.kind===0){
  const distance=Math.hypot(e.x-e.a.position.x,e.z-e.a.position.z);
  e.stride+=Math.min(.73,distance*3.6);
  e.pace+=((distance>.001?1:0)-e.pace)*Math.min(1,dt*14);
  e.a.position.y=.047+.042*e.pace*Math.abs(Math.sin(e.stride));
  for(let part of e.model.children){
   if(part.name==='paw'){
    const sign=Math.sign(part.position.x*part.position.z);
    part.rotation.x=e.pace*sign*.43*Math.sin(e.stride);
    part.position.y=.949+e.pace*.102*Math.max(0,sign*Math.cos(e.stride))
   }
   if(part.name==='snout')part.rotation.x=.063+.048*Math.sin(phase)+w*.31;
   if(part.name==='tail')part.rotation.y=Math.sin(phase)*.22
  }
 }else{
  e.a.position.y=.24+.17*Math.sin(time*3+e.i);
  for(let part of e.model.children){
   if(part.name==='sleeve'){
    const sign=Math.sign(part.position.x);
    part.rotation.x=-.1-.78*w+.103*Math.sin(phase+sign);
    part.rotation.z=sign*(.058+.23*w+.067*Math.cos(phase))
   }
  }
 }
 e.a.position.x=e.x;e.a.position.z=e.z;
 e.a.rotation.y=Math.atan2(s.x-e.x,s.z-e.z)
}
function haunt(i,x,z,hp){
 let a=group(scene,x,0,z),kind=i>=9?i-9:i===4&&hp>5?3:(i+hp)%3,c=colors[kind];
 const model=spiritModel(a,kind,c);
 pool(a,0,0,3.8,3.8,'#020208',.96);
 glow(a,0,kind?1.34:1.07,0,3.58,kind?4.63:2.85,c,.28);
 let zone=obj(scene,x,.11,z,1,1,1,new T.MeshBasicMaterial({color:'#ff3b24',transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),new T.RingGeometry(.66,1,64),-pi/2);zone.visible=false;
 let aura=obj(a,0,.09,0,2.1,2.1,2.1,additive(c,.2),new T.TorusGeometry(1,.03,6,56),pi/2),aura2=obj(a,0,.09,0,3,3,3,additive(c,.08),new T.TorusGeometry(1,.018,6,56),pi/2),hit=glow(a,0,1.35,0,4.2,4.2,'#ffffff',0);
 enemy.push({i,a,model,stride:0,pace:0,x,z,hp,max:hp,cd:.9,zone,kind,wind:0,turn:0,exposed:0,home:{x,z},aura,aura2,hit,hitFlash:0,pop:0})
}
function fresh(){return {x:-5,z:7,yaw:0,cx:-2.7,cz:4,ca:0,drive:false,hp:100,xp:0,cash:85,track:1,clues:[],clear:[],side:0,tune:false,end:'',found:false,files:hunts.map(()=>({mask:0,solved:false,active:false}))}}
let s=fresh(),slot='blacktop3d_2',saveOK=true;
try{let data=JSON.parse(localStorage.getItem(slot));if(data)s={...s,...data}}catch{saveOK=false}
function save(){try{localStorage.setItem(slot,JSON.stringify(s))}catch{saveOK=false}}
function spawn(){enemy.forEach(disposeEnemy);enemy=[];chain=evade=dash=scanTime=0;hunts.forEach((q,k)=>{if(record(k).active&&!s.clear.includes(q.i))haunt(q.i,q.x,q.z-9,18+k*3)});for(let i of [1,2,3,4,5,8])if(!s.clear.includes(i)){let p=places[i];haunt(i,p.x-1,p.z-3,i==4?26:6);if(i==5||i==4)haunt(i,p.x+6,p.z+5,3)}}
spawn();
let keys={},joy=[0,0],paused=true,title=true,time=0,velocity=0,pitch=.16,delay=0,charge=0,hurt=0,notif=0,walking=0,look=0,bob=0,steer=0,camMix=0,camKick=0,audio,engine,gain;
function sound(){if(audio)return;try{audio=new AudioContext;engine=audio.createOscillator();engine.type='triangle';gain=audio.createGain();gain.gain.value=0;engine.connect(gain).connect(audio.destination);engine.start()}catch{}}
function tone(f,t=.2,to=80){if(!audio)return;let o=audio.createOscillator(),a=audio.createGain(),n=audio.currentTime;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(.12,n);a.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(a).connect(audio.destination);o.start();o.stop(n+t)}
function note(t,n=3){$('note').innerText=t;notif=n}
let lvl=()=>1+Math.floor(s.xp/100),carPos=()=>({x:s.cx,z:s.cz}),nearest=()=>places.find(p=>d(p,s)<4.5);
function reward(x,c){s.xp+=x;s.cash+=c;note('+'+x+' XP   /   +$'+c);tone(320,.35,850);save()}
function resetInput(){keys={};joy=[0,0];$('nub').style.transform=''}
function panel(title,body,choices=[]){paused=true;resetInput();$('modal').style.display='flex';$('page').innerHTML='<b>HOLLOW COUNTY &nbsp; / &nbsp; FIELD NOTES</b><h2>'+title+'</h2>'+body;for(let [t,f,g] of [...choices,['Back to the road',resume]]){let b=document.createElement('button');b.textContent=t;b.onclick=f;if(g)b.className='gold';$('page').append(b)}$('page').scrollTop=0}
function resume(){paused=false;$('modal').style.display='none';save()}
function track(i){s.track=i;resume();note(places[i].name)}
function next(){return [1,2,3].find(i=>!s.clues.includes(i))??4}
const info=['','Mae saw three customers leave at 2:13 AM. The diner receipt shows 66.6 FM in place of the total.','A 1987 station log identifies Evelyn Vale as the operator who stayed behind in the fire.','Evelyn’s memorial carries the missing sign-off. “The road is clear. You can come home.”'];

function evidenceArt(k,j){
 let c=hunts[k].c,nm=hunts[k].traces[j][0],a='';
 let bg='<defs><linearGradient id="eg'+k+j+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2338"/><stop offset="1" stop-color="#070b15"/></linearGradient><radialGradient id="er'+k+j+'" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="'+c+'" stop-opacity=".5"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs><rect width="200" height="120" fill="url(#eg'+k+j+')"/><ellipse cx="100" cy="66" rx="96" ry="58" fill="url(#er'+k+j+')" opacity=".55"/>';
 if(k===0&&j===0)a='<g transform="rotate(-7 100 60)"><rect x="42" y="32" width="118" height="54" rx="3" fill="#e9c98d"/><rect x="48" y="38" width="106" height="42" fill="none" stroke="#7a3a24" stroke-width="2" stroke-dasharray="5 3"/><text x="101" y="55" text-anchor="middle" font-family="Courier New" font-weight="700" font-size="10" fill="#5b2416" letter-spacing="1.5">ROUTE 9 · ADMIT ONE</text><text x="101" y="70" text-anchor="middle" font-family="Courier New" font-size="9" fill="#5b2416">NIGHT RUN · 02:13</text></g><g fill="'+c+'"><ellipse cx="38" cy="90" rx="8" ry="6.5"/><circle cx="27" cy="82" r="2.6"/><circle cx="34" cy="78" r="2.4"/><circle cx="42" cy="78" r="2.4"/><circle cx="49" cy="82" r="2.6"/><ellipse cx="102" cy="96" rx="6.5" ry="5.2"/><circle cx="93" cy="89" r="2.1"/><circle cx="99" cy="86" r="2"/><circle cx="106" cy="89" r="2.1"/></g><path d="M128 92c16-6 32-18 44-32" stroke="'+c+'" stroke-width="3" fill="none" opacity=".65"/>';
 if(k===0&&j===1)a='<rect x="0" y="92" width="200" height="28" fill="#2a3148"/><path d="M0 92h200M0 106h200" stroke="#c9b47c" stroke-width="1.5" stroke-dasharray="14 10" opacity=".7"/><path d="M4 56L70 56L108 72L196 64" stroke="#aab4c8" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M4 63L68 63L108 79L196 71" stroke="#55607a" stroke-width="2" fill="none"/><path d="M28 56v36M56 56v36M118 73v19M150 68v24M182 65v27" stroke="#5a6478" stroke-width="4"/><path d="M86 86L176 78M94 91L170 86" stroke="'+c+'" stroke-width="3" opacity=".9"/><circle cx="108" cy="72" r="9" fill="none" stroke="'+c+'" stroke-width="2.5" opacity=".8"/>';
 if(k===1&&j===0)a='<rect x="52" y="18" width="96" height="84" rx="8" fill="#232c40" stroke="#6f7d98" stroke-width="2"/><rect x="68" y="32" width="64" height="22" rx="3" fill="#0b1120" stroke="#7dfcff" stroke-width="1.5"/><text x="100" y="47" text-anchor="middle" font-family="Courier New" font-size="9" fill="#7dfcff" letter-spacing="1">NO SIGNAL</text><circle cx="100" cy="72" r="13" fill="#3a2a24" stroke="#d08a5e" stroke-width="3"/><path d="M26 40c-12 10-12 34 0 44l14-9c-6-7-6-19 0-26zM174 40c12 10 12 34 0 44l-14-9c6-7 6-19 0-26z" fill="#b06a45" stroke="#e0a070" stroke-width="2"/><path d="M132 76c14 6 24 14 34 22" stroke="#d08a5e" stroke-width="3" stroke-dasharray="4 3" fill="none"/><g fill="none" stroke="'+c+'" stroke-width="2" opacity=".8"><path d="M148 34a14 14 0 0 1 14-14M140 34a22 22 0 0 1 22-22"/></g>';
 if(k===1&&j===1)a='<rect x="64" y="14" width="72" height="92" rx="36" fill="#101830" stroke="#bda8e8" stroke-width="3"/><rect x="72" y="22" width="56" height="76" rx="28" fill="#182446" opacity=".7"/><g fill="'+c+'"><circle cx="100" cy="48" r="10"/><path d="M80 90c4-18 36-18 40 0z"/></g><g fill="#ffffff" opacity=".28" transform="translate(24 6) scale(.86)"><circle cx="100" cy="48" r="10"/><path d="M80 90c4-18 36-18 40 0z"/></g><path d="M100 24l6 22-10 14 8 26M118 40l-12 10M82 62l10 4" stroke="#ffffff" stroke-width="1" opacity=".35" fill="none"/><path d="M154 30l10 16M164 30l-10 16M36 78l10 16M46 78l-10 16" stroke="'+c+'" stroke-width="2" opacity=".6"/>';
 if(k===2&&j===0)a='<path d="M0 86h200v34H0z" fill="#0e2c40"/><ellipse cx="100" cy="94" rx="64" ry="13" fill="none" stroke="'+c+'" stroke-width="2.5" opacity=".9"/><ellipse cx="100" cy="94" rx="40" ry="8" fill="none" stroke="'+c+'" stroke-width="2" opacity=".6"/><ellipse cx="100" cy="94" rx="16" ry="3.5" fill="none" stroke="'+c+'" stroke-width="2" opacity=".85"/><rect x="96" y="30" width="8" height="62" fill="#b79660"/><path d="M100 28l26 12-26 12z" fill="'+c+'"/><rect x="70" y="44" width="40" height="22" rx="2" fill="#e9dfc2" transform="rotate(-6 90 55)"/><path d="M75 50h28M75 56h20M75 61h24" stroke="#6a5a44" stroke-width="2" transform="rotate(-6 90 55)"/><path d="M60 22c6 6 12 6 18 0M122 22c6 6 12 6 18 0" stroke="'+c+'" stroke-width="2.5" fill="none" opacity=".7"/>';
 if(k===2&&j===1)a='<path d="M0 98h200v22H0z" fill="#0b2236"/><path d="M72 30l28-9 28 9 18 28-13 7-7-11v48H74V54l-7 11-13-7z" fill="#22354a" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 21v81M88 44h24M88 58h24M88 72h24M88 86h24" stroke="'+c+'" stroke-width="1.5" opacity=".45" fill="none"/><g fill="'+c+'"><circle cx="100" cy="48" r="2.6"/><circle cx="100" cy="62" r="2.6"/><circle cx="100" cy="76" r="2.6"/><path d="M80 100v9M100 101v13M120 100v10" stroke="'+c+'" stroke-width="2.5" opacity=".85"/></g><path d="M152 92c10 4 14-4 8-10s-16 0-8 8c5 5 13 4 18-2" stroke="#d08a5e" stroke-width="3" fill="none"/><path d="M20 24c5-5 10-5 15 0M28 34c4-4 8-4 12 0" stroke="'+c+'" stroke-width="2" fill="none" opacity=".5"/>';
 return '<figure class="polaroid"><svg viewBox="0 0 200 120" role="img" aria-label="'+nm+'">'+bg+a+'<rect width="200" height="120" fill="none" stroke="#ffffff" stroke-opacity=".1"/></svg><figcaption>'+nm+'</figcaption></figure>';
}
function missingArt(j){return '<figure class="polaroid"><svg viewBox="0 0 200 120" role="img" aria-label="Trace not found"><rect width="200" height="120" fill="#0d1322"/><rect x="6" y="6" width="188" height="108" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-dasharray="4 4"/><text x="100" y="58" text-anchor="middle" font-family="Courier New,monospace" font-size="11" fill="#6f7c96" letter-spacing="2">TRACE NOT FOUND</text><path d="M92 78h16M100 70v16" stroke="#6f7c96" stroke-width="2"/></svg><figcaption>Trace '+(j+1)+' · Unscanned</figcaption></figure>'}
function evidenceGrid(k,mask){return '<div class="evidence">'+hunts[k].traces.map((t,j)=>mask&(1<<j)?evidenceArt(k,j):missingArt(j)).join('')+'</div>'}
const leadArt=[
 '',
 '<div class="receipt"><b>LAST STOP DINER</b>HOLLOW COUNTY · EST. 1954<div class="line"></div>TABLE 3 · 02:13 AM<br>COFFEE ........... $1.25<br>CHERRY PIE ........ $2.50<br><div class="line"></div>TOTAL <span class="hot">66.6 FM</span><br><div class="line"></div>SERVER: MAE<br>THANK YOU · COME BACK</div>',
 '<div class="clipping"><h3>THE HOLLOW HERALD</h3><div class="meta">OCTOBER 17, 1987 · COUNTY ARCHIVES</div><div class="photo"></div><div class="cols"><p>KRVN OFF-AIR AFTER FIRE — Flames took the tower at 2:13 AM. The studio stood empty, the paper says.</p><p>Inside the file: one engineer’s log. Every line carries Evelyn Vale’s signature until the fire.</p></div></div>',
 '<div class="plaque">IN LOVING MEMORY<br><span style="display:block;font:700 18px/1.4 Georgia,serif;color:#fff3e4;letter-spacing:1px">EVELYN VALE</span>1961 – 1987<br><em>“The road is clear. You can come home.”</em></div>'
];
function journal(){panel('Dead Air',`<div class="clipping"><h3>THE HOLLOW HERALD</h3><div class="meta">OCT 17 1987 · “VOICE ON THE WIRE”</div><div class="photo"></div><div class="cols"><p>KRVN went silent at 2:13 AM. Operator Evelyn Vale was never found.</p><p>Every night since, the station signs on for one minute. Drivers hear the voice of someone they lost.</p></div></div><p>Your missing sister’s voice came through a station that burned down in 1987. Investigate the diner, archives and chapel before heading to KRVN.</p><b>${s.end||s.clues.length+' / 3 LEADS'}</b><p>${s.clues.map(i=>info[i]).join('<br><br>')||'Follow the amber marker to the diner.'}</p><p>Lost Keeper · ${['Visit Blackpine Cemetery','Look for a name at Fire Watch','Return to the cemetery','Keeper released'][s.side]}<br>Level ${lvl()} · ${s.xp} XP · ${s.tune?'Tuned':'Stock'} Nightfall coupe</p><p>Drag to look. Move with the stick or WASD. A/D steer in the car, S brakes and reverses. E interacts. V switches between chase and dashboard camera. F strikes the nearest spirit within 14 m. Space pushes spirits back. Hold Shift to run. Rest at the motel to heal.</p><p>${saveOK?'Autosave is local to this browser.':'Storage unavailable. This session will not persist.'}</p>`,[['Night calls · Field investigations',cases],['Track story',()=>track(s.end?7:next()),true],['Recover car at motel',()=>{s.drive=false;s.x=-5;s.z=7;s.cx=-2.7;s.cz=4;s.yaw=s.ca=velocity=0;resume()}],['Restart story',()=>panel('Start over?','<p>This will replace your local progress.</p>',[['Start new game',()=>{s=fresh();velocity=charge=delay=0;spawn();resume()}]])]])}
function atlas(){panel('County map','<div class="atlas-wrap"><canvas id=atlas width=480 height=480></canvas><div class="compass">N</div></div><p>White is you. Cyan is your car. Select a destination.</p>',places.map(p=>[(p.i+1)+'   '+p.name+' · '+Math.round(d(p,s))+' m',()=>track(p.i),p.i===s.track]));drawMap($('atlas'),true)}
function drawMap(el,full){
 let c=el.getContext('2d'),n=el.width,cx=n/2,R0=n/2-2,dot=(x,z,r,color,blur=0)=>{c.save();c.fillStyle=color;if(blur){c.shadowColor=color;c.shadowBlur=blur}c.beginPath();c.arc(x,z,r,0,7);c.fill();c.restore()};
 c.clearRect(0,0,n,n);
 if(!full){
  c.save();c.beginPath();c.arc(cx,cx,R0,0,7);c.clip();
  let bg=c.createRadialGradient(cx,cx,4,cx,cx,R0);bg.addColorStop(0,'#152b44');bg.addColorStop(.56,'#0c182b');bg.addColorStop(1,'#060b16');c.fillStyle=bg;c.fillRect(0,0,n,n);
  if(c.createConicGradient){let cg=c.createConicGradient(time*.85,cx,cx);cg.addColorStop(0,'rgba(119,255,251,.22)');cg.addColorStop(.1,'rgba(119,255,251,.055)');cg.addColorStop(.18,'rgba(119,255,251,0)');cg.addColorStop(1,'rgba(119,255,251,0)');c.fillStyle=cg;c.fillRect(0,0,n,n)}
  for(let rr of [R0*.33,R0*.66,R0*.97]){c.strokeStyle='rgba(124,230,235,.15)';c.lineWidth=1;c.beginPath();c.arc(cx,cx,rr,0,7);c.stroke()}
  c.strokeStyle='rgba(124,230,235,.11)';c.beginPath();c.moveTo(cx,5);c.lineTo(cx,n-5);c.moveTo(5,cx);c.lineTo(n-5,cx);c.stroke();
  c.save();c.translate(cx,cx);c.rotate(-s.yaw);c.scale(1.03,1.03);c.translate(-s.x,-s.z);
  c.fillStyle='#314b6e';for(let r of roads){c.fillRect(r-5,-300,10,600);c.fillRect(-300,r-5,600,10)}
  c.fillStyle='#7196bf';for(let r of roads){c.fillRect(r-1.2,-300,2.4,600);c.fillRect(-300,r-1.2,600,2.4)}
  for(let p of places){let hot=p.i==s.track;if(hot){c.save();c.fillStyle='rgba(255,180,81,.2)';c.beginPath();c.arc(p.x,p.z,15,0,7);c.fill();c.restore()}dot(p.x,p.z,hot?6.6:4.6,hot?'#ffbf66':p.i>=9?p.c:'#b9b5cc',hot?14:5)}
  for(let t of traces)if(openTrace(t)&&(scanTime>0||d(t,s)<12))dot(t.x,t.z,3.4,'#5efffb',10);
  for(let e of enemy)dot(e.x,e.z,4.6,'#ff5b55',12);
  dot(s.cx,s.cz,5.2,'#4ae9ed',8);
  c.save();c.translate(s.x,s.z);c.rotate(s.yaw);c.shadowColor='#fff';c.shadowBlur=8;c.fillStyle='#fffaf0';c.beginPath();c.moveTo(0,-12);c.lineTo(-7.5,8);c.lineTo(0,4.5);c.lineTo(7.5,8);c.closePath();c.fill();c.strokeStyle='#0a1220';c.lineWidth=1.6;c.stroke();c.restore();
  c.restore();
  let p=places[s.track],ang=Math.atan2(p.z-s.z,p.x-s.x)-s.yaw;
  if(d(p,s)>100){let px=cx+(R0-13)*Math.cos(ang),py=cx+(R0-13)*Math.sin(ang);c.save();c.translate(px,py);c.rotate(ang+pi/2);c.fillStyle='#ffbf66';c.shadowColor='#ffbf66';c.shadowBlur=10;c.beginPath();c.moveTo(0,-9);c.lineTo(7,6);c.lineTo(0,3);c.lineTo(-7,6);c.closePath();c.fill();c.restore()}
  c.restore();
  c.strokeStyle='rgba(255,214,170,.38)';c.lineWidth=2;c.beginPath();c.arc(cx,cx,R0,0,7);c.stroke();
  c.strokeStyle='rgba(124,230,235,.25)';c.lineWidth=1;c.beginPath();c.arc(cx,cx,R0-6,0,7);c.stroke();
  for(let i=0;i<36;i++){let a=i*pi/18,maj=i%9===0;c.strokeStyle=maj?'rgba(255,214,170,.68)':'rgba(255,224,190,.22)';c.lineWidth=maj?2:1;c.beginPath();c.moveTo(cx+Math.cos(a)*(R0-2),cx+Math.sin(a)*(R0-2));c.lineTo(cx+Math.cos(a)*(R0-(maj?11:6)),cx+Math.sin(a)*(R0-(maj?11:6)));c.stroke()}
  return;
 }
 let bg=c.createLinearGradient(0,0,n,n);bg.addColorStop(0,'#0f1e34');bg.addColorStop(.55,'#0b1527');bg.addColorStop(1,'#070d19');c.fillStyle=bg;c.fillRect(0,0,n,n);
 c.strokeStyle='rgba(126,167,205,.08)';c.lineWidth=1;for(let i=0;i<=n;i+=n/12){c.beginPath();c.moveTo(i,0);c.lineTo(i,n);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(n,i);c.stroke()}
 c.save();c.translate(cx,cx);let k=n/600;c.scale(k,k);
 c.fillStyle='rgba(148,170,210,.10)';for(let b of blocks)c.fillRect(b.x-b.w,b.z-b.l,b.w*2,b.l*2);
 c.fillStyle='#3a5578';for(let r of roads){c.fillRect(r-7,-290,14,580);c.fillRect(-290,r-7,580,14)}
 c.fillStyle='#91b4d8';for(let r of roads){c.fillRect(r-1.4,-290,2.8,580);c.fillRect(-290,r-1.4,580,2.8)}
 for(let p of places){let hot=p.i==s.track;if(hot){c.fillStyle='rgba(255,180,81,.18)';c.beginPath();c.arc(p.x,p.z,24,0,7);c.fill()}c.save();c.shadowColor=hot?'#ffb451':p.c;c.shadowBlur=hot?18:7;c.fillStyle=hot?'#ffbf66':'#0f1a2c';c.strokeStyle=hot?'#fff1d6':p.c;c.lineWidth=2.4;c.beginPath();c.arc(p.x,p.z,15,0,7);c.fill();c.stroke();c.restore();c.fillStyle=hot?'#1a1320':'#f7edf8';c.font='bold 15px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(p.i+1,p.x,p.z+1)}
 dot(s.cx,s.cz,5.4,'#4ae9ed',6);
 c.save();c.translate(s.x,s.z);c.rotate(s.yaw);c.shadowColor='#fff';c.shadowBlur=8;c.fillStyle='#fffaf0';c.beginPath();c.moveTo(0,-11);c.lineTo(-7,7.5);c.lineTo(0,4);c.lineTo(7,7.5);c.closePath();c.fill();c.restore();
 c.restore();
}
function investigate(i){let q=[null,['Mae slides a receipt across the counter. The register printed 66.6 FM instead of a price. The jukebox clock froze at 2:13. Which detail can locate the broadcast?','The radio frequency','The time'],['A newspaper says the station was empty. The engineer’s log carries Evelyn Vale’s signature every minute until the fire took the tower. Which record puts her there?','The headline','The signed log'],['The memorial reads “The road is clear. You can come home.” The same words end every archived broadcast. What have you found?','The station sign-off','A distress call']][i];let art=leadArt[i];panel(places[i].name,art+'<p>'+q[0]+'</p>',[1,2].map(j=>[q[j],()=>{if(j!==(i==2?2:1))return panel('A loose end',art+'<p>That detail does not explain the signal. Check the evidence again.</p>',[['Review lead',()=>investigate(i)]]);s.clues.push(i);s.track=next();reward(40,25);panel('Evidence logged',art+'<p>'+info[i]+'</p>',[['Track '+places[s.track].name,()=>track(s.track),true]])}]))}
function finish(good){s.end=good?'Homecoming':'Silence';s.track=7;reward(good?180:90,good?200:100);panel(s.end,'<span class="stamp">'+(good?'CASE CLOSED · HOLLOW COUNTY':'TOWER DARK · CASE OPEN')+'</span><p>'+(good?'Evelyn whispers the sign-off with you. Three missing residents step out of the trees.':'The tower goes dark. The residents are still missing.')+' Through the static your sister says, “Find me at Hollow Creek.”</p>',[['Track Hollow Creek',()=>track(7),true]])}
function blocked(x,z,r){return Math.abs(x)>279-r||Math.abs(z)>279-r||blocks.some(b=>Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.l+r)}
function use(){if(paused)return;
if(s.drive){let dest=nearest(),angle=dest?Math.atan2(dest.z-s.z,dest.x-s.x):s.ca;for(let i=0;i<12;i++){let x=s.x+3*Math.cos(angle+i*pi/6),z=s.z+3*Math.sin(angle+i*pi/6);if(!blocked(x,z,.4)){s.x=x;s.z=z;s.drive=false;velocity=0;camKick=.3;break}}save();return}
let p=nearest();if((!p||d(s,carPos())<d(s,p))&&d(s,carPos())<5){s.drive=true;s.x=s.cx;s.z=s.cz;s.yaw=s.ca;pitch=.16;look=0;camKick=.35;save();tone(45,.4,95);return}
if(!p)return note('Approach the car or a marked location');
let i=p.i;if(i>=9)return dossier(i-9);if(enemy.some(e=>e.i==i))return note('Clear the spirits first · Strike and ward');
if(i>=1&&i<=3)return s.clues.includes(i)?panel(p.name,'<p>'+info[i]+'</p>'):investigate(i);
if(i==0){s.hp=100;save();panel('Room 13','<p>You rest until the static fades. Health restored.</p>',[['Open journal',journal]])}
if(i==4){if(s.end)return panel(s.end,'<p>The tower is quiet.</p>');let opts=[['Cut power · End the case now',()=>finish(false)]];if(s.clues.length===3)opts.unshift(['Play Evelyn’s sign-off',()=>finish(true),true]);else opts.unshift(['Find missing evidence',()=>track(next()),true]);panel('The last broadcast','<p>Evelyn is trapped in the emergency loop. Cutting the power will silence her, but the missing people may never return.</p>',opts)}
if(i==5||i==8){if(i==5&&s.side===0){s.side=1;s.track=8}else if(i==8&&s.side===1){s.side=2;s.track=5}else if(i==5&&s.side===2){s.side=3;reward(80,120);s.track=s.end?7:next()}save();panel('The Lost Keeper','<p>'+['A cemetery ledger lies open. Visit Blackpine to learn who it belongs to.','A nameless keeper asks for help. Find his ledger at Fire Watch.','A name in faded ink. Elias Reed. Take it back to Blackpine.','The keeper has his name back. The graveyard is still.'][s.side]+'</p>')}
if(i==6)panel(p.name,'<p>'+(s.tune?'Your coupe is fully tuned.':'Rook can improve acceleration and top speed for $75.')+'</p>',!s.tune&&s.cash>=75?[['Tune coupe · $75',()=>{s.cash-=75;s.tune=true;resume()},true]]:[]);
if(i==7){if(s.end&&!s.found){s.found=true;reward(50,50)}panel(p.name,'<p>'+(s.end?'You find your sister’s ring and a fresh set of tracks leading north. The recording on her phone says, “I’m hunting them too.”<br><br>Chapter complete. Free roam remains open.':'A cold wind rises from the water. The radio tower blinks in the distance.')+'</p>')}}
function damage(e,n){e.hp-=n;e.hitFlash=.22;e.pop=.22;e.hit.material.opacity=.9;if(e.hp<=0){let dc=colors[e.kind]||'#b2fcff';burstAt(e.x,e.z,dc);for(let q=0;q<5;q++)puff(e.x,1.1+Math.random()*.9,e.z,(Math.random()-.5)*3.4,1+Math.random()*2.2,(Math.random()-.5)*3.4,.75,.45,1.9,.3,dc);tone(150,.45,35);disposeEnemy(e);enemy=enemy.filter(q=>q!==e);if(!enemy.some(q=>q.i==e.i))s.clear.push(e.i);if(e.i>=9){record(e.i-9).active=false;reward(90,125);s.hp=Math.min(100,s.hp+30);save();note(places[e.i].name+" closed · +90 XP · +$125",4)}else reward(20,10)}}
function strike(){if(paused||s.drive||delay>0)return;let e=enemy.filter(q=>d(q,s)<14).sort((a,b)=>d(a,s)-d(b,s))[0];if(!e)return note('No spirit within 14 m',1);delay=.38;fly=.22;sparkX=e.x;sparkZ=e.z;spark.material.color.set(colors[e.kind]||'#b2fcff');tone(900,.16,135);beam.position.set(s.x,1.35,s.z);beam.lookAt(e.x,1.35,e.z);beam.scale.z=d(e,s);beam.translateZ(beam.scale.z/2);chain=chainTime>0?chain+1:1;chainTime=1.25;
let n=1+Math.min(2,Math.floor((lvl()-1)/3));if(chain===3){n+=2;chain=0;tone(440,.24,1260)}
if(record(e.kind)?.solved){if(e.kind===2&&e.wind>0){cancel(e);e.cd=1.7;e.exposed=1.25;note('Toll interrupted',1)}if(e.exposed>0)n+=4}
damage(e,n)}
function ward(){if(paused||s.drive||charge>0)return;charge=4;phase=.62;ring.position.set(s.x,.3,s.z);tone(110,.6,760);for(let e of enemy)if(d(e,s)<9){let l=d(e,s)||1;e.x+=(e.x-s.x)/l*6;e.z+=(e.z-s.z)/l*6;cancel(e);e.cd=1.4;e.exposed=1.3;damage(e,e.kind===1&&record(1).solved?8:2)}}
function toggleCam(){if(title)return;dashCam=!dashCam;let b=$('cam');b.classList.toggle('on',dashCam);b.setAttribute('aria-pressed',dashCam?'true':'false');note(dashCam?'Dashboard camera · drag to look around':'Chase camera',2);tone(520,.08,700)}
let xdrag=null,jid=null,lastX,lastY;
$('view').onpointerdown=e=>{xdrag=e.pointerId;lastX=e.clientX;lastY=e.clientY;e.target.setPointerCapture(xdrag)};
$('view').onpointermove=e=>{if(e.pointerId!==xdrag||paused)return;s.yaw+=(e.clientX-lastX)*.007;pitch=clamp(pitch+(e.clientY-lastY)*.004,-.12,.68);lastX=e.clientX;lastY=e.clientY;look=1.4};
$('view').onlostpointercapture=()=>xdrag=null;
function joystick(e){let b=$('stick').getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(.35*b.width),y=(e.clientY-b.top-b.height/2)/(.35*b.height),m=Math.max(1,Math.hypot(x,y));joy=[x/m,y/m];$('nub').style.transform='translate('+joy[0]*34+'px,'+joy[1]*34+'px)'}
$('stick').onpointerdown=e=>{jid=e.pointerId;$('stick').setPointerCapture(jid);joystick(e)};$('stick').onpointermove=e=>{if(e.pointerId===jid)joystick(e)};$('stick').onlostpointercapture=()=>{jid=null;joy=[0,0];$('nub').style.transform=''};
$('run').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);keys.shift=true};$('run').onlostpointercapture=()=>keys.shift=false;
$('cases').onclick=cases;$('scan').onclick=scan;$('dodge').onclick=dodge;$('map').onclick=atlas;$('log').onclick=journal;$('act').onclick=use;$('ward').onclick=ward;$('hit').onclick=strike;$('cam').onclick=toggleCam;$('start').onclick=startGame;
addEventListener('pointerdown',sound);onkeydown=e=>{let k=e.key.toLowerCase();if(title){if(k==' '||k=='enter'||k=='e'){e.preventDefault();startGame()}return}sound();if(k==' ')e.preventDefault();if(e.repeat)return;if(paused){if(k=='escape')resume();return}keys[k]=true;({q:scan,r:dodge,c:cases,m:atlas,j:journal,e:use,' ':ward,f:strike,v:toggleCam,escape:journal})[k]?.()};onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>{if(!title){resetInput();save()}};onpagehide=save;
let timer=0;
function step(dt){
 time+=dt;timer+=dt;chainTime-=dt;scanTime-=dt;evade-=dt;dash-=dt;if(chainTime<=0)chain=0;if(timer>3){save();timer=0}delay-=dt;charge-=dt;phase-=dt;fly-=dt;hurt-=dt;look-=dt;notif-=dt;if(notif<=0)$('note').innerText='';
 ambient(dt);
 hlNext-=dt;hlT-=dt;if(hlNext<=0){hlNext=5+Math.random()*8;hlT=.35+Math.random()*.3}
 let x=clamp(joy[0]+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),-1,1),y=clamp(-joy[1]+!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown),-1,1),m=Math.max(1,Math.hypot(x,y)),dx,dz;
 if(s.drive){
 let goal=y*(y<0?10:s.tune?41:31);velocity+=(goal-velocity)*Math.min(1,dt*(keys.shift?9:y==0?2:1.7));if(keys.shift)velocity*=Math.exp(-dt*12);
 s.ca+=x*dt*1.75*clamp(velocity/4,-1,1);if(look<=0)s.yaw+=Math.atan2(Math.sin(s.ca-s.yaw),Math.cos(s.ca-s.yaw))*Math.min(1,dt*6);
 dx=Math.sin(s.ca)*velocity;dz=-Math.cos(s.ca)*velocity;steer=x;bob=0
 }else{
 s.yaw+=dt*2*(!!keys.arrowright-!!keys.arrowleft);
 if(keys.arrowright||keys.arrowleft)x=0;
 let v=(keys.shift?10:5.8)/m;dx=(x*Math.cos(s.yaw)+y*Math.sin(s.yaw))*v;dz=(x*Math.sin(s.yaw)-y*Math.cos(s.yaw))*v;
 steer+=(x*.35-steer)*Math.min(1,dt*8);
 const speed=Math.hypot(dx,dz);
 walking+=Math.min(15.4,speed*1.84)*dt;
 hero.rotation.y=pi-s.yaw-(Math.hypot(x,y)>.1?Math.atan2(x,y):0);
 poseHero(speed);
 if(speed>8.4){dustT+=dt;if(dustT>.09){dustT=0;puff(s.x-dx/speed*.2,.12,s.z-dz/speed*.2,-dx/speed*.7+(Math.random()-.5)*.3,.25+Math.random()*.25,-dz/speed*.7+(Math.random()-.5)*.3,.45,.18,.8,.12,'#9a8ea8')}}
 }
 moveX=dx;moveZ=dz;if(dash>0&&!s.drive){dx=burstX*22;dz=burstZ*22}
 let r=s.drive?2.35:.36;
 if(!blocked(s.x+dx*dt,s.z,r))s.x+=dx*dt;else if(s.drive)velocity*=.8;
 if(!blocked(s.x,s.z+dz*dt,r))s.z+=dz*dt;else if(s.drive)velocity*=.8;
 if(s.drive){
  s.cx=s.x;s.cz=s.z;let av=Math.abs(velocity),sn=Math.sin(s.ca),cs=Math.cos(s.ca);wheels.forEach(w=>w.rotation.x-=velocity*dt*2.3);
  if(av>1.5){exT+=dt;if(exT>.045){exT=0;let sd=Math.random()>.5?.52:-.52,back=av*.055+1.2;puff(s.x-sn*2.72+cs*sd,.26,s.z+cs*2.72+sn*sd,-sn*back+(Math.random()-.5)*.5,.35+Math.random()*.4,cs*back+(Math.random()-.5)*.5,.62,.34,1.45,.15,'#8d8a9c')}
   if(Math.abs(steer)>.45&&av>8){tireT+=dt;if(tireT>.035){tireT=0;for(let sd of [-1,1])puff(s.x-sn*1.6+cs*sd*.95,.2,s.z+cs*1.6+sn*sd*.95,-sn*2-cs*steer*sd*.8,.5+Math.random()*.5,cs*2+sn*steer*sd*.8,.7,.4,1.9,.15,'#767387')}}}
  mirrorGhostT-=dt;if(mirrorGhostT<=0){mirrorGhostT=9+Math.random()*11;if(av>4&&apparLife<=0){mirrorGhostOn=2.3;let side=Math.random()>.5?1.7:-1.7,dist=8.5+Math.random()*4.5;mirrorGhost.position.set(s.x-sn*dist+cs*side,0,s.z+cs*dist+sn*side);tone(310,.5,120)}}
  if(av>6){apparNext-=dt;if(apparNext<=0&&apparLife<=0&&mirrorGhostOn<=0){apparNext=24+Math.random()*22;apparLife=3.4;if(Math.abs(sn)>Math.abs(cs)){let rd=Math.round(s.z/120)*120,sg=sn>0?1:-1;apparX=clamp(s.x+sg*34,-268,268);apparZ=rd+(sg>0?-2:2)}else{let rd=Math.round(s.x/120)*120,sg=cs>0?1:-1;apparZ=clamp(s.z-sg*34,-268,268);apparX=rd+(sg>0?-2:2)}tone(62,.9,30);hlT=.9}}
 }else mirrorGhostT=Math.min(mirrorGhostT,4);
 if(mirrorGhostOn>0){mirrorGhostOn-=dt;let a=clamp(Math.min((2.3-mirrorGhostOn)*4,mirrorGhostOn*1.6),0,1);mirrorGhost.visible=mirrorGhostOn>0;if(mirrorGhost.visible){mirrorGhostM.opacity=.55*a*(.8+.2*Math.sin(time*11));mirrorGhost.position.y=(2.3-mirrorGhostOn)*1.25;mirrorGhost.lookAt(s.x,1.3,s.z)}}else mirrorGhost.visible=false;
 if(apparLife>0){apparLife-=dt;if(s.drive&&d(s,{x:apparX,z:apparZ})<6)apparLife=Math.min(apparLife,.35)}
 if(keys.f)strike();
 for(let e of enemy)if(brain(e,dt))break
}
let dc={},touchUI=false,radarAcc=1;const mqTouch=matchMedia('(pointer:coarse),(max-width:850px)');
function syncTouch(){touchUI=mqTouch.matches}syncTouch();mqTouch.addEventListener?mqTouch.addEventListener('change',syncTouch):mqTouch.addListener&&mqTouch.addListener(syncTouch);
function txt(id,v){let k='t'+id;if(dc[k]!==v){dc[k]=v;$(id).textContent=v}}
function html(id,v){let k='h'+id;if(dc[k]!==v){dc[k]=v;$(id).innerHTML=v}}
function css(id,p,v){let k='c'+id+p;if(dc[k]!==v){dc[k]=v;$(id).style[p]=v}}
function prepare(){
 for(let t of traces){t.a.visible=openTrace(t)&&d(t,s)<(scanTime>0?38:7);t.hoop.rotation.y=time*2;t.hoop.position.y=.8+.12*Math.sin(time*4)}
}
function renderUI(e,touch,warn){
 if(warn===undefined){warn=null;for(let v of enemy)if(v.wind>0&&(!warn||v.wind<warn.wind))warn=v}
 e=warn||e;
 let show=!!e&&!s.drive,box=$('danger');if(box.hidden!==!show)box.hidden=!show;
 if(show)html('danger',types[e.kind]+' · '+e.hp+'/'+e.max+'<div style="width:'+100*e.hp/e.max+'%"></div><em>'+(warn?'DODGE · '+warn.wind.toFixed(1)+'s':e.exposed>0&&record(e.kind)?.solved?'EXPOSED':chain+' / 3 CHAIN')+'</em>');
 css('scan','display',s.drive?'none':'');css('dodge','display',s.drive?'none':'');
 txt('dodge',evade>0?evade.toFixed(1):'DODGE');
 if(s.drive)return;
 let nr=nearest();if(e&&nr&&nr.i===e.i)css('prompt','display','none');
 let t=targetTrace(),p=places[s.track];
 if(t||p.i>=9&&!s.clear.includes(p.i)&&!record(p.i-9).active&&d(p,s)<26&&!nr){
  css('prompt','display','block');txt('prompt',t?(touch?'Scan ':'Q · Scan ')+t.name:known(p.i-9)?'Return to the amber marker':touch?'Scan for traces':'Q · Scan for traces')
 }
}
function render(){
 let now=performance.now(),dtc=Math.min(.05,Math.max(.001,(now-(render._t||now))/1000));render._t=now;
 let dashView=dashCam&&s.drive;
 if(interior.visible!==dashView){interior.visible=dashView;glassCabin.visible=!dashView;windshield.visible=!dashView;windRefl.visible=!dashView}
 camMix+=((s.drive?1:0)-camMix)*Math.min(1,dtc*6);if(camKick>0)camKick=Math.max(0,camKick-dtc);
 let vf=clamp(Math.abs(velocity)/30,0,1),braking=s.drive&&(keys.s||keys.arrowdown||keys.shift);tailK+=(braking?1:0-tailK)*Math.min(1,dtc*14);
 hero.visible=!s.drive;hero.position.set(s.x,.045+bob,s.z);
 car.position.set(s.cx,.035,s.cz);car.rotation.set(0,-s.ca,0);
 chassis.position.y=s.drive?(Math.sin(time*16.5)*.007+Math.sin(time*8.7)*.006)*vf:0;
 chassis.rotation.z=s.drive?-steer*.045*clamp(Math.abs(velocity)/18,0,1):0;
 chassis.rotation.x=s.drive?(-Math.min(.02,Math.abs(velocity)*.0005)+Math.sin(time*12.7)*.006*vf):0;
 steerWheels.forEach(w=>{let tg=s.drive?-steer*.42*clamp(Math.abs(velocity)/7+.2,0,1):0;w.rotation.y+=(tg-w.rotation.y)*Math.min(1,dtc*10)});
 if(steerWheel)steerWheel.rotation.z=-steer*.9*clamp(Math.abs(velocity)/10,0,1);
 let hl=(hlT>0||apparLife>0)?(Math.sin(time*73)>0?.3:1):1;
 headGlows.forEach(g=>g.material.opacity=.7*hl);headBeams.forEach(b=>{if(b.material.uniforms)b.material.uniforms.uO.value=b.userData.base*hl});
 tailGlows.forEach(g=>g.material.opacity=.48+.42*tailK);brakeGlow.material.opacity=.1+.78*tailK;
 rearRefl.material.opacity=.5+.2*Math.sin(time*1.3+velocity*.2);windRefl.material.opacity=.45+.18*Math.sin(time*1.1+velocity*.15+.8);
 let fovTarget;
 if(dashView){
  let sn=Math.sin(s.ca),cs=Math.cos(s.ca),px=s.x-.12*cs+.34*sn,pz=s.z-.12*sn-.34*cs,shake=(Math.sin(time*31)*.012+Math.sin(time*47)*.006)*vf,ey=1.4+Math.sin(time*13)*.008*vf+shake*.5;
  cam.position.set(px,ey,pz);
  let dp=clamp(.2-pitch*.75+(cam.aspect<.8?.15:0),-.5,.5),vy=s.yaw,cp=Math.cos(dp),tx=px+Math.sin(vy)*cp*10,ty=ey+Math.sin(dp)*10,tz=pz-Math.cos(vy)*cp*10;
  if(camKick>0){let q=Math.sin(camKick/.35*pi);ty-=q*.4}
  cam.lookAt(tx,ty,tz);cam.rotateZ(-steer*.04*vf+Math.sin(time*23)*.003*vf);
  fovTarget=72+Math.min(9,Math.abs(velocity)*.22);
 }else{
  let rW=cam.aspect<.8?6.1:4.8,rD=(innerHeight<700?10.4:8.7)+Math.min(2.2,Math.abs(velocity)*.045),r=rW+(rD-rW)*camMix,dir=vDir.set(-Math.sin(s.yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(s.yaw)*Math.cos(pitch)),focus=vFocus.set(s.x,1.34+.11*camMix,s.z);
  for(let i=.3;i<r;i+=.22){if(blocked(s.x+dir.x*i,s.z+dir.z*i,.14)&&Math.abs(s.x+dir.x*i)<278&&Math.abs(s.z+dir.z*i)<278){r=i;break}}
  if(!s.drive){let shift=Math.min(r*.21,innerWidth/innerHeight*.94),xx=Math.cos(s.yaw)*shift,zz=Math.sin(s.yaw)*shift;if(!blocked(focus.x+xx+dir.x*r,focus.z+zz+dir.z*r,.14)){focus.x+=xx;focus.z+=zz}}
  if(camKick>0){let q=Math.sin(camKick/.35*pi);r-=q*1.8;focus.y-=.12*q}
  fovTarget=60+4*camMix+Math.min(10,Math.abs(velocity)*.22*camMix);
  cam.position.copy(focus).addScaledVector(dir,r);cam.position.y=Math.max(.4,cam.position.y);
  if(camMix>.05){let sh=vf*camMix;cam.position.x+=Math.sin(time*29)*.022*sh;cam.position.y+=Math.sin(time*37+1)*.024*sh;cam.position.z+=Math.sin(time*23+.5)*.012*sh}
  cam.lookAt(focus);cam.rotateZ(-steer*.02*vf*camMix);
 }
 let rate=dashView?.22:.12;if(Math.abs(cam.fov-fovTarget)>.05){cam.fov+=(fovTarget-cam.fov)*rate;cam.updateProjectionMatrix()}
 sky.position.copy(cam.position);skyT.value=time;
 sun.position.set(s.x-42,40,s.z-46);sun.target.position.set(s.x,0,s.z);
 if(dashView){
  let sn=Math.sin(s.ca),cs=Math.cos(s.ca),compactMirror=cam.aspect<.8&&innerHeight<700;
  mirrorGrp.scale.setScalar(compactMirror?.66:1);mirrorGrp.position.set(compactMirror?-.045:-.1,compactMirror?1.52:1.515,-.635);
  mirrorCam.position.set(s.x-2.05*sn,1.42+chassis.position.y,s.z+2.05*cs);mirrorCam.lookAt(s.x-14*sn,1.2,s.z+14*cs);mirrorCam.updateMatrixWorld();
  mirrorMesh.visible=false;R.setRenderTarget(mirrorRT);R.clear();R.render(scene,mirrorCam);R.setRenderTarget(null);mirrorMesh.visible=true;
 }
 let p=places[s.track];glyph.visible=!dashView&&d(s,p)>4;glyph.position.set(p.x,2.45+Math.sin(time*2)*.25,p.z);glyph.rotation.y=-s.yaw;glyph.scale.setScalar(clamp(d(s,p)/27,.65,5));glyphRings.forEach((q,i)=>q.rotation.z=time*(i?-.9:.75));
 ring.visible=phase>0;if(ring.visible){ring.rotation.y=time*2.4;ring.scale.setScalar(Math.max(.01,9-14*phase))}beam.visible=fly>0;
 spark.visible=fly>0;if(fly>0){let a=Math.max(0,fly/.22);spark.position.set(sparkX,1.35,sparkZ);spark.scale.set(1.4+(1-a)*3.2,1.4+(1-a)*3.2,1);spark.material.opacity=a*.9}
 ghost.visible=dash>0;if(dash>0){ghost.position.set(s.x,1,s.z);ghost.scale.set(2.6,3.2,1);ghost.material.opacity=Math.max(0,dash/.23)*.45}
 apparition.visible=apparLife>0;if(apparLife>0){let al=clamp(Math.min(apparLife/1.1,(3.4-apparLife)/.45),0,1);apparition.position.set(apparX,.12+Math.sin(time*2.4)*.08,apparZ);apparition.rotation.y=Math.atan2(cam.position.x-apparX,cam.position.z-apparZ);apparition.scale.setScalar(1.1+(3.4-apparLife)*.06);apparMat.opacity=.42*al;apparGlow.material.opacity=.3*al}
 motesWarm.position.set(s.x,Math.sin(time*.35)*.25,s.z);motesCool.position.set(s.x,Math.cos(time*.27)*.35,s.z);motesWarm.rotation.y=time*.025;motesCool.rotation.y=-time*.018;
 radarAcc+=dtc;if(radarAcc>=.034){radarAcc=0;drawMap($('radar'),false)}
 if(gain){let gv=s.drive&&!paused?.075:0;if(gain.gain.value!==gv)gain.gain.value=gv;let ef=45+Math.abs(velocity)*3;if(engine.frequency.value!==ef)engine.frequency.value=ef}
 css('flash','boxShadow',hurt>.35?'inset 0 0 90px #fc2929aa':'none');
 let si=s.drive?clamp((Math.abs(velocity)-10)/30,0,1):0;css('speed','opacity',(si*(dashView?.5:.9)).toFixed(2));
 let mph=Math.round(Math.abs(velocity)*2.237),g=$('gauge');if(g.dataset.v!=String(mph)){g.dataset.v=mph;g.firstElementChild.style.transform='translateX(-50%) rotate('+(-120+clamp(mph/160,0,1)*240).toFixed(0)+'deg)'}
 txt('freqt',s.drive?'66.6 FM · ON AIR':'66.6 FM · DEAD AIR');
 html('case','<b>'+(s.end?'FREE ROAM':'DEAD AIR &nbsp; '+s.clues.length+'/3')+'</b><br>'+p.name+' · '+Math.round(d(s,p))+' m');
 prepare();sun.shadow.needsUpdate=true;R.render(scene,cam);
 txt('rank','LV '+lvl()+'   $'+s.cash+'   HP '+s.hp);css('life','width',s.hp+'%');
 let e=null,ed=23;for(let q of enemy){let dd=d(q,s);if(dd<ed){ed=dd;e=q}}
 let warn=null;for(let v of enemy)if(v.wind>0&&(!warn||v.wind<warn.wind))warn=v;
 txt('gear',s.drive?mph+' MPH':(e||warn)?'WARD '+(charge>0?charge.toFixed(1):'✓')+' · DODGE '+(evade>0?evade.toFixed(1):'✓'):charge>0?'WARD '+charge.toFixed(1):'WARD READY');
 let a=nearest();if(a&&!s.drive&&d(s,carPos())<d(s,a))a=null;let t=s.drive?(a?'Exit · '+a.name:'Exit coupe'):a?'Investigate '+a.name:d(s,carPos())<5?'Enter coupe':e?'F · Strike   /   Space · Ward':'';
 if(t){css('prompt','display','block');txt('prompt',touchUI?t.replace('F · Strike   /   Space · Ward','Strike or ward').replace('Investigate ','Visit '):(t&&(!e||a||s.drive||d(s,carPos())<5)?'E  ·  ':'')+t)}else css('prompt','display','none');
 txt('act',s.drive?'EXIT':a?'VISIT':d(s,carPos())<5?'DRIVE':'USE');txt('run',s.drive?'BRAKE':'RUN');txt('ward',charge>0?charge.toFixed(1):'WARD');let hv=s.drive?'hidden':'visible';css('ward','visibility',hv);css('hit','visibility',hv);
 renderUI(e,touchUI,warn);if(notif>0)css('prompt','display','none');txt('keys',s.drive?'W / S throttle · A / D steer · Shift brake · V cam · M map':'WASD · Drag look · E use · F strike · Space ward · R dodge · Q scan · V cam');
}
let last=performance.now();
function renderTitle(){
 let o=Math.sin(time*.14);
 hero.visible=true;hero.rotation.set(0,-1.49,0);poseHero(0,true);
 hero.position.set(-4.1,.05+bob,7.8);
 car.position.set(-2.7,.035,4);car.rotation.set(0,0,0);chassis.position.y=Math.sin(time*22)*.002;chassis.rotation.set(0,0,0);
 steerWheels.forEach(w=>w.rotation.y+=(.24-w.rotation.y)*.05);
 if(interior.visible){interior.visible=false;glassCabin.visible=true;windshield.visible=true;windRefl.visible=true}
 // Keep the investigator clear of the title as the camera drifts.
 const wide=cam.aspect>=1.08,ft2=wide?50:54;
 cam.position.set(-8.1+o*.54,1.16+Math.sin(time*.21)*.06,9.7-o*.22);
 cam.lookAt(hero.position.x,wide?1.28:.79,hero.position.z);
 cam.rotateY(Math.atan(Math.min(.65,cam.aspect*(wide?.312:.133))));
 if(Math.abs(cam.fov-ft2)>.1){cam.fov+=(ft2-cam.fov)*.12;cam.updateProjectionMatrix()}
 sky.position.copy(cam.position);skyT.value=time;sun.position.set(-2.7-42,40,4-46);sun.target.position.set(-2.7,0,4);
 glyph.visible=ring.visible=beam.visible=spark.visible=ghost.visible=apparition.visible=false;for(let t of traces)t.a.visible=false;
 motesWarm.position.set(-4,Math.sin(time*.35)*.25,3);motesCool.position.set(-4,Math.cos(time*.27)*.35,3);
 sun.shadow.needsUpdate=true;R.setRenderTarget(null);R.render(scene,cam);
}
function stepTitle(dt){time+=dt;ambient(dt)}
function startGame(){if(!title)return;title=false;sound();try{audio&&audio.resume&&audio.resume()}catch{};$('title').classList.add('out');$('hud').style.opacity='1';paused=false;last=performance.now();camMix=0;camKick=.25;pitch=.16;s.yaw=s.ca;resetInput();save();tone(70,.7,38);note('Dead Air · Find Mae at the diner. Open Cases for new hunts.',7)}
function frame(t){let dt=clamp((t-last)/1000,0,.08);last=t;if(title){stepTitle(dt);renderTitle()}else if(!paused){step(dt);render()}else if(gain)gain.gain.value=0;requestAnimationFrame(frame)}
$('hud').style.opacity='0';$('speed').style.opacity='0';R.setRenderTarget(null);renderTitle();requestAnimationFrame(frame)

