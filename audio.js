// Synthesised turbo inline-six: exhaust, spool whine, compressor flutter and overrun pops
let fx=null;
function engineStart(){
 if(fx)return fx.c.resume();
 const c=new(window.AudioContext||window.webkitAudioContext)(),master=c.createDynamicsCompressor();master.connect(c.destination);
 const noise=c.createBuffer(1,c.sampleRate,c.sampleRate),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const gain=(v,to=master)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},filter=(type,f,q,to)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
 const osc=(type,to)=>{const o=c.createOscillator();o.type=type;o.connect(to);o.start();return o},loop=to=>{const s=c.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start();return s};
 const out=gain(0),low=filter('lowpass',600,3,out),shape=c.createWaveShaper(),curve=new Float32Array(256);
 for(let i=0;i<256;i++){const x=i/128-1;curve[i]=Math.tanh(x*3.2)}shape.curve=curve;shape.connect(low);
 const pre=gain(.5,shape),fire=osc('sawtooth',pre),sub=osc('square',gain(.45,pre)),half=osc('sawtooth',gain(.3,pre)),rasp=gain(.12,pre);loop(filter('bandpass',900,.8,rasp));
 const whine=gain(0),turbo=osc('sine',whine),hiss=gain(0);loop(filter('bandpass',6500,3,hiss));
 const road=gain(0);loop(filter('lowpass',500,.5,road));
 fx={c,noise,gain,filter,out,low,fire,sub,half,rasp,whine,turbo,hiss,road,rpm:900,gear:0,boost:0,gas:false}}
function burst(when,freq,q,vol,len,type='bandpass'){const{c,noise,gain,filter}=fx,g=gain(0),s=c.createBufferSource();s.buffer=noise;s.connect(filter(type,freq,q,g));
 g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(vol,when+.004);g.gain.exponentialRampToValueAtTime(.0001,when+len);s.start(when,Math.random()*.5,len+.02)}
// "stu-tu-tu-tu": pulses slow down and fade
function flutter(strength){let t=fx.c.currentTime+.03,gap=.042;for(let i=0;i<10;i++){burst(t,1900-i*90,2.5,.5*strength*(1-i/12),.032);t+=gap;gap*=1.09}}
function pops(n){const now=fx.c.currentTime;for(let i=0;i<n;i++){const t=now+.08+Math.random()*.55;burst(t,170+Math.random()*120,1,.9,.09,'lowpass');burst(t,2600,1,.18,.03)}}
const GEARS=[0,62,108,158,212,272,500];
function engineUpdate(dt){
 if(!fx)return;const on=state==='race',v=on?Math.hypot(me.vx,me.vz)*4:0,gas=on&&cd<=0&&!!(K.g||(K.n&&nos>.01));
 let gear=fx.gear;if(v>GEARS[gear+1]&&gear<5)gear++;else if(gear>0&&v<GEARS[gear]*.86)gear--;
 const span=(v-GEARS[gear]*.55)/(GEARS[gear+1]-GEARS[gear]*.55),target=v<5?(gas?3500:900):2200+clamp(span,0,1)*5400+(gas?300:0);
 const lifted=fx.gas&&!gas,shifted=gear>fx.gear;
 if(on&&(lifted||shifted)&&fx.boost>.4&&fx.rpm>3800){flutter(fx.boost);if(lifted||Math.random()<.5)pops(2+Math.random()*4|0);fx.boost*=.3}
 fx.gear=gear;fx.gas=gas;fx.rpm+=(target-fx.rpm)*Math.min(1,dt*9);
 fx.boost+=((gas&&fx.rpm>2800?1:0)-fx.boost)*Math.min(1,dt*(gas?1.3:6));
 const f=fx.rpm/20,set=(p,x)=>p.setTargetAtTime(x,fx.c.currentTime,.03),load=gas?1:.35;
 set(fx.fire.frequency,f);set(fx.sub.frequency,f/2);set(fx.half.frequency,f*.75+2);
 set(fx.low.frequency,260+fx.rpm*.22+load*900);set(fx.out.gain,on?.09+load*.08:0);set(fx.rasp.gain,.06+load*.18);
 set(fx.turbo.frequency,2200+fx.boost*5200+fx.rpm*.25);set(fx.whine.gain,on?fx.boost*fx.boost*.035:0);set(fx.hiss.gain,on?fx.boost*.05:0);
 set(fx.road.gain,on?Math.min(.14,v*.0005+(K.d&&v>80?.08:0)):0)}
$('go').removeEventListener('click',audio);
addEventListener('pointerdown',engineStart,{capture:true});addEventListener('keydown',engineStart,{capture:true});
let audioClock=performance.now();
(function tick(){requestAnimationFrame(tick);const now=performance.now(),dt=Math.min(.05,(now-audioClock)/1000);audioClock=now;engineUpdate(dt)})();
build();menu();
