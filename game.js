import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.84;
const scene=new THREE.Scene();scene.background=new THREE.Color('#263b3c');scene.fog=new THREE.FogExp2('#263b3c',.0095);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,900);camera.position.set(0,5,12);
scene.add(new THREE.HemisphereLight(0xb4d1d0,0x182019,1.25));
const moon=new THREE.DirectionalLight(0xc6dfdd,2.0);moon.position.set(-35,60,-24);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const fill=new THREE.PointLight(0xd1dfca,18,100);fill.position.set(2,14,-10);scene.add(fill);
const mats={road:new THREE.MeshStandardMaterial({color:0x252b2b,roughness:.25,metalness:.3}),line:new THREE.MeshStandardMaterial({color:0xc5c1a5,roughness:.65}),ground:new THREE.MeshStandardMaterial({color:0x263a2b,roughness:1}),pine:new THREE.MeshStandardMaterial({color:0x1d382b,roughness:.95}),pine2:new THREE.MeshStandardMaterial({color:0x294333,roughness:.95}),bark:new THREE.MeshStandardMaterial({color:0x493e32,roughness:1}),stone:new THREE.MeshStandardMaterial({color:0x454d4a,roughness:.96}),water:new THREE.MeshStandardMaterial({color:0x345a58,roughness:.13,metalness:.5}),yellow:new THREE.MeshStandardMaterial({color:0xb6a069,roughness:.88}),wood:new THREE.MeshStandardMaterial({color:0x574333,roughness:.9}),house:new THREE.MeshStandardMaterial({color:0x756452,roughness:.9}),roof:new THREE.MeshStandardMaterial({color:0x34332d,roughness:.9}),glass:new THREE.MeshPhysicalMaterial({color:0x526866,roughness:.16,metalness:.45,transparent:true,opacity:.66}),chrome:new THREE.MeshStandardMaterial({color:0xb8c0bc,metalness:.88,roughness:.23}),black:new THREE.MeshStandardMaterial({color:0x090c0c,roughness:.48}),rubber:new THREE.MeshStandardMaterial({color:0x111314,roughness:.82}),paint:new THREE.MeshPhysicalMaterial({color:0x080b0c,metalness:.77,roughness:.21,clearcoat:1,clearcoatRoughness:.12}),interior:new THREE.MeshStandardMaterial({color:0x211b16,roughness:.84}),lamp:new THREE.MeshBasicMaterial({color:0xffe4a4}),red:new THREE.MeshBasicMaterial({color:0xcc392a}),warm:new THREE.MeshStandardMaterial({color:0xffd18a,emissive:0xc66a20,emissiveIntensity:1.4})};
const world=new THREE.Group();scene.add(world);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),mats.ground);ground.rotation.x=-Math.PI/2;ground.position.y=-.14;ground.receiveShadow=true;world.add(ground);
const points=[[-30,0],[-3,-40],[55,-72],[135,-77],[200,-34],[225,28],[193,100],[128,151],[39,168],[-52,149],[-116,111],[-160,54],[-146,-13],[-113,-61],[-75,-77]];
const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal');
const N=900, route=curve.getPoints(N), zoneAt=t=>Math.floor((((t%1)+1)%1)*6), zoneNames=['THE BLACKPINE WOODS','WIDOWMAKER PASS','MIRROR LAKE','HOLLOW CREEK','OLD MILL TUNNEL','FERN VALLEY'], landmarks=['BLACKPINE PASS','WIDOWMAKER HAIRPIN','MIRROR LAKE','HOLLOW CREEK','OLD MILL TUNNEL','FERN VALLEY'];
const widths=[6.2,8,7,10,7.5,10], roadGeo=new THREE.BufferGeometry(), verts=[],uv=[],indices=[];
for(let i=0;i<=N;i++){let t=i/N,p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x),w=widths[zoneAt(t)];for(let edge of [-1,1]){let v=p.clone().addScaledVector(side,w*edge/2);verts.push(v.x,.018,v.z);uv.push(edge===-1?0:1,i/7)}if(i<N){let a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}
roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roadGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();const road=new THREE.Mesh(roadGeo,mats.road);road.receiveShadow=true;world.add(road);
function addRoadMarking(offset,material,width=.12){const g=new THREE.BufferGeometry(),v=[],ix=[];for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x),w=widths[zoneAt(t)];const center=p.clone().addScaledVector(side,offset);v.push(center.x-width/2,.035,center.z,center.x+width/2,.035,center.z);if(i<N){let k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,material);world.add(m)}
addRoadMarking(0,mats.line,.11);
const shoulder=new THREE.MeshStandardMaterial({color:0x605e51,roughness:.9});
function box(parent,x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,r1,r2,h,mat,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function orientAt(t,side=0,forward=0){const p=curve.getPointAt((t+1)%1),tan=curve.getTangentAt((t+1)%1),right=new THREE.Vector3(-tan.z,0,tan.x);p.addScaledVector(right,side).addScaledVector(tan,forward);return {p,tan,right}}
function pine(x,z,size=1,variant=0){let g=new THREE.Group();g.position.set(x,0,z);world.add(g);cylinder(g,0,.6*size,0,.12*size,.18*size,1.2*size,mats.bark,6);for(let j=0;j<3;j++){const h=(1.45+j*.65)*size,r=(1.05-j*.17)*size;const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,variant%2?7:8),j===1?mats.pine2:mats.pine);c.position.y=(1.1+j*.58)*size;c.castShadow=true;g.add(c)}return g}
function deciduous(x,z,size=1){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);cylinder(g,0,.8*size,0,.14*size,.1*size,1.6*size,mats.bark,7);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(size,1),mats.pine2);crown.position.set(0,1.8*size,0);crown.castShadow=true;g.add(crown)}
function rock(x,z,sx,sy,sz,mat=mats.stone){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),mat);r.position.set(x,sy*.38,z);r.scale.set(sx,sy,sz);r.rotation.set(Math.random(),Math.random(),Math.random());r.castShadow=true;world.add(r)}
function cabin(t,side=1,scale=1,diner=false){const {p,tan,right}=orientAt(t,side);const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(tan.x,tan.z);g.scale.setScalar(scale);world.add(g);box(g,0,1.2,0,5,2.4,4,diner?mats.house:mats.wood);box(g,0,2.8,0,5.8,.25,4.8,mats.roof);const roof1=box(g,-1.4,3.15,0,.22,.95,5.2,mats.roof);roof1.rotation.z=-.48;const roof2=box(g,1.4,3.15,0,.22,.95,5.2,mats.roof);roof2.rotation.z=.48;box(g,0,.75,2.04,.8,1.5,.08,mats.wood);for(let x of [-1.65,1.65]){box(g,x,1.45,2.06,.85,.7,.09,mats.glass);box(g,x,1.45,-2.06,.85,.7,.09,mats.glass)}if(diner){box(g,0,2.05,2.1,4,.35,.14,mats.warm);for(let x of [-1.4,0,1.4]){box(g,x,1.2,2.13,.55,.5,.08,mats.glass)}box(g,0,3.7,0,.2,.8,.2,mats.stone)}return g}
function createCar(){const g=new THREE.Group();const body=box(g,0,.83,0,2.02,.62,4.75,mats.paint);body.position.z=.03;const hood=box(g,0,1.18,-1.25,1.91,.17,1.9,mats.paint);hood.rotation.x=-.015;box(g,0,1.16,1.65,1.9,.25,1.18,mats.paint);const roof=box(g,0,1.72,.12,1.62,.17,1.78,mats.paint);roof.rotation.x=-.04;
for(const side of [-1,1]){const win=box(g,side*.82,1.55,.12,.028,.57,1.48,mats.glass);win.rotation.x=-.12;box(g,side*.96,1.35,-.22,.08,.42,1.72,mats.chrome);for(const z of [-1.42,1.42]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,20),mats.rubber);tire.rotation.z=Math.PI/2;tire.position.set(side*1.0,.48,z);tire.castShadow=true;g.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.255,16),mats.chrome);rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);g.add(rim);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.27,12),mats.black);hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);g.add(hub)}box(g,side*1.02,1.13,-.3,.09,.18,.55,mats.chrome);box(g,side*1.1,1.48,-.64,.18,.11,.22,mats.chrome)}
// Distinct Mach 1 details: recessed grille, chrome bumpers, stripes and hood scoop.
box(g,0,.91,-2.4,1.36,.29,.06,mats.black);for(let x of [-.75,.75]){const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.08,24),mats.lamp);lamp.rotation.x=Math.PI/2;lamp.position.set(x,.99,-2.44);g.add(lamp)}box(g,0,.65,-2.43,2.12,.11,.12,mats.chrome);box(g,0,.65,2.43,2.12,.11,.12,mats.chrome);box(g,0,1.31,-1.27,.7,.17,.54,mats.black);box(g,0,1.4,-1.3,.53,.08,.43,mats.paint);for(let x of [-.58,.58])box(g,x,1.24,-1.25,.06,.06,1.8,mats.chrome);for(let x of [-.72,.72]){box(g,x,.97,2.4,.32,.24,.05,mats.red);box(g,x,.74,2.35,.055,.04,.15,mats.chrome)}for(let x of [-.55,.55])cylinder(g,x,.4,2.38,.07,.07,.45,mats.chrome,12).rotation.x=Math.PI/2;
// interior, seats and analog dash details visible through smoked glass
box(g,0,1.52,.2,1.4,.1,1.42,mats.interior);for(let z of [-.35,.65]){box(g,-.42,1.55,z,.48,.18,.43,mats.interior);box(g,.42,1.55,z,.48,.18,.43,mats.interior);box(g,-.42,1.85,z-.12,.48,.52,.16,mats.interior);box(g,.42,1.85,z-.12,.48,.52,.16,mats.interior)}const wheel=new THREE.Mesh(new THREE.TorusGeometry(.18,.025,8,20),mats.chrome);wheel.position.set(-.47,1.53,-.28);wheel.rotation.y=.2;g.add(wheel);for(let x of [-.48,-.24,0,.24,.48]){const exhaust=cylinder(g,x,.43,2.44,.035,.035,.5,mats.chrome,8);exhaust.rotation.x=Math.PI/2}g.castShadow=true;return g}
const car=createCar();world.add(car);
// Set-piece props and nature by six distinct biome intervals.
function roadSidePoint(t,side,extra=0){const o=orientAt(t,side*(widths[zoneAt(t)]/2+extra));return o.p}
function lampPost(t,side=1,warm=false){const {p}=orientAt(t,side*(widths[zoneAt(t)]/2+2));const g=new THREE.Group();g.position.set(p.x,0,p.z);world.add(g);cylinder(g,0,2.3,0,.045,.065,4.6,mats.black,7);box(g,side*.34,4.48,0,.75,.07,.08,mats.black);const light=new THREE.PointLight(warm?0xffc879:0xcbdde2,warm?10:5,16);light.position.set(side*.65,4.3,0);g.add(light);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),warm?mats.warm:mats.lamp);bulb.position.copy(light.position);g.add(bulb)}
function guardrail(t,side=1){const {p,tan}=orientAt(t,side*(widths[zoneAt(t)]/2+1.25));const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(tan.x,tan.z);world.add(g);box(g,0,.78,0,.18,.18,8,mats.wood);for(let z=-3.5;z<=3.5;z+=1.4)box(g,0,.4,z,.16,.8,.18,mats.wood)}
const water=new THREE.Mesh(new THREE.PlaneGeometry(125,80),mats.water);{const o=orientAt(.39,30);water.position.set(o.p.x,-.05,o.p.z);water.rotation.x=-Math.PI/2;water.rotation.z=Math.atan2(curve.getTangentAt(.39).x,curve.getTangentAt(.39).z);world.add(water)}
for(let i=0;i<300;i++){const t=i/300,zone=zoneAt(t),p=curve.getPointAt(t),tan=curve.getTangentAt(t),right=new THREE.Vector3(-tan.z,0,tan.x);const density=zone===0||zone===1||zone===2?1:zone===5?.45:.2;for(let side of [-1,1]){if(Math.random()>density)continue;const distance=widths[zone]/2+4+Math.random()*(zone===0?20:zone===1?16:zone===2?30:zone===5?35:22);const x=p.x+right.x*side*distance+(Math.random()-.5)*7,z=p.z+right.z*side*distance+(Math.random()-.5)*7;if(zone===1&&Math.random()<.42)rock(x,z,2+Math.random()*4,1+Math.random()*3,2+Math.random()*3);else if(zone===5&&Math.random()<.28)deciduous(x,z,1.3+Math.random()*2);else if(Math.random()<.8)pine(x,z,.75+Math.random()*2.2,i+side)}}
// Dense forest stream, mountain crags / falls, lakeshore cabins, rural town, tunnel and open pasture.
for(let i=0;i<16;i++){const t=.035+i*.0034;for(let side of [-1,1]){const {p}=orientAt(t,side*(10+Math.random()*7));box(world,p.x,.05,p.z,1.1,.1,3,mats.water);if(i%3===0)rock(p.x+2,p.z+3,1.2,.45,1.1)}}
for(let i=0;i<27;i++){const t=.17+i*.0042;rock(...[...roadSidePoint(t,(i%2?1:-1)*(10+Math.random()*18)).toArray()],4+Math.random()*5,4+Math.random()*14,4+Math.random()*6);if(i%5===0)guardrail(t,i%2?1:-1)}
// Waterfall ribbon down a remote cliff face.
const fall=new THREE.Mesh(new THREE.PlaneGeometry(7,23),new THREE.MeshBasicMaterial({color:0x9fbfba,transparent:true,opacity:.65,side:THREE.DoubleSide}));{const p=curve.getPointAt(.22);fall.position.set(p.x+41,11,p.z-12);fall.rotation.y=.6;world.add(fall)}
for(const t of [.33,.355,.38,.405])cabin(t,t<.38?-1:1,.8,false);
for(const t of [.48,.49,.51,.53,.56,.58]){const {p}=orientAt(t,16);const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.random()*.3;world.add(g);box(g,0,1.4,0,7,2.8,6,mats.house);const roof=box(g,0,3.2,0,8,.35,7,mats.roof);roof.rotation.z=.06;for(let x of [-2,2]){box(g,x,1.6,3.03,1.3,1,.06,mats.glass);box(g,x,1.6,-3.03,1.3,1,.06,mats.glass)}box(g,0,.8,3.08,.9,1.6,.1,mats.wood);if(t>.50&&t<.55)box(g,0,2.55,3.08,4.8,.4,.16,mats.warm);if(t>.53&&t<.57)cylinder(g,-12,3,0,2.2,2.2,.5,mats.stone,16);}
for(let i=0;i<18;i++)lampPost(.48+i*.006,(i%2?1:-1),true);
// Old Mill Tunnel: dark concrete portal and lit interior along short covered road.
{const t=.68,{p,tan,right}=orientAt(t,0);const angle=Math.atan2(tan.x,tan.z),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=angle;world.add(g);for(let sign of [-1,1]){const portal=new THREE.Mesh(new THREE.BoxGeometry(1,7,13),new THREE.MeshStandardMaterial({color:0x555957,roughness:.93}));portal.position.set(sign*5,3.5,0);g.add(portal);const arch=new THREE.Mesh(new THREE.TorusGeometry(5.1,.65,8,20,Math.PI),new THREE.MeshStandardMaterial({color:0x707572,roughness:.8}));arch.rotation.z=Math.PI;arch.position.set(0,3.5,0);g.add(arch)}const inner=new THREE.Mesh(new THREE.BoxGeometry(9,7,35),new THREE.MeshStandardMaterial({color:0x252a28,side:THREE.BackSide,roughness:.98}));inner.position.set(0,3.5,-10);g.add(inner);for(let z=-25;z<0;z+=5){const l=new THREE.PointLight(0xffbd70,17,12);l.position.set(0,5,z);g.add(l);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.14,8,8),mats.warm);bulb.position.copy(l.position);g.add(bulb)}}
for(let i=0;i<10;i++)guardrail(.72+i*.003,i%2?1:-1);
for(let i=0;i<22;i++){const t=.84+i*.006;const {p,tan,right}=orientAt(t,widths[5]/2+4);const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(tan.x,tan.z);world.add(g);for(let j=-2;j<=2;j++)box(g,j*1.5,.65,0,.11,1.3,.12,mats.wood);box(g,0,1.25,0,7,.13,.18,mats.wood);if(i%3===0)deciduous(p.x+right.x*5,p.z+right.z*5,.8+Math.random())}
// Farm silos, windmills, and roadside sign landmarks.
for(let side of [-1,1]){const p=roadSidePoint(.91,side*22);cylinder(world,p.x,3,p.z,2,2,6,mats.chrome,12);const roof=new THREE.Mesh(new THREE.ConeGeometry(2.1,1,12),mats.roof);roof.position.set(p.x,6.4,p.z);world.add(roof)}
function sign(t,side,text){const {p,tan}=orientAt(t,side*(widths[zoneAt(t)]/2+2));const g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(tan.x,tan.z);world.add(g);cylinder(g,0,1.3,0,.07,.07,2.6,mats.chrome,8);box(g,0,2.15,0,2.4,.65,.12,mats.wood);return g}
for(const [t,s] of [[.08,1],[.27,-1],[.46,1],[.64,-1],[.79,1],[.94,-1]]){const g=sign(t,s);const marker=box(g,0,2.15,.08,1.5,.05,.03,mats.yellow);marker.material=new THREE.MeshBasicMaterial({color:0xe1c885})}
// Floating bridge deck over the river gorge.
{const {p,tan}=orientAt(.64,0),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=Math.atan2(tan.x,tan.z);world.add(g);box(g,0,.06,0,12,.4,26,mats.stone);for(let s of [-1,1]){box(g,s*5,1,0,.25,1.8,26,mats.wood);for(let z=-12;z<=12;z+=3)box(g,s*5,.55,z,.2,1.1,.2,mats.wood)}}
// Rain is a GPU-friendly point field; heavy forest rain is denser than the open valley.
let rainCount=900;const rainPositions=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*70;rainPositions[i*3+1]=Math.random()*32;rainPositions[i*3+2]=(Math.random()-.5)*95}const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb9d1d0,size:.075,transparent:true,opacity:.52,depthWrite:false}));scene.add(rain);
const rainStreakMat=new THREE.LineBasicMaterial({color:0x9fb8b8,transparent:true,opacity:.2});
// Clear zone transitions: warm town glow, mountain fog, tunnel darkness and open-country distance.
function setZone(zone){$('#zone-name').textContent=zoneNames[zone];$('#landmark').textContent=landmarks[zone];const colors=['#263b3c','#354344','#334643','#383c38','#202624','#405047'];scene.background.set(colors[zone]);scene.fog.color.set(colors[zone]);scene.fog.density=[.0095,.0065,.0058,.0045,.006,.0035][zone];$('#weather-name').textContent=['HEAVY RAIN','MOUNTAIN MIST','LAKE DRIZZLE','RAIN EASING','TUNNEL · WARM','CLEARING'][zone];renderer.toneMappingExposure=zone===3?1.02:zone===4?.66:.84}
let tProgress=.005,speed=0,steer=0,steerInput=0,gasInput=0,brakeInput=0,miles=0,paused=false,camMode=0,wipers=false,lights=true,lastZone=-1,lastTime=performance.now();
const carLightL=new THREE.SpotLight(0xdce8d4,36,54,.36,.45,1.2),carLightR=new THREE.SpotLight(0xdce8d4,36,54,.36,.45,1.2);for(const [l,x] of [[carLightL,-.65],[carLightR,.65]]){l.position.set(x,1.1,-2.35);l.target.position.set(x,-.1,-31);car.add(l);car.add(l.target);l.castShadow=false}
function renderFrame(now){requestAnimationFrame(renderFrame);const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;if(!paused){const max=camMode===2?0:92;const accel=gasInput?22:7;speed+=accel*dt*(speed<max?1:0);speed-=brakeInput*43*dt;speed-=(gasInput?.055:.16)*dt;speed=THREE.MathUtils.clamp(speed,0,max);steer=THREE.MathUtils.damp(steer,steerInput,.09,dt);const t=curve.getUtoTmapping(0,0);const segmentLength=curve.getLength();tProgress=(tProgress+speed*dt/2.237/segmentLength*.30)%1;miles+=speed*dt/3600;$('#speed').textContent=String(Math.round(speed)).padStart(2,'0');$('#miles').textContent=miles.toFixed(1).padStart(4,'0');$('#drive-state').textContent=speed<1?'IDLE':brakeInput?'BRAKING':speed>70?'OPEN ROAD':'CRUISING';$('#gear').textContent=speed<1?'P':speed<12?'1':'D';const zone=zoneAt(tProgress);if(zone!==lastZone){lastZone=zone;setZone(zone)}const position=curve.getPointAt(tProgress),tangent=curve.getTangentAt(tProgress),side=new THREE.Vector3(-tangent.z,0,tangent.x);position.addScaledVector(side,steer*1.5);car.position.copy(position);car.position.y=.02+Math.sin(now*.01)*Math.min(speed/800,.045);car.rotation.y=Math.atan2(tangent.x,tangent.z)+steer*.12;const yaw=car.rotation.y;const back=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));if(camMode===0){const target=position.clone().add(new THREE.Vector3(0,2,0));camera.position.copy(position).addScaledVector(back,8.7);camera.position.y+=3.7;camera.lookAt(target.clone().addScaledVector(back,-2))}else if(camMode===1){camera.position.copy(position).add(new THREE.Vector3(0,1.73,0)).addScaledVector(back,-.15);camera.lookAt(position.clone().addScaledVector(back,-12).add(new THREE.Vector3(0,1.6,0)))}else{const orbit=now*.00008;camera.position.set(position.x+Math.cos(orbit)*12,6.5,position.z+Math.sin(orbit)*12);camera.lookAt(position)}
// Rain follows the moving car, and drops fall with an oblique wind direction.
const rp=rain.geometry.attributes.position;for(let i=0;i<rainCount;i++){rp.array[i*3]-=dt*2;rp.array[i*3+1]-=dt*(18+(zone===0?5:0));if(rp.array[i*3+1]<0){rp.array[i*3+1]=26+Math.random()*8;rp.array[i*3]=position.x+(Math.random()-.5)*70;rp.array[i*3+2]=position.z+(Math.random()-.5)*90}}rain.position.x=0;rain.position.z=0;rp.needsUpdate=true;
}camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.render(scene,camera)}requestAnimationFrame(renderFrame);
let quality='high';
const backdrop=$('#modal-backdrop');
const modals=$$('.modal');
let activeModal=null;
function openModal(id,pause=true){
  modals.forEach(m=>m.classList.remove('open'));backdrop.classList.add('open');
  const modal=id?$('#'+id):null;if(modal){modal.classList.add('open');activeModal=modal}
  if(pause){paused=true;steerInput=0;gasInput=0;brakeInput=0}
}
function closeModals(resume=true){
  modals.forEach(m=>m.classList.remove('open'));backdrop.classList.remove('open');activeModal=null;
  if(resume)paused=false;
}
backdrop.addEventListener('click',()=>closeModals(true));
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModals(true)));
$('#pause-btn').addEventListener('click',()=>openModal('settings-modal',true));
$('#resume-btn').addEventListener('click',()=>closeModals(true));
$('#open-playlist').addEventListener('click',()=>openModal('music-modal',true));
$('#map-btn').addEventListener('click',()=>openModal('map-modal',true));
$('#quality-btn').addEventListener('click',()=>openModal('settings-modal',true));
$('#stereo-open').addEventListener('click',e=>{if(!e.target.closest('button'))openModal('music-modal',true)});
$('#stereo-open').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openModal('music-modal',true)});
$('#my-music').addEventListener('click',e=>{e.stopPropagation();openModal('music-modal',true)});

