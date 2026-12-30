// Modular 3D buildings: walls, framed windows, balconies, rooftops, entrances. All instanced.
function merge(parts){const p=[],n=[],u=[];for(const g0 of parts){const g=g0.index?g0.toNonIndexed():g0;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
const bx=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
let kit=null;
function cityKit(){if(kit)return kit;
 const std=(color,o={})=>new T.MeshStandardMaterial(Object.assign({color,roughness:.8},o));
 const wall=(color,brick)=>{const x=canvas(256);x.fillStyle=color;x.fillRect(0,0,256,256);speckle(x,256,2200,40,200,1,hash(brick,1)*90|0);
  x.globalAlpha=.3;x.fillStyle='#000';for(let y=0;y<256;y+=brick?16:64){x.fillRect(0,y,256,2);if(brick)for(let i=(y/16%2)*16;i<256;i+=32)x.fillRect(i,y,2,16)}x.globalAlpha=1;
  const t=new T.CanvasTexture(x.canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(brick?3:2,brick?5:4);return std(0xffffff,{map:t})};
 const glass=(c,e)=>std(c,{roughness:e?.35:.06,metalness:e?0:.9,emissive:e,emissiveIntensity:e?.9:0});
 kit={walls:[wall('#8a4636',1),wall('#b9ad97',0),wall('#4d566b',0),wall('#9c6b4a',1)],
  glass:[glass(0x1b2c46,0),glass(0x33281a,0xffb649),glass(0x1d2a33,0xd8ecff),glass(0x3a2c14,0xffd58a)],
  frame:std(0xd9d6cc,{roughness:.55}),slab:std(0x9a9890),metal:std(0x2b3038,{metalness:.7,roughness:.4}),ac:std(0xc5c9cc,{roughness:.6,metalness:.3}),tank:std(0x7a5a3c),
  lamp:new T.MeshBasicMaterial({color:0xffe2a8}),
  frameG:merge([bx(2.9,.18,.4,0,1.1,.2),bx(.18,2.2,.4,-1.36,0,.2),bx(.18,2.2,.4,1.36,0,.2),bx(3.2,.22,.6,0,-1.15,.3),bx(.08,2.1,.1,0,0,.12)]),
  glassG:new T.PlaneGeometry(2.6,2.1).translate(0,0,.07),sillG:bx(3,.16,.4,0,-1.12,.2),
  balcSlab:merge([bx(4,.22,1.5,0,-1.35,.75),bx(.14,1,1.5,-1.93,-.75,.75),bx(.14,1,1.5,1.93,-.75,.75)]),
  railG:merge([bx(3.8,.09,.09,0,-.25,1.45),...[-1.5,-1,-.5,0,.5,1,1.5].map(x=>bx(.06,1,.06,x,-.75,1.45))]),
  acG:merge([bx(2.4,1.2,1.7,0,.6,0),new T.CylinderGeometry(.55,.55,.15,12).translate(0,1.27,0)]),
  tankG:merge([new T.CylinderGeometry(1.8,1.8,3,14).translate(0,3.3,0),new T.ConeGeometry(2,1.1,14).translate(0,5.35,0),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>bx(.22,1.8,.22,x,.9,z))]),
  ventG:merge([new T.CylinderGeometry(.35,.35,1.4,8).translate(0,.7,0),new T.CylinderGeometry(.55,.55,.25,8).translate(0,1.5,0)]),
  doorG:merge([bx(3,3.2,.25,0,1.6,.12),bx(4.6,.25,1.6,0,3.5,.8)])};
 return kit}
function cityBuild(blocks){
 const K_=cityKit(),L={core:[[],[],[],[]],glass:[[],[],[],[]],frame:[],sill:[],slab:[],rail:[],parapet:[],ac:[],tank:[],vent:[],door:[],lamp:[]},halo=[];
 blocks.forEach((b,n)=>{if(b.market)return;for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const x=b.x-11+i*22,z=b.z-14.5+j*29,id=n*4+i*2+j,style=(n+i+j*3)%4,floors=2+Math.floor(hash(id,3)**1.6*(style===2?15:9)),fh=4,H=floors*fh+1,w=17,d=22;
  L.core[style].push([x,.35+H/2,z,[w,H,d],0]);
  for(const[ry,half,len,cols]of[[0,d/2,w,3],[Math.PI,d/2,w,3],[Math.PI/2,w/2,d,4],[-Math.PI/2,w/2,d,4]]){
   const s=Math.sin(ry),c=Math.cos(ry),at=(u,y,out=0)=>[x+s*(half+out)+c*u,y,z+c*(half+out)-s*u];
   for(let f=1;f<floors;f++)for(let k=0;k<cols;k++){const u=(k+.5)*len/cols-len/2,y=.35+f*fh+2,r=hash(id*31+k+Math.round(ry*9),f),p=[...at(u,y),1,ry];
    L.glass[r<.62?0:r<.77?1:r<.86?2:3].push(p);(f<5?L.frame:L.sill).push(p);
    if(style!==2&&f>1&&(k+f+style)%3===0&&hash(id+k,f+40)>.45){L.slab.push(p);L.rail.push(p)}}
   for(let k=0;k<cols;k++){const u=(k+.5)*len/cols-len/2;L.glass[1+(id+k)%3].push([...at(u,2.3),[1.25,1.15,1],ry]);L.frame.push([...at(u,2.3),[1.25,1.15,1],ry])}
   L.parapet.push([...at(0,.35+H+.5,-.25),[len+.1,1,.55],ry]);
   if(ry===(j?0:Math.PI)){L.door.push([...at(0,.35,.3),1,ry]);for(const u of[-2.3,2.3]){const q=at(u,3,.6);L.lamp.push([...q,.22,0]);halo.push(q)}}}
  const top=.35+H;for(let k=0;k<3;k++)L.ac.push([x-5+k*4.5,top,z-6+hash(id,k+20)*4,1,0]);L.vent.push([x+5,top,z+4,1,0],[x-4,top,z+7,1.4,0]);if(hash(id,9)>.45)L.tank.push([x+2,top,z+3,1,0])}});
 const add=(g,m,list,noShadow)=>{const o=inst(g,m,list);o.userData.keep=1;if(noShadow)o.userData.noShadow=1};
 const cube=bx(1,1,1);L.core.forEach((l,i)=>add(cube,K_.walls[i],l));L.glass.forEach((l,i)=>add(K_.glassG,K_.glass[i],l,1));
 add(K_.frameG,K_.frame,L.frame,1);add(K_.sillG,K_.frame,L.sill,1);add(K_.balcSlab,K_.slab,L.slab);add(K_.railG,K_.metal,L.rail,1);add(cube,K_.slab,L.parapet);
 add(K_.acG,K_.ac,L.ac);add(K_.tankG,K_.tank,L.tank);add(K_.ventG,K_.metal,L.vent);add(K_.doorG,K_.metal,L.door);add(new T.SphereGeometry(1,8,6),K_.lamp,L.lamp,1);glows(halo,4.5,0xffbf6a)}
// visible crash barrier wherever the city ends, so nothing blocks you invisibly
function edgeWalls(){const bars=[];for(const s of[-1,1]){const x0=s*380,x1=s*699;bars.push([s*539.5,.8,-189,[320,1.4,1.2],0],[s*539.5,.8,189,[320,1.4,1.2],0],[x1,.8,0,[1.2,1.4,379],0],[x0,.8,-105.5,[1.2,1.4,168],0],[x0,.8,105.5,[1.2,1.4,168],0])}
 inst(bx(1,1,1),new T.MeshStandardMaterial({color:0xd9a520,roughness:.5,emissive:0x3a2a00}),bars).userData.keep=1}
