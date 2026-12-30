// Jointed people drawn with instancing; one shared skeleton is posed for each person
let rig=null,parts=[];
function peopleBuild(){
 const node=(parent,x,y,z)=>{const o=new T.Object3D();o.position.set(x,y,z);parent&&parent.add(o);return o};
 const root=node(null,0,0,0),hips=node(root,0,.98,0),chest=node(hips,0,0,0),neck=node(chest,0,.64,0);
 const limb=(s,parent,x,y,len)=>{const up=node(parent,s*x,y,0),low=node(up,0,-len,0);return[up,low]};
 const[hl,kl]=limb(-1,hips,.11,0,.46),[hr,kr]=limb(1,hips,.11,0,.46),[sl,el]=limb(-1,chest,.29,.54,.32),[sr,er]=limb(1,chest,.29,.54,.32);
 rig={root,hips,chest,hl,kl,hr,kr,sl,el,sr,er};
 const cyl=(a,b,len)=>new T.CylinderGeometry(a,b,len,8).translate(0,-len/2,0),ball=(r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,10,8).scale(sx,sy,sz).translate(x,y,z);
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.75}),col=new T.Color();
 const shirt=i=>col.setHSL(hash(i,1),.6,.45),pants=i=>col.set([0x26314a,0x3b3b3f,0x5a4632,0x1f4d5c][i%4]),skin=i=>col.set([0xf1c9a5,0xc68642,0x8d5524,0xe0ac69][(i*7)%4]),hair=i=>col.set([0x17110d,0x4a2c17,0x8a5a2b,0x555555][(i*3)%4]),shoe=()=>col.set(0x15151a);
 const defs=[[hips,ball(.19,0,.03,0,1,.8,.75),pants],[chest,merge([new T.CylinderGeometry(.24,.17,.55,10).scale(1,1,.65).translate(0,.3,0),ball(.25,0,.52,0,1.15,.45,.62)]),shirt],
  [neck,cyl(.065,.075,.14).translate(0,.12,0),skin],[neck,ball(.15,0,.24,0,.92,1.12,.98),skin],[neck,ball(.162,0,.29,-.025,.98,.85,1.02),hair],
  ...[hl,hr].map(o=>[o,cyl(.11,.08,.47),pants]),...[kl,kr].map(o=>[o,cyl(.08,.055,.44),pants]),...[kl,kr].map(o=>[o,ball(.085,0,-.47,.07,1,.7,1.8),shoe]),
  ...[sl,sr].map(o=>[o,cyl(.075,.055,.33),shirt]),...[el,er].map(o=>[o,merge([cyl(.052,.038,.3),ball(.05,0,-.33,0)]),skin])];
 parts=defs.map(([bone,geo,color])=>{const m=new T.InstancedMesh(geo,mat,people.length);m.frustumCulled=false;m.castShadow=true;for(let i=0;i<people.length;i++)m.setColorAt(i,color(i));scene.add(m);return[bone,m]})}
function peopleUpdate(t){
 const s_=t/1000,R_=rig;
 people.forEach((q,i)=>{const b=q.b,speed=Math.abs(q.v);let x,z,h;
  if(b.market){const s=((q.s+q.v*s_)%60+60)%60;x=b.x+(i%2?-7.5:7.5);z=b.z+(s<30?s-15:45-s)*1.8;h=(s<30)===(q.v>0)?0:Math.PI}
  else{const w=(b.hx-q.in%3-1)*2,d=(b.hz-q.in%3-1)*2,L=2*(w+d),s=((q.s+q.v*s_)%L+L)%L;
   if(s<w){x=b.x-w/2+s;z=b.z-d/2;h=Math.PI/2}else if(s<w+d){x=b.x+w/2;z=b.z-d/2+s-w;h=0}else if(s<2*w+d){x=b.x+w/2-(s-w-d);z=b.z+d/2;h=-Math.PI/2}else{x=b.x-w/2;z=b.z+d/2-(s-2*w-d);h=Math.PI}
   if(q.v<0)h+=Math.PI}
  const p=s_*speed*4.2+i,a=Math.sin(p),c=Math.cos(p);
  R_.root.position.set(x,.35,z);R_.root.rotation.y=h;R_.hips.position.y=.98+Math.abs(c)*.045;R_.chest.rotation.set(.05,a*.08,0);
  R_.hl.rotation.x=-a*.55;R_.hr.rotation.x=a*.55;R_.kl.rotation.x=Math.max(0,c)*.9;R_.kr.rotation.x=Math.max(0,-c)*.9;
  R_.sl.rotation.set(a*.45,0,-.08);R_.sr.rotation.set(-a*.45,0,.08);R_.el.rotation.x=-.25-Math.max(0,-a)*.45;R_.er.rotation.x=-.25-Math.max(0,a)*.45;
  R_.root.updateMatrixWorld(true);for(const[bone,m]of parts)m.setMatrixAt(i,bone.matrixWorld)});
 for(const[,m]of parts)m.instanceMatrix.needsUpdate=true}