const keys=new Set();
addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
  if(e.code==='Escape'){if(activeModal)closeModals(true);else openModal('settings-modal',true);return}
  keys.add(e.code);updateKeyboard();
});
addEventListener('keyup',e=>{keys.delete(e.code);updateKeyboard()});
function updateKeyboard(){
  steerInput=(keys.has('ArrowLeft')||keys.has('KeyA')?-1:0)+(keys.has('ArrowRight')||keys.has('KeyD')?1:0);
  gasInput=keys.has('ArrowUp')||keys.has('KeyW')||keys.has('Space');
  brakeInput=keys.has('ArrowDown')||keys.has('KeyS');
}

$$('[data-drive]').forEach(btn=>{
  const name=btn.dataset.drive;
  const set=(on)=>{if(name==='left')steerInput=on?-1:0;if(name==='right')steerInput=on?1:0;if(name==='gas')gasInput=on;if(name==='brake')brakeInput=on};
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);set(true)});
  btn.addEventListener('pointerup',()=>set(false));btn.addEventListener('pointercancel',()=>set(false));btn.addEventListener('lostpointercapture',()=>set(false));
});

$('#lights-btn').addEventListener('click',()=>{lights=!lights;carLightL.visible=lights;carLightR.visible=lights;toast(lights?'Headlights on':'Headlights off')});
$('#wipers-btn').addEventListener('click',()=>{wipers=!wipers;$('#wiper-state').textContent=wipers?'ON':'AUTO';toast(wipers?'Wipers on':'Wipers set to auto')});
$('#camera-btn').addEventListener('click',()=>{camMode=(camMode+1)%3;$('#camera-state').textContent=['CHASE','COCKPIT','ORBIT'][camMode];toast(['Chase camera','Cockpit camera','Orbit camera'][camMode])});

