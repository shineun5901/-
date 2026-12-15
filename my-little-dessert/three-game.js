/* My Little Dessert - WebGL 3D layer. Requires THREE r160 global build. */
(() => {
  'use strict';
  if (!window.THREE) return;

  const T = window.THREE;
  const C = {
    cream:0xfff4d9, pink:0xff9ab6, pinkDark:0xd9688a, mint:0x9edbc9,
    yellow:0xffd76d, lavender:0xcbb8ef, wood:0xc98f69, woodDark:0x744d52,
    chocolate:0x70453b, white:0xfffcf5, floor:0xe8bd91, green:0x70b98b,
    blue:0xa9dce4, black:0x4e3a41
  };
  const contexts = { main:null, kitchen:null };
  let editorSelection = null;

  function material(color, extras = {}) {
    return new T.MeshStandardMaterial({ color, roughness:.78, metalness:0, ...extras });
  }
  function mesh(geometry, color, extras) {
    const value = new T.Mesh(geometry, color?.isMaterial ? color : material(color, extras));
    value.castShadow = true; value.receiveShadow = true;
    return value;
  }
  function box(w,h,d,color,x=0,y=0,z=0) {
    const value=mesh(new T.BoxGeometry(w,h,d),color); value.position.set(x,y,z); return value;
  }
  function cylinder(rt,rb,h,color,x=0,y=0,z=0,segments=32) {
    const value=mesh(new T.CylinderGeometry(rt,rb,h,segments),color); value.position.set(x,y,z); return value;
  }
  function sphere(r,color,x=0,y=0,z=0,sx=1,sy=1,sz=1) {
    const value=mesh(new T.SphereGeometry(r,24,18),color); value.position.set(x,y,z); value.scale.set(sx,sy,sz); return value;
  }
  function capsule(radius,length,color) {
    return mesh(new T.CapsuleGeometry(radius,length,6,14),color);
  }
  function groupAt(x=0,y=0,z=0) { const g=new T.Group();g.position.set(x,y,z);return g; }
  function enableShadows(root) { root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return root; }

  function createContext(container, options={}) {
    if (!container) return null;
    const scene=new T.Scene();
    scene.background=new T.Color(options.background||0xfff5ed);
    scene.fog=new T.Fog(options.background||0xfff5ed,25,52);
    const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
    renderer.domElement.className='webgl-canvas';renderer.domElement.setAttribute('aria-label',options.label||'3D 카페 공간');
    container.replaceChildren(renderer.domElement);
    const camera=new T.PerspectiveCamera(options.fov||36,1,.1,100);
    const orbit={theta:options.theta??.72,phi:options.phi??.93,radius:options.radius||28,target:new T.Vector3(...(options.target||[0,2,0])),min:options.min||10,max:options.max||42};
    const ctx={container,scene,renderer,camera,orbit,cleanups:[],running:true,clock:new T.Clock(),mixers:[],characters:new Map(),placements:[],selected:null,kitchen:{},beforeRender:null};
    installOrbit(ctx,options.lockOrbit);resize(ctx);
    const ro=new ResizeObserver(()=>resize(ctx));ro.observe(container);ctx.cleanups.push(()=>ro.disconnect());
    addLights(ctx,options.lighting||'room');
    applyCamera(ctx);
    const loop=()=>{if(!ctx.running)return;ctx.frame=requestAnimationFrame(loop);const dt=Math.min(ctx.clock.getDelta(),.05);ctx.beforeRender?.(dt,ctx.clock.elapsedTime);applyCamera(ctx);renderer.render(scene,camera)};
    loop();return ctx;
  }
  function addLights(ctx,mode) {
    const hemi=new T.HemisphereLight(0xfff5e6,0x7f697c,mode==='kitchen'?1.8:1.5);ctx.scene.add(hemi);
    const sun=new T.DirectionalLight(0xffe7c2,mode==='kitchen'?3.2:2.6);sun.position.set(10,17,12);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;sun.shadow.bias=-.0005;ctx.scene.add(sun);
    const fill=new T.PointLight(0xffb6c8,22,28,2);fill.position.set(-8,8,6);ctx.scene.add(fill);
  }
  function resize(ctx) {
    const w=Math.max(1,ctx.container.clientWidth),h=Math.max(1,ctx.container.clientHeight);
    ctx.renderer.setSize(w,h,false);ctx.camera.aspect=w/h;ctx.camera.updateProjectionMatrix();
  }
  function applyCamera(ctx) {
    const o=ctx.orbit,sin=Math.sin(o.phi);ctx.camera.position.set(o.target.x+o.radius*sin*Math.sin(o.theta),o.target.y+o.radius*Math.cos(o.phi),o.target.z+o.radius*sin*Math.cos(o.theta));ctx.camera.lookAt(o.target);
  }
  function installOrbit(ctx,locked=false) {
    if(locked)return;const canvas=ctx.renderer.domElement,pointers=new Map();let lastPinch=0;
    const down=e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('is-dragging')};
    const move=e=>{if(!pointers.has(e.pointerId)||ctx.editDragging)return;const old=pointers.get(e.pointerId),dx=e.clientX-old.x,dy=e.clientY-old.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===1){ctx.orbit.theta-=dx*.007;ctx.orbit.phi=T.MathUtils.clamp(ctx.orbit.phi+dy*.006,.38,1.28)}else if(pointers.size===2){const pts=[...pointers.values()],dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(lastPinch)ctx.orbit.radius=T.MathUtils.clamp(ctx.orbit.radius-(dist-lastPinch)*.035,ctx.orbit.min,ctx.orbit.max);lastPinch=dist}}
    const up=e=>{pointers.delete(e.pointerId);if(pointers.size<2)lastPinch=0;canvas.classList.remove('is-dragging')};
    const wheel=e=>{e.preventDefault();ctx.orbit.radius=T.MathUtils.clamp(ctx.orbit.radius+e.deltaY*.015,ctx.orbit.min,ctx.orbit.max)};
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('wheel',wheel,{passive:false});
    ctx.cleanups.push(()=>{canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('wheel',wheel)});
  }

  function buildCafe(ctx, options={}) {
    const scene=ctx.scene,decor=options.decor||{};
    const floorColors={honey:0xe8bd91,mint:0xb7d8c6,cream:0xf2d9aa};const wallColors={pink:0xffdce8,cream:0xfff1d4,lavender:0xe4dafa};
    const floor=box(27,.5,21,floorColors[decor.floor]||C.floor,0,-.3,0);scene.add(floor);
    for(let z=-9.5;z<10;z+=2){const seam=box(26.6,.025,.035,0xb98266,0,.01,z);seam.castShadow=false;scene.add(seam)}
    scene.add(box(27,8,.45,wallColors[decor.wall]||0xffdce8,0,3.8,-10.2));scene.add(box(.45,8,20,0xffedda,-13.25,3.8,0));
    scene.add(box(27,.32,.6,C.woodDark,0,.22,-9.8),box(.6,.32,20,C.woodDark,-12.9,.22,0));
    addWindow(scene,-6,4.3,-9.92);addWindow(scene,4.5,4.3,-9.92);addDoor(scene,11.4,0,-9.88);
    addPendant(scene,-5,7.2,-1);addPendant(scene,2,7.2,-1);addPendant(scene,8,7.2,-1);
    const counter=groupAt(0,0,-5.9);counter.add(box(15,2.2,2.6,0xf2b991,0,1.1,0),box(15.5,.28,2.9,C.woodDark,0,2.3,0));scene.add(counter);
    const display=createShowcase();display.position.set(-4.5,2.6,-5.8);scene.add(display);
    const coffee=createCoffeeMachine();coffee.position.set(4.6,2.55,-5.7);scene.add(coffee);
    const oven=createOven();oven.position.set(-10.6,0,-6.9);scene.add(oven);
    const prep=box(4,1.7,2.7,0x92cdb9,-8.5,.85,-2.6);scene.add(prep);
    [-6,0,6].forEach((x,i)=>scene.add(createTableSet(x,0,i%2?2.5:3.4)));
    scene.add(createPlant(-11.5,0,7.5),createPlant(11.2,0,-6.8));
    const shelf=groupAt(9.9,1.7,-9.65);shelf.add(box(4.6,3.4,.5,0xe7b485));[-1,0,1].forEach(y=>shelf.add(box(4.3,.15,.9,C.woodDark,0,y,0.45)));scene.add(shelf);
    ['donut','croissant','pudding','macaron','cupcake'].forEach((id,i)=>{const d=createDessert(id,.5);d.position.set(8.4+i*.72,2.1+(i%2)*.85,-9);scene.add(d)});
    (options.placements||[]).forEach((p,i)=>addPlacement(ctx,p,i));
  }
  function addWindow(scene,x,y,z){const g=groupAt(x,y,z);g.add(box(5.1,3.4,.22,C.white));const glass=box(4.6,2.9,.18,material(C.blue,{transparent:true,opacity:.54,roughness:.25}));glass.position.z=.1;g.add(glass,box(.16,3,.32,C.woodDark),box(4.7,.16,.32,C.woodDark));scene.add(g)}
  function addDoor(scene,x,y,z){const g=groupAt(x,y,z);g.add(box(2.6,5.7,.35,0xf0ae8e,0,2.85,0),sphere(.12,C.yellow,.85,2.8,.24));scene.add(g)}
  function addPendant(scene,x,y,z){const g=groupAt(x,y,z);g.add(cylinder(.05,.05,2.2,C.black,0,-1.1,0),mesh(new T.ConeGeometry(.7,.7,24,1,true),material(C.yellow,{side:T.DoubleSide})));g.children[1].position.y=-2.2;const light=new T.PointLight(0xffdc98,12,8,2);light.position.y=-2.2;g.add(light);scene.add(g)}
  function createTableSet(x,y,z){const g=groupAt(x,y,z);g.add(cylinder(2.1,2.1,.25,C.cream,0,2.1,0),cylinder(.28,.42,2,C.woodDark,0,1,0));[[0,-2.5,0],[0,2.5,Math.PI],[2.7,0,-Math.PI/2],[-2.7,0,Math.PI/2]].forEach(([cx,cz,r])=>{const chair=groupAt(cx,0,cz);chair.rotation.y=r;chair.add(box(1.3,.25,1.25,C.pink,0,1,0),box(1.3,1.45,.25,C.pink,0,1.7,.5),cylinder(.12,.12,1,C.woodDark,-.45,.5,-.38),cylinder(.12,.12,1,C.woodDark,.45,.5,-.38));g.add(chair)});return g}
  function createShowcase(){const g=new T.Group();g.add(box(7,.32,1.9,C.woodDark,0,0,0),box(7,.22,1.9,C.cream,0,2.25,0));const glass=material(0xcdf0f1,{transparent:true,opacity:.34,roughness:.15,side:T.DoubleSide});g.add(box(.16,2,1.8,glass,-3.4,1.15,0),box(.16,2,1.8,glass,3.4,1.15,0),box(6.7,2,.12,glass,0,1.15,.85));['strawberryCake','cookie','pudding','macaron'].forEach((id,i)=>{const d=createDessert(id,.47);d.position.set(-2.45+i*1.65,.35,.15);g.add(d)});return g}
  function createCoffeeMachine(){const g=new T.Group();g.add(box(3,1.8,1.5,0x83b7ad,0,.9,0),box(3.2,.28,1.7,C.woodDark,0,1.9,0),cylinder(.2,.2,.8,C.black,-.7,-.15,.4),cylinder(.2,.2,.8,C.black,.7,-.15,.4));[-.7,.7].forEach(x=>g.add(cylinder(.46,.38,.55,C.white,x,-.65,.45)));g.add(sphere(.25,C.pinkDark,-.7,1,.78),sphere(.25,C.yellow,.1,1,.78),sphere(.25,C.mint,.9,1,.78));return g}
  function createOven(){const g=new T.Group();g.add(box(3.5,4.2,2.1,0xb7c8c5,0,2.1,0),box(2.75,2.15,.15,material(0x332e38,{roughness:.3}),0,2,-1.08),box(2.4,.15,.2,C.black,0,3.35,-1.2));[-.9,0,.9].forEach(x=>g.add(cylinder(.18,.18,.2,C.pink,x,3.75,-1.18)));return g}
  function createPlant(x,y,z){const g=groupAt(x,y,z);g.add(cylinder(.65,.45,1,0xe89ca8,0,.5,0));for(let i=0;i<7;i++){const leaf=sphere(.55,C.green,Math.sin(i*2.4)*.45,1.35+(i%3)*.35,Math.cos(i*2.4)*.45,.55,1.25,.35);leaf.rotation.z=(i%2?.45:-.45);g.add(leaf)}return g}

  function createDessert(id,scale=1) {
    const g=new T.Group();g.userData.dessert=id;
    if(/Cake|cake|tiramisu/.test(id)){g.add(cylinder(1.1,1.1,.5,id==='chocoCake'||id==='tiramisu'?C.chocolate:0xffd8c9,0,.25,0),cylinder(1.04,1.04,.22,C.white,0,.57,0));if(id==='cheeseCake')g.children[0].material=material(0xffe49c);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.add(sphere(.17,id==='matchaCake'?C.green:id==='blueberryTart'?0x766fb6:C.pinkDark,Math.cos(a)*.72,.78,Math.sin(a)*.72))}}
    else if(id==='donut'){const d=mesh(new T.TorusGeometry(.85,.35,16,32),material(C.pink));d.rotation.x=Math.PI/2;d.position.y=.35;g.add(d);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;g.add(box(.06,.05,.24,i%2?C.yellow:C.white,Math.cos(a)*.83,.72,Math.sin(a)*.83))}}
    else if(id==='croissant'){for(let i=-2;i<=2;i++){const p=sphere(.48-i*i*.035,0xe6a853,i*.48,.38,Math.abs(i)*.12,1,1.05,.85);p.rotation.z=i*.16;g.add(p)}}
    else if(id==='saltBread'){const b=capsule(.48,1.25,0xe5aa65);b.rotation.z=Math.PI/2;b.position.y=.45;g.add(b,box(.95,.06,.15,C.white,0,.82,0))}
    else if(id==='pudding'){g.add(cylinder(.62,.82,1,0xffdb72,0,.5,0),cylinder(.64,.64,.14,0xb16d45,0,1.04,0));}
    else if(id==='tart'||id==='blueberryTart'){g.add(cylinder(.95,.78,.4,0xd89c58,0,.2,0),cylinder(.78,.78,.22,C.cream,0,.48,0));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.add(sphere(.14,i%2?C.pinkDark:0x6f72b9,Math.cos(a)*.55,.68,Math.sin(a)*.55))}}
    else if(id==='waffle'){g.add(box(1.8,.26,1.5,0xd99b52,0,.25,0));for(let i=-2;i<=2;i++){g.add(box(.08,.08,1.52,0xb77743,i*.34,.43,0),box(1.82,.08,.08,0xb77743,0,.43,i*.27))}}
    else if(id==='pancake'){for(let i=0;i<3;i++)g.add(cylinder(1,1,.24,0xe2a85d,0,.14+i*.24,0));g.add(box(.35,.15,.35,C.yellow,0,.95,0))}
    else if(id==='icecream'){const cone=mesh(new T.ConeGeometry(.55,1.3,24),material(0xd99a55));cone.position.y=.65;g.add(cone,sphere(.65,C.pink,0,1.55,0),sphere(.55,C.cream,.3,1.9,0))}
    else if(id==='parfait'){const glass=mesh(new T.CylinderGeometry(.72,.46,1.7,24,1,true),material(0xcfeff1,{transparent:true,opacity:.42,side:T.DoubleSide}));glass.position.y=.9;g.add(glass,cylinder(.58,.42,.35,C.pink,0,.45,0),cylinder(.64,.55,.35,C.cream,0,.82,0),sphere(.62,C.pink,0,1.45,0),sphere(.18,C.pinkDark,0,2.02,0))}
    else if(id==='macaron'){g.add(cylinder(.8,.8,.3,C.pink,0,.2,0),cylinder(.72,.72,.22,C.cream,0,.45,0),cylinder(.8,.8,.3,C.pink,0,.7,0))}
    else if(id==='cookie'||id==='chocoCookie'){g.add(cylinder(.9,.9,.25,0xd89c58,0,.18,0));for(let i=0;i<7;i++){const a=i*2.4;g.add(sphere(.1,C.chocolate,Math.sin(a)*.55,.34,Math.cos(a)*.55))}}
    else if(id==='cupcake'){g.add(cylinder(.62,.8,.8,0xe99aab,0,.4,0),sphere(.72,C.cream,0,1,0),sphere(.2,C.pinkDark,0,1.65,0))}
    else {g.add(cylinder(.75,.75,.6,C.cream,0,.3,0),sphere(.3,C.pink,0,.8,0))}
    g.scale.setScalar(scale);return enableShadows(g);
  }

  function createCharacter(data,index) {
    const palette=[0xffa6bc,0x94d6c2,0xc5afea,0xffcf72],skin=[0xffd2b8,0xf2bd96,0xd99d78];const g=new T.Group();g.userData.customerId=data.id;
    const body=capsule(.42,.72,palette[index%palette.length]);body.position.y=1.05;g.add(body);
    const head=sphere(.72,skin[index%skin.length],0,2.18,0);g.add(head);
    const hair=sphere(.76,[0x60413c,0x342e35,0xa66d4b][index%3],0,2.42,-.04,1.02,.72,1.02);g.add(hair);
    const fringe=sphere(.52,hair.material,0,2.42,.55,1,.46,.3);g.add(fringe);
    [-.25,.25].forEach(x=>{g.add(sphere(.065,C.black,x,2.2,.67),sphere(.08,0xff91a5,x*1.45,2.02,.65))});
    const smile=mesh(new T.TorusGeometry(.12,.025,8,16,0,Math.PI),material(C.black));smile.position.set(0,2.03,.68);smile.rotation.z=Math.PI;g.add(smile);
    const leftLeg=groupAt(-.2,.55,0),rightLeg=groupAt(.2,.55,0);leftLeg.add(cylinder(.12,.13,.75,C.white,0,-.35,0));rightLeg.add(cylinder(.12,.13,.75,C.white,0,-.35,0));g.add(leftLeg,rightLeg);
    const label=makeLabel(`${data.icon||'🙂'} ${data.name||'손님'}`);label.position.set(0,3.35,0);g.add(label);
    g.userData.leftLeg=leftLeg;g.userData.rightLeg=rightLeg;g.scale.setScalar(.82);return enableShadows(g);
  }
  function makeLabel(text){const c=document.createElement('canvas');c.width=256;c.height=72;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.93)';x.roundRect(3,3,250,64,24);x.fill();x.strokeStyle='#efcbd3';x.lineWidth=5;x.stroke();x.fillStyle='#5a3d45';x.font='bold 25px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,36);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(2.9,.82,1);return s}
  function syncCharacters(ctx,customers=[]) {
    const seats=[[-6,0,1.15],[0,0,.25],[6,0,1.15]];const active=new Set(customers.map(c=>c.id));
    ctx.characters.forEach((g,id)=>{if(!active.has(id)){g.userData.leaving=true;g.userData.target=new T.Vector3(11,0,8)}});
    customers.forEach((c,i)=>{let g=ctx.characters.get(c.id);if(!g){g=createCharacter(c,i);g.position.set(11,0,8);ctx.scene.add(g);ctx.characters.set(c.id,g)}g.userData.target=new T.Vector3(...seats[i%seats.length]);g.userData.leaving=false;g.userData.patience=c.patience});
  }
  function animateCharacters(ctx,dt,time) {
    ctx.characters.forEach((g,id)=>{const target=g.userData.target||g.position,d=g.position.distanceTo(target),walking=d>.12;if(walking){g.position.lerp(target,Math.min(1,dt*1.7));g.lookAt(target.x,g.position.y,target.z);g.userData.leftLeg.rotation.x=Math.sin(time*10)*.65;g.userData.rightLeg.rotation.x=-Math.sin(time*10)*.65}else{g.userData.leftLeg.rotation.x=0;g.userData.rightLeg.rotation.x=0;g.rotation.z=Math.sin(time*2+g.position.x)*.012}if(g.userData.leaving&&d<.2){ctx.scene.remove(g);disposeObject(g);ctx.characters.delete(id)}})
  }

  function furnitureModel(id) {
    if(id==='plant')return createPlant(0,0,0);
    if(id==='lamp'){const g=new T.Group();g.add(cylinder(.08,.08,4,C.black,0,2,0),mesh(new T.ConeGeometry(.75,.8,24,1,true),material(C.yellow,{side:T.DoubleSide})));g.children[1].position.y=3.6;return g}
    if(id==='case')return createShowcase();
    const g=createTableSet(0,0,0);g.scale.setScalar(.72);return g;
  }
  function addPlacement(ctx,p,index) {const g=furnitureModel(p.id);g.position.set(p.x||0,0,p.z||0);g.rotation.y=p.r||0;g.userData.placementIndex=index;g.userData.isPlacement=true;ctx.scene.add(g);ctx.placements[index]=g;return g}
  function installEditor(ctx,onChange,onSelect) {
    const canvas=ctx.renderer.domElement,ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();let moved=false;
    const setPointer=e=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,ctx.camera)};
    const rootOf=o=>{while(o&&o.parent&&!o.userData.isPlacement)o=o.parent;return o?.userData.isPlacement?o:null};
    const down=e=>{setPointer(e);const target=rootOf(ray.intersectObjects(ctx.placements.filter(Boolean),true)[0]?.object);if(!target)return;ctx.editDragging=true;moved=false;selectPlacement(ctx,target,onSelect);e.stopPropagation();canvas.setPointerCapture?.(e.pointerId)};
    const move=e=>{if(!ctx.editDragging||!ctx.selected)return;setPointer(e);if(ray.ray.intersectPlane(plane,hit)){ctx.selected.position.x=T.MathUtils.clamp(hit.x,-11,11);ctx.selected.position.z=T.MathUtils.clamp(hit.z,-8.5,8.5);moved=true}};
    const up=()=>{if(!ctx.editDragging)return;ctx.editDragging=false;if(moved)onChange?.(placementData(ctx.selected))};
    canvas.addEventListener('pointerdown',down,true);canvas.addEventListener('pointermove',move,true);canvas.addEventListener('pointerup',up,true);ctx.cleanups.push(()=>{canvas.removeEventListener('pointerdown',down,true);canvas.removeEventListener('pointermove',move,true);canvas.removeEventListener('pointerup',up,true)});
  }
  function selectPlacement(ctx,g,onSelect){if(ctx.selected)ctx.selected.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(0)});ctx.selected=g;editorSelection=g;g.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(0x331018)});onSelect?.(g.userData.placementIndex)}
  function placementData(g){return {index:g.userData.placementIndex,x:+g.position.x.toFixed(2),z:+g.position.z.toFixed(2),r:+g.rotation.y.toFixed(3)}}

  function initCafe(container,state) {
    destroyMain();const ctx=createContext(container,{label:'회전과 확대가 가능한 3D 카페',radius:29,target:[0,2,0]});if(!ctx){container.innerHTML='<p>WebGL을 시작할 수 없어요.</p>';return}
    contexts.main=ctx;buildCafe(ctx,{decor:state.decor,placements:state.placements});syncCharacters(ctx,state.customers);ctx.beforeRender=(dt,time)=>animateCharacters(ctx,dt,time);
  }
  function initInterior(container,state,handlers={}) {
    destroyMain();const ctx=createContext(container,{label:'3D 인테리어 편집 공간',radius:27,target:[0,1.8,0]});if(!ctx)return;contexts.main=ctx;buildCafe(ctx,{decor:state.decor,placements:state.placements});installEditor(ctx,handlers.onChange,handlers.onSelect);ctx.beforeRender=(dt,time)=>{ctx.placements.forEach(g=>{if(g===ctx.selected)g.position.y=.08+Math.sin(time*4)*.04})};
  }
  function syncCustomers(customers){if(contexts.main)syncCharacters(contexts.main,customers)}
  function resetCamera(){const ctx=contexts.main;if(!ctx)return;ctx.orbit.theta=.72;ctx.orbit.phi=.93;ctx.orbit.radius=28;ctx.orbit.target.set(0,2,0)}
  function zoom(delta){const ctx=contexts.main;if(ctx)ctx.orbit.radius=T.MathUtils.clamp(ctx.orbit.radius+delta,ctx.orbit.min,ctx.orbit.max)}
  function rotateSelected(amount){const ctx=contexts.main;if(!ctx?.selected)return null;ctx.selected.rotation.y+=amount;return placementData(ctx.selected)}
  function removeSelected(){const ctx=contexts.main;if(!ctx?.selected)return null;const index=ctx.selected.userData.placementIndex;ctx.scene.remove(ctx.selected);disposeObject(ctx.selected);ctx.placements[index]=null;ctx.selected=null;editorSelection=null;return index}
  function addFurniture(id,index){const ctx=contexts.main;if(!ctx)return;const p={id,x:0,z:4,r:0};const g=addPlacement(ctx,p,index);selectPlacement(ctx,g);return placementData(g)}

  function buildKitchen(ctx,type,step,recipe) {
    ctx.scene.add(box(13,.65,9,0xf0bd94,0,-.35,0),box(13,7,.4,0xffdce8,0,3.2,-4.6));
    const bench=box(10,1.2,5,C.cream,0,.6,0);ctx.scene.add(bench);
    const bowl=createBowl();bowl.position.set(0,1.55,0);ctx.kitchen.bowl=bowl;
    if(step===0){ctx.scene.add(bowl);['flour','egg','strawberry','chocolate'].forEach((_,i)=>{const ing=sphere(.35,[C.cream,C.yellow,C.pink, C.chocolate][i],-2.3+i*1.5,3.3,-.3);ing.userData.baseY=ing.position.y;ctx.scene.add(ing);ctx.kitchen.ingredients??=[];ctx.kitchen.ingredients.push(ing)})}
    if(step===1){ctx.scene.add(bowl);const batter=cylinder(1.13,1.13,.12,type==='drink'?C.chocolate:0xffd59f,0,1.72,0);ctx.scene.add(batter);ctx.kitchen.batter=batter;const whisk=createWhisk();whisk.position.set(.2,2.25,0);whisk.rotation.z=-.35;ctx.scene.add(whisk);ctx.kitchen.whisk=whisk}
    if(step===2){const oven=createOven();oven.position.set(0,.25,0);oven.scale.setScalar(1.5);ctx.scene.add(oven);const dish=type==='drink'?createCoffeeMachine():createDessert(recipe||'strawberryCake',.75);dish.position.set(0,1.5,-1.65);ctx.scene.add(dish);ctx.kitchen.dish=dish}
    if(step===3){const dish=type==='drink'?createLatte():createDessert(recipe||'strawberryCake',1.7);dish.position.set(0,1.2,0);ctx.scene.add(dish);ctx.kitchen.dish=dish}
    ctx.beforeRender=(dt,time)=>{ctx.kitchen.ingredients?.forEach((o,i)=>o.position.y=o.userData.baseY+Math.sin(time*2+i)*.18);if(ctx.kitchen.whisk)ctx.kitchen.whisk.rotation.y+=dt*1.5};
  }
  function createBowl(){const g=new T.Group();const outer=mesh(new T.SphereGeometry(1.5,32,18,0,Math.PI*2,Math.PI/2,Math.PI/2),material(C.mint,{side:T.DoubleSide}));outer.scale.y=.65;g.add(outer);return g}
  function createWhisk(){const g=new T.Group();g.add(cylinder(.13,.13,2.2,C.woodDark,0,1.1,0));for(let i=0;i<4;i++){const loop=mesh(new T.TorusGeometry(.36,.035,8,20),material(0xc5b9b9,{metalness:.25}));loop.position.y=-.18;loop.rotation.y=i*Math.PI/4;g.add(loop)}return g}
  function createLatte(){const g=new T.Group();g.add(cylinder(.9,.7,1.35,C.white,0,.68,0));const coffee=cylinder(.77,.77,.08,0x9a684b,0,1.37,0);g.add(coffee);const art=mesh(new T.TorusGeometry(.3,.09,12,24),material(C.white));art.rotation.x=Math.PI/2;art.position.y=1.44;g.add(art);return g}
  function initKitchen(container,type,step,recipe){destroyKitchen();const ctx=createContext(container,{label:'3D 요리 작업대',radius:12,target:[0,1.7,0],theta:.3,phi:1.05,min:8,max:16,lighting:'kitchen'});if(!ctx)return;contexts.kitchen=ctx;buildKitchen(ctx,type,step,recipe)}
  function pulseKitchen(action,progress=0,x=.5,y=.5){const k=contexts.kitchen?.kitchen;if(!k)return;if(action==='mix'){if(k.whisk)k.whisk.rotation.y+=1.2;if(k.batter){k.batter.scale.setScalar(1+progress*.08);k.batter.material.color.lerp(new T.Color(C.cream),.08)}}if(action==='heat'&&k.dish)k.dish.scale.setScalar(.75+progress*.003);if(action==='top'&&k.dish){const a=(x-.5)*Math.PI*2,r=.35+Math.abs(y-.5)*.7;const top=sphere(.13,progress%2?C.pinkDark:0x6f72b9,Math.cos(a)*r,2.25,Math.sin(a)*r);k.dish.add(top)}}

  function initDirectCook(container,mode,recipe,handlers={}) {
    destroyKitchen();
    const ctx=createContext(container,{label:`직접 조작하는 3D ${mode} 미니게임`,radius:10.5,target:[0,1.4,0],theta:.12,phi:1.02,min:9,max:12,lighting:'kitchen',lockOrbit:true});
    if(!ctx)return;contexts.kitchen=ctx;buildDirectStation(ctx,mode,recipe);installDirectTool(ctx,mode,handlers);return ctx.interaction;
  }
  function buildDirectStation(ctx,mode,recipe) {
    ctx.scene.add(box(13,.65,9,0xf0bd94,0,-.35,0),box(13,7,.4,0xffdce8,0,3.2,-4.6));
    ctx.scene.add(box(10,1.2,5,C.cream,0,.6,0));
    const interaction={mode,samples:[],dollops:[],result:{progress:0,score:0},grabbed:false,moveCount:0,lastDollop:null};ctx.interaction=interaction;
    if(mode==='egg'){
      const bowl=createBowl();bowl.position.set(0,1.05,0);ctx.scene.add(bowl);interaction.bowl=bowl;
      const egg=new T.Group();egg.add(sphere(.48,0xfff2cc,0,0,0,1,.75,1));egg.position.set(2.6,2.2,1.5);ctx.scene.add(egg);interaction.tool=egg;interaction.planeY=1.75;
    }else if(mode==='measure'){
      const bowl=createBowl();bowl.position.set(0,1.05,0);ctx.scene.add(bowl);interaction.bowl=bowl;interaction.amount=0;
      const bag=new T.Group();bag.add(box(1.05,1.45,.65,0xfff6df),box(.72,.18,.48,C.pink,0,.35,.34));bag.position.set(2.5,2.5,1.5);ctx.scene.add(bag);interaction.tool=bag;interaction.planeY=2.15;
    }else if(mode==='rolling'){
      const dough=cylinder(1.45,1.45,.42,0xf3cf93,0,1.35,0);dough.scale.set(1,1,1);ctx.scene.add(dough);interaction.dough=dough;
      const pin=new T.Group(),bar=cylinder(.28,.28,4.3,0xb87852);bar.rotation.z=Math.PI/2;pin.add(bar);[-2.5,2.5].forEach(x=>{const handle=cylinder(.16,.16,1.15,C.woodDark,x,0,0);handle.rotation.z=Math.PI/2;pin.add(handle)});pin.position.set(0,2.05,1.85);ctx.scene.add(pin);interaction.tool=pin;interaction.planeY=1.65;
    }else if(mode==='whisk'||mode==='batter'){
      const bowl=createBowl();bowl.position.set(0,1.05,0);ctx.scene.add(bowl);interaction.bowl=bowl;
      const cream=cylinder(1.12,1.12,.14,0xffe9c9,0,1.28,0);ctx.scene.add(cream);interaction.cream=cream;
      const whisk=createWhisk();whisk.position.set(2.35,2.2,1.4);whisk.rotation.z=-.38;ctx.scene.add(whisk);interaction.tool=whisk;interaction.planeY=1.65;
    }else if(mode==='pour'){
      const pan=cylinder(1.55,1.55,.28,0xa9a0a7,0,1.15,0);ctx.scene.add(pan);interaction.pan=pan;interaction.amount=0;
      const bowl=createBowl();bowl.position.set(2.6,2.2,1.5);bowl.scale.setScalar(.72);ctx.scene.add(bowl);interaction.tool=bowl;interaction.planeY=2.1;
    }else if(mode==='oven'){
      const oven=new T.Group();oven.add(box(4,3.2,2.4,0xf3a9a8,0,1.8,-1.4),box(3.25,1.75,.15,0x704f58,0,1.65,-.15));ctx.scene.add(oven);interaction.oven=oven;
      const tray=cylinder(1.35,1.35,.22,0xa9a0a7,0,1.28,2.2);ctx.scene.add(tray);interaction.tool=tray;interaction.planeY=1.35;
    }else if(mode==='cool'){
      for(let i=-3;i<=3;i++)ctx.scene.add(box(4.3,.05,.06,0x9e969c,0,1.15,i*.28));const cake=cylinder(1.3,1.3,.48,0xd99555,0,1.42,0);ctx.scene.add(cake);interaction.cake=cake;
      const fan=new T.Group();for(let i=0;i<4;i++){const blade=box(.2,.06,1.35,C.mint,0,0,.65);blade.rotation.y=i*Math.PI/2;fan.add(blade)}fan.position.set(2.5,2.45,1.4);ctx.scene.add(fan);interaction.tool=fan;interaction.planeY=2.2;
    }else if(mode==='spread'){
      const cake=cylinder(1.45,1.45,.62,0xd89b63,0,1.45,0);ctx.scene.add(cake);interaction.cake=cake;interaction.covered=new Set();
      const spatula=new T.Group();spatula.add(box(.45,.08,1.65,0xc8c2c2,0,0,-.55),cylinder(.15,.15,1.3,C.woodDark,0,0,1));spatula.rotation.x=Math.PI/2;spatula.position.set(2.6,2.3,1.5);ctx.scene.add(spatula);interaction.tool=spatula;interaction.planeY=2.05;
    }else if(mode==='topping'){
      const cake=createDessert('strawberryCake',1.35);cake.position.set(0,1.25,0);ctx.scene.add(cake);interaction.cake=cake;
      const berry=new T.Group();berry.add(sphere(.28,C.pinkDark,0,0,0,1,.8,1),mesh(new T.ConeGeometry(.22,.28,6),material(C.green)));berry.children[1].position.y=.28;berry.position.set(2.65,2.65,1.55);ctx.scene.add(berry);interaction.tool=berry;interaction.planeY=2.45;
    }else{
      const cake=createDessert(recipe||'strawberryCake',1.45);cake.position.set(0,1.25,0);ctx.scene.add(cake);interaction.cake=cake;
      const bag=new T.Group(),body=mesh(new T.ConeGeometry(.55,1.8,24),material(0xfff4e5));body.rotation.z=Math.PI;body.position.y=.9;bag.add(body,cylinder(.12,.07,.55,0xd8b49e,0,-.25,0));bag.position.set(2.7,3,1.7);ctx.scene.add(bag);interaction.tool=bag;interaction.planeY=2.45;
    }
    ctx.beforeRender=(dt,time)=>{if(!interaction.grabbed&&interaction.tool){interaction.tool.rotation.y=Math.sin(time*1.8)*.08}}
  }
  function installDirectTool(ctx,mode,handlers){
    const canvas=ctx.renderer.domElement,ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-ctx.interaction.planeY),hit=new T.Vector3();let previous=null;
    const point=e=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,ctx.camera)};
    const belongs=(object,root)=>{while(object){if(object===root)return true;object=object.parent}return false};
    const down=e=>{point(e);if(!ray.intersectObjects([ctx.interaction.tool],true).some(h=>belongs(h.object,ctx.interaction.tool)))return;ctx.interaction.grabbed=true;previous=null;canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('tool-grabbed');startToolSound(ctx,mode);handlers.onGrab?.(true);e.preventDefault()};
    const move=e=>{const action=ctx.interaction;if(!action.grabbed)return;point(e);if(!ray.ray.intersectPlane(plane,hit))return;const now=performance.now(),pressure=e.pressure>0?e.pressure:.5,x=T.MathUtils.clamp(hit.x,-3.2,3.2),z=T.MathUtils.clamp(hit.z,-2.1,2.1),sample={x,z,t:now,pressure};action.samples.push(sample);if(action.samples.length>700)action.samples.shift();
      const dx=previous?x-previous.x:0,dz=previous?z-previous.z:0,speed=Math.hypot(dx,dz)/Math.max(.001,(now-(previous?.t||now-16))/1000);action.tool.position.x=x;action.tool.position.z=z;
      if(mode==='egg')updateEgg(ctx,sample,dx,dz,speed);else if(mode==='measure')updateMeasure(ctx,sample,dx,dz);else if(mode==='rolling')updateRolling(ctx,sample,dx,dz);else if(mode==='whisk'||mode==='batter')updateWhisk(ctx,sample,dx,dz);else if(mode==='pour')updatePour(ctx,sample,dx,dz);else if(mode==='oven')updateOvenDirect(ctx,sample,dx,dz);else if(mode==='cool')updateCooling(ctx,sample,dx,dz);else if(mode==='spread')updateSpread(ctx,sample,dx,dz);else if(mode==='topping')updateTopping(ctx,sample,dx,dz);else updatePiping(ctx,sample,dx,dz);
      previous=sample;action.moveCount++;updateToolSound(ctx,speed);handlers.onUpdate?.(action.result);e.preventDefault()};
    const up=e=>{if(!ctx.interaction.grabbed)return;ctx.interaction.grabbed=false;canvas.classList.remove('tool-grabbed');stopToolSound(ctx);handlers.onGrab?.(false);handlers.onUpdate?.(ctx.interaction.result);e.preventDefault()};
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);ctx.cleanups.push(()=>{canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);stopToolSound(ctx)});
  }
  function updateEgg(ctx,sample,dx,dz,speed){
    const a=ctx.interaction,r=Math.hypot(sample.x,sample.z),distance=Math.abs(r-1.45);a.tool.position.y=1.95;
    if(!a.cracked&&distance<.28&&speed>1.2){a.cracked=true;const shellPieces=speed>5?2:0;a.tool.visible=false;const yolk=sphere(.3,0xffc54f,sample.x,2.05,sample.z,1,.7,1);ctx.scene.add(yolk);const start=performance.now();ctx.beforeRender=()=>{const p=Math.min(1,(performance.now()-start)/520);yolk.position.y=2.05-p*.72;yolk.scale.y=.7+p*.25};a.result=window.CookingPhysics.scoreEggCrack({distance,speed,shellPieces});a.result.ready=true}
    else if(!a.cracked)a.result={progress:Math.min(75,Math.round(a.moveCount/8)),score:0,ready:false};
  }
  function updateMeasure(ctx,sample,dx,dz){
    const a=ctx.interaction,over=Math.hypot(sample.x,sample.z)<1.35;a.tool.rotation.z=T.MathUtils.clamp(-dx*3,-.75,.75);if(over){a.amount+=Math.min(3.2,.35+Math.hypot(dx,dz)*14);if(a.moveCount%4===0){const flour=sphere(.055,C.white,sample.x,2,sample.z);ctx.scene.add(flour);const start=performance.now();ctx.beforeRender=()=>{flour.position.y-=.055;if(flour.position.y<1.32)flour.visible=false}}a.bowl.scale.y=1+Math.min(.1,a.amount/1000)}a.result=window.CookingPhysics.scoreMeasure(100,a.amount);
  }
  function updatePour(ctx,sample,dx,dz){
    const a=ctx.interaction,center=Math.hypot(sample.x,sample.z);a.tool.rotation.z=T.MathUtils.clamp((sample.x>0?-1:1)*(2.2-center)*.75,-1.1,1.1);if(center<1.55){a.amount=Math.min(105,a.amount+Math.hypot(dx,dz)*35+.35);const fill=a.pan.userData.fill||(a.pan.userData.fill=cylinder(1.25,1.25,.08,0xffdf9a,0,1.35,0));if(!fill.parent)ctx.scene.add(fill);fill.scale.setScalar(.3+a.amount/145)}a.result=window.CookingPhysics.scorePour({amount:a.amount,centerError:center,spill:Math.max(0,center-1.55)*12});
  }
  function updateOvenDirect(ctx,sample,dx,dz){
    const a=ctx.interaction,start=a.samples[0]?.t||sample.t,elapsed=(sample.t-start)/1000,insert= T.MathUtils.clamp((2.2-sample.z)/3.2,0,1),temperature=150+T.MathUtils.clamp((sample.x+2.5)/5,0,1)*60;a.tool.position.y=1.3;a.tool.material.color.lerp(new T.Color(0xd98b55),insert*.015);const scored=window.CookingPhysics.scoreOven({temperature,elapsed:elapsed*8,targetTime:30});a.result={...scored,progress:Math.round(Math.min(100,insert*55+Math.min(45,elapsed*12))),temperature:Math.round(temperature),ready:insert>.8&&elapsed>2.8};
  }
  function updateCooling(ctx,sample,dx,dz){
    const a=ctx.interaction,path=(a.path||0)+Math.hypot(dx,dz);a.path=path;a.tool.rotation.y+=Math.hypot(dx,dz)*2.4;const progress=Math.min(100,path/18*100),speed=Math.min(100,Math.hypot(dx,dz)*700);a.cake.material.color.lerp(new T.Color(0xe6ad72),.01);a.result={progress:Math.round(progress),airflow:Math.round(speed),score:Math.round(progress*.7+Math.min(100,speed)*.3),ready:progress>=80};
  }
  function updateSpread(ctx,sample,dx,dz){
    const a=ctx.interaction,r=Math.hypot(sample.x,sample.z);a.tool.position.y=2.1;a.tool.rotation.z=T.MathUtils.clamp(dx*2,-.4,.4);if(r<1.4){const gx=Math.round(sample.x/.28),gz=Math.round(sample.z/.28),key=`${gx}:${gz}`;if(!a.covered.has(key)){a.covered.add(key);const cream=sphere(.24,C.white,sample.x,1.86,sample.z,1.35,.25,1.35);ctx.scene.add(cream)}}const coverage=Math.min(100,a.covered.size/48*100),evenness=Math.max(45,100-Math.abs((a.samples.length/Math.max(1,a.covered.size))-3)*8);a.result=window.CookingPhysics.scoreSpread({coverage,evenness});
  }
  function updateTopping(ctx,sample,dx,dz){
    const a=ctx.interaction,r=Math.hypot(sample.x,sample.z),distance=a.lastDollop?Math.hypot(sample.x-a.lastDollop.x,sample.z-a.lastDollop.z):9;if(r<1.18&&distance>.42){const p={x:sample.x,z:sample.z};a.dollops.push(p);a.lastDollop=p;const berry=sphere(.22,C.pinkDark,p.x,2.35,p.z,1,.8,1);ctx.scene.add(berry)}a.tool.position.y=2.55;a.result=window.CookingPhysics.scoreTopping(a.dollops);
  }
  function updateRolling(ctx,sample,dx,dz){
    const action=ctx.interaction,result=window.CookingPhysics.scoreRolling(action.samples);action.result={...result,ready:result.progress>=78&&result.strokes>=5};
    action.tool.position.y=1.82-Math.min(.18,(sample.pressure||.5)*.24);if(Math.hypot(dx,dz)>.001){action.tool.rotation.y=Math.atan2(dx,dz);action.tool.rotation.x+=Math.hypot(dx,dz)*1.7}
    const spread=1+(result.progress/100)*.75;action.dough.scale.set(spread,Math.max(.55,result.thickness),spread*.9);action.dough.material.color.lerp(new T.Color(0xffe2ad),.025);
  }
  function updateWhisk(ctx,sample,dx,dz){
    const action=ctx.interaction,result=window.CookingPhysics.scoreWhisk(action.samples);action.result={...result,ready:result.progress>=78&&result.rotations>=3.3};
    action.tool.position.y=2.05;action.tool.rotation.z=-.28+T.MathUtils.clamp(dx*1.8,-.25,.25);action.tool.rotation.x=T.MathUtils.clamp(dz*1.6,-.3,.3);
    const volume=1+Math.min(1,result.progress/100)*.5;action.cream.scale.set(volume,1+result.progress/100*1.8,volume);action.cream.position.y=1.28+result.progress/100*.14;action.cream.material.color.lerp(new T.Color(C.white),.035);
    if(action.moveCount%18===0&&result.progress<105){const bubble=sphere(.07,C.white,sample.x+(Math.random()-.5)*.35,1.65,sample.z+(Math.random()-.5)*.35);ctx.scene.add(bubble);setTimeout(()=>{ctx.scene.remove(bubble);disposeObject(bubble)},650)}
  }
  function updatePiping(ctx,sample,dx,dz){
    const action=ctx.interaction;action.tool.position.y=2.65;action.tool.rotation.z=T.MathUtils.clamp(dx*1.7,-.35,.35);action.tool.rotation.x=T.MathUtils.clamp(dz*1.7,-.35,.35);
    const distance=action.lastDollop?Math.hypot(sample.x-action.lastDollop.x,sample.z-action.lastDollop.z):1;
    if(distance>.19){const radius=Math.hypot(sample.x,sample.z),size=T.MathUtils.clamp(.12+(sample.pressure||.5)*.12,.13,.24),dollop={x:sample.x,z:sample.z,size};action.dollops.push(dollop);action.lastDollop=dollop;const cream=sphere(size,C.white,sample.x,2.17,sample.z,1,1.35,1);ctx.scene.add(cream);const tip=sphere(size*.38,C.pink,sample.x,2.17+size*1.2,sample.z);ctx.scene.add(tip);if(radius>1.25){cream.material.color.setHex(0xffc1cd);tip.material.color.setHex(0xe96890)}}
    const result=window.CookingPhysics.scorePiping(action.dollops);action.result={...result,ready:result.progress>=58&&result.dollops>=8};action.tool.scale.y=Math.max(.62,1-action.dollops.length*.012);
  }
  function startToolSound(ctx,mode){
    try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx.audioCtx??=new Audio();ctx.audioCtx.resume();const osc=ctx.audioCtx.createOscillator(),gain=ctx.audioCtx.createGain();osc.type=mode==='rolling'?'triangle':'sine';osc.frequency.value=mode==='piping'?260:110;gain.gain.value=.018;osc.connect(gain).connect(ctx.audioCtx.destination);osc.start();ctx.toolSound={osc,gain}}catch(_){ }
  }
  function updateToolSound(ctx,speed){if(!ctx.toolSound)return;const now=ctx.audioCtx.currentTime;ctx.toolSound.osc.frequency.setTargetAtTime(90+Math.min(420,speed*28),now,.03);ctx.toolSound.gain.gain.setTargetAtTime(.012+Math.min(.035,speed*.002),now,.03)}
  function stopToolSound(ctx){if(!ctx?.toolSound)return;try{ctx.toolSound.gain.gain.setTargetAtTime(0,ctx.audioCtx.currentTime,.02);ctx.toolSound.osc.stop(ctx.audioCtx.currentTime+.08)}catch(_){ }ctx.toolSound=null}
  function getDirectCookResult(){return contexts.kitchen?.interaction?.result||null}

  function initFoodPreview(container,id='strawberryCake',celebrate=false){
    destroyMain();const ctx=createContext(container,{label:`${id} 3D 완성 음식 미리보기`,radius:celebrate?7.4:8.5,target:[0,1.1,0],theta:.35,phi:1.12,min:6,max:10,lighting:'kitchen',lockOrbit:false});if(!ctx)return;contexts.main=ctx;
    ctx.scene.add(cylinder(2.25,2.25,.18,0xfff7ed,0,.15,0));const food=createDessert(id,celebrate?1.7:1.5);food.position.y=.35;ctx.scene.add(food);
    ctx.beforeRender=(dt,time)=>{food.rotation.y+=dt*(celebrate?.38:.22);food.position.y=.35+Math.sin(time*1.5)*.035};
  }
  function initTitleKitchen(container){
    destroyMain();const ctx=createContext(container,{label:'My Little Cooking 3D 타이틀 주방',radius:15,target:[0,2.2,0],theta:.28,phi:1.05,min:13,max:17,lighting:'kitchen',lockOrbit:true,background:0xffefe8});if(!ctx)return;contexts.main=ctx;
    ctx.scene.add(box(18,.5,13,0xf0c79f,0,-.25,0),box(18,8,.35,0xffdce8,0,3.75,-6.4));
    for(let x=-8;x<=8;x+=2)ctx.scene.add(box(.035,.02,12.5,0xd8a980,x,.02,0));
    const counter=box(8,2.1,3.5,C.cream,1,1.05,0);ctx.scene.add(counter);const top=box(8.4,.25,3.8,C.woodDark,1,2.2,0);ctx.scene.add(top);
    const oven=createOven();oven.position.set(-6.5,0,-4.8);ctx.scene.add(oven);const bowl=createBowl();bowl.position.set(1,2.35,0);bowl.scale.setScalar(.75);ctx.scene.add(bowl);const whisk=createWhisk();whisk.position.set(1.2,3.35,.1);whisk.rotation.z=-.28;ctx.scene.add(whisk);
    ['strawberryCake','macaron','cookie'].forEach((id,i)=>{const d=createDessert(id,.58);d.position.set(2.4+i*1.25,2.35,.2);ctx.scene.add(d)});
    const chef=createCharacter({id:'title-chef',name:'',icon:'👩🏻‍🍳'},0);const label=chef.children.at(-1);if(label?.isSprite){chef.remove(label);disposeObject(label)}chef.position.set(2.6,0,-2.4);chef.scale.setScalar(1.32);ctx.scene.add(chef);
    const hat=new T.Group();hat.add(sphere(.43,C.white,-.38,.1,0),sphere(.48,C.white,0,.22,0),sphere(.43,C.white,.4,.1,0),cylinder(.72,.72,.36,C.white,0,-.18,0));hat.position.set(0,3.15,0);chef.add(hat);
    ctx.beforeRender=(dt,time)=>{chef.rotation.z=Math.sin(time*2)*.018;chef.userData.leftLeg.rotation.x=Math.sin(time*2.2)*.08;chef.userData.rightLeg.rotation.x=-chef.userData.leftLeg.rotation.x;whisk.rotation.y+=dt*1.4;bowl.scale.y=.75+Math.sin(time*2)*.012};
  }

  function disposeObject(root){root.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>{m.map?.dispose?.();m.dispose?.()});else{o.material?.map?.dispose?.();o.material?.dispose?.()}})}
  function destroyContext(name){const ctx=contexts[name];if(!ctx)return;ctx.running=false;cancelAnimationFrame(ctx.frame);ctx.cleanups.forEach(fn=>fn());disposeObject(ctx.scene);ctx.renderer.dispose();ctx.renderer.domElement.remove();contexts[name]=null;if(name==='main')editorSelection=null}
  function destroyMain(){destroyContext('main')}
  function destroyKitchen(){destroyContext('kitchen')}

  window.Dessert3D={initCafe,initInterior,initKitchen,initDirectCook,initFoodPreview,initTitleKitchen,getDirectCookResult,syncCustomers,resetCamera,zoom,rotateSelected,removeSelected,addFurniture,pulseKitchen,destroy:destroyMain,destroyKitchen,createDessert};
})();
