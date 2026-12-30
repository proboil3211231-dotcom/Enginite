// Cinematic camera after a period with no input
let AFK_SECONDS=10;
const SHOT_SECONDS=7;
let lastInput=performance.now(),afkStart=0,shotNow=-1;
const fade=document.body.appendChild(document.createElement('div'));
fade.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:1';
const wake=()=>{lastInput=performance.now();afkStart=0;shotNow=-1;fade.style.opacity=0};
for(const e of['keydown','keyup','pointerdown','pointerup','pointermove','touchstart','wheel'])addEventListener(e,wake,{passive:true,capture:true});
// each shot: camera position and look target in car space, at progress k from 0 to 1
const SHOTS=[
 k=>[[-2.7,.45,2.6-k*1.6],[-1,.55,1.3],42],          // low front wheel
 k=>[[4.6-k*1.4,1.5,-5.2],[0,.8,0],50],               // rear three-quarter
 k=>[[Math.sin(k*1.2-.6)*3,11,-4+k*8],[0,0,0],55],    // top-down sweep
 k=>[[-5+k*10,.9,5.4],[0,.8,1.5],48],                 // front bumper flyby
 k=>[[Math.cos(k*2.4)*6.5,2.2,Math.sin(k*2.4)*6.5],[0,.8,0],52]]; // slow orbit
const driveView=view;
view=function(dt,f){
 driveView(dt,f);
 if(Object.values(K).some(Boolean))wake();
 const now=performance.now();if(now-lastInput<AFK_SECONDS*1000)return;
 if(!afkStart)afkStart=now;
 const el=(now-afkStart)/1000,n=Math.floor(el/SHOT_SECONDS),k=(el%SHOT_SECONDS)/SHOT_SECONDS,ease=k*k*(3-2*k);
 if(n!==shotNow)shotNow=n;
 fade.style.opacity=el>1&&(k>.95||k<.02)?1:0;
 const[pos,look,fov]=SHOTS[n%SHOTS.length](ease),g=me.m,p=g.localToWorld(new T.Vector3(...pos)),q=g.localToWorld(new T.Vector3(...look));
 const blend=Math.min(1,el/1.5),b=blend*blend*(3-2*blend);
 g.userData.shell.visible=true;g.userData.cab.visible=false;
 cam.position.lerp(p,b);cam.lookAt(q);cam.fov=cam.fov+(fov-cam.fov)*b;cam.updateProjectionMatrix()};
$('go').addEventListener('click',wake);