let toastTimer=0;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}

function applyQuality(q){
  quality=q;localStorage.setItem('rf-quality',q);
  $$('#quality-btn').forEach(b=>b.textContent=q==='high'?'HD':q==='medium'?'MED':'LOW');
  $$('[data-quality]').forEach(b=>b.classList.toggle('active',b.dataset.quality===q));
  renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?0.75:q==='medium'?1.15:1.7));
  renderer.shadowMap.enabled=q!=='low';moon.castShadow=q!=='low';moon.shadow.mapSize.set(q==='high'?1024:q==='medium'?512:256,q==='high'?1024:q==='medium'?512:256);
  rainCount=q==='low'?450:900;toast(q.toUpperCase()+' graphics');resize();
}
$$('[data-quality]').forEach(b=>b.addEventListener('click',()=>applyQuality(b.dataset.quality)));
applyQuality(localStorage.getItem('rf-quality')||'high');

// Browser audio with a separate ambience/music mix and gentle stereo coloration.
const audio=$('#music-audio');
let playlist=[],currentTrack=-1,shuffle=false,repeat='off',audioContext=null,sourceNode=null,gainNode=null,filterNode=null,dynamicsNode=null;
function ensureAudioGraph(){
  if(audioContext)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioContext=new AC();sourceNode=audioContext.createMediaElementSource(audio);gainNode=audioContext.createGain();filterNode=audioContext.createBiquadFilter();dynamicsNode=audioContext.createDynamicsCompressor();filterNode.type='lowpass';filterNode.frequency.value=18000;filterNode.Q.value=.35;dynamicsNode.threshold.value=-18;dynamicsNode.ratio.value=2.8;sourceNode.connect(filterNode).connect(dynamicsNode).connect(gainNode).connect(audioContext.destination);
}
function setMusicVolume(v){ensureAudioGraph();if(gainNode)gainNode.gain.setTargetAtTime(v, audioContext.currentTime, .02)}
$('#music-volume').addEventListener('input',e=>setMusicVolume(+e.target.value));
$('#dash-volume').addEventListener('input',e=>{const v=+e.target.value;$('#music-volume').value=v;setMusicVolume(v)});

$('#warm-tone').addEventListener('change',e=>{ensureAudioGraph();if(filterNode)filterNode.frequency.setTargetAtTime(e.target.checked?5200:18000,audioContext.currentTime,.05)});
$('#cassette').addEventListener('change',e=>{ensureAudioGraph();if(dynamicsNode){dynamicsNode.threshold.value=e.target.checked?-24:-18;dynamicsNode.ratio.value=e.target.checked?5:2.8}});

function cleanName(name){return name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()||'Untitled track'}
function renderPlaylist(){
  const box=$('#playlist');$('#track-count').textContent=playlist.length+' '+(playlist.length===1?'TRACK':'TRACKS');
  if(!playlist.length){box.innerHTML='<div class="empty-playlist"><span>♫</span><b>Your songs stay on this device</b><small>Add local audio files to get started.</small></div>';return}
  box.innerHTML='';playlist.forEach((track,i)=>{const row=document.createElement('button');row.type='button';row.className='playlist-row'+(i===currentTrack?' active':'');row.innerHTML='<span class="track-num">'+String(i+1).padStart(2,'0')+'</span><span class="track-name">'+escapeHtml(track.name)+'</span><span class="track-format">LOCAL</span>';row.addEventListener('click',()=>loadTrack(i,true));box.appendChild(row)});
}
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
$('#file-input').addEventListener('change',e=>{
  const files=[...e.target.files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(f.name));
  files.forEach(file=>playlist.push({name:cleanName(file.name),file,url:URL.createObjectURL(file)}));
  renderPlaylist();toast(files.length+' track'+(files.length===1?'':'s')+' added');if(currentTrack<0&&playlist.length)loadTrack(0,false);e.target.value='';
});
function loadTrack(i,play){
  if(!playlist.length)return;currentTrack=(i+playlist.length)%playlist.length;const track=playlist[currentTrack];if(audio.src!==track.url)audio.src=track.url;
  $('#current-title').textContent=track.name;$('#radio-title').textContent=track.name.toUpperCase();$('#now-playing-mini').textContent='LOCAL · '+track.name;$('#radio-clock').textContent='TRACK '+String(currentTrack+1).padStart(2,'0');renderPlaylist();if(play)togglePlay(true);
}
function nextTrack(){if(!playlist.length)return;if(shuffle){let n=currentTrack;if(playlist.length>1){while(n===currentTrack)n=Math.floor(Math.random()*playlist.length)}loadTrack(n,true)}else loadTrack(currentTrack+1,true)}
function previousTrack(){if(!playlist.length)return;if(audio.currentTime>4){audio.currentTime=0}else loadTrack(currentTrack-1,true)}
async function togglePlay(forcePlay=false){
  ensureAudioGraph();if(audioContext&&audioContext.state==='suspended')await audioContext.resume();
  if(!playlist.length){openModal('music-modal',true);toast('Add local music to begin');return}
  if(!audio.src&&currentTrack>=0)loadTrack(currentTrack,false);
  if(forcePlay||audio.paused)await audio.play().catch(()=>toast('Tap again to allow audio'));else audio.pause();
}
$('#toggle-play').addEventListener('click',()=>togglePlay());$('#radio-play').addEventListener('click',e=>{e.stopPropagation();togglePlay()});$('#chip-play').addEventListener('click',()=>togglePlay());
$('#next-btn').addEventListener('click',nextTrack);$('#radio-next').addEventListener('click',e=>{e.stopPropagation();nextTrack()});$('#previous-btn').addEventListener('click',previousTrack);$('#radio-back').addEventListener('click',e=>{e.stopPropagation();previousTrack()});
$('#shuffle-btn').addEventListener('click',()=>{shuffle=!shuffle;$('#shuffle-btn').classList.toggle('active',shuffle);toast(shuffle?'Shuffle on':'Shuffle off')});
$('#repeat-btn').addEventListener('click',()=>{repeat=repeat==='off'?'all':'off';$('#repeat-btn').classList.toggle('active',repeat==='all');toast(repeat==='all'?'Repeat playlist':'Repeat off')});
audio.addEventListener('play',()=>{$('#toggle-play').textContent='Ⅱ';$('#radio-play').textContent='Ⅱ';$('#chip-play').textContent='Ⅱ'});
audio.addEventListener('pause',()=>{$('#toggle-play').textContent='▶';$('#radio-play').textContent='▶';$('#chip-play').textContent='▶'});
audio.addEventListener('ended',()=>{if(repeat==='all')loadTrack(currentTrack,true);else nextTrack()});
function formatTime(v){if(!isFinite(v))return'0:00';const m=Math.floor(v/60),s=Math.floor(v%60);return m+':'+String(s).padStart(2,'0')}
audio.addEventListener('loadedmetadata',()=>{$('#duration').textContent=formatTime(audio.duration);$('#seek').value=0});
audio.addEventListener('timeupdate',()=>{$('#current-time').textContent=formatTime(audio.currentTime);$('#duration').textContent=formatTime(audio.duration);if(audio.duration)$('#seek').value=String(Math.round(audio.currentTime/audio.duration*1000))});
$('#seek').addEventListener('input',e=>{if(audio.duration)audio.currentTime=+e.target.value/1000*audio.duration});

// Independent ambience volume is applied to the scene's synth-like noise where available.
let ambienceGain=0.55;
$('#ambience-volume').addEventListener('input',e=>ambienceGain=+e.target.value);

function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='low'?.75:quality==='medium'?1.15:1.7));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);
resize();
