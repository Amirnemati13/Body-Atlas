
// Original educational props in metres. Not fabrication or clinical specifications.
export function buildAtlasEquipment(id, sheet, bodyBox, entry, C, bodyModel){
 const {Group,Mesh,Geometry,Attribute,Box,Material,Vector,Box3}=C;
 const g=new Group();g.name='atlas-context-equipment';
 const matte=new Material({color:0x426168,roughness:.72,metalness:.15});
 const frame=new Material({color:0x738a8d,roughness:.42,metalness:.5});
 const cushion=new Material({color:0x263e43,roughness:.94});
 const rubber=new Material({color:0x1d292d,roughness:.96});
 const accent=new Material({color:0x87b9b6,roughness:.5,metalness:.25});
 const screen=new Material({color:0x213c49,roughness:.4,emissive:0x163c43,emissiveIntensity:.3});
 const warning=new Material({color:0xb78948,roughness:.7});
 const v=(a)=>new Vector(...a);
 function mesh(geo,mat,name,p=[0,0,0]){const m=new Mesh(geo,mat);m.name=name;m.position.set(...p);g.add(m);return m}
 function box(name,x,y,z,w,h,d,m=matte){return mesh(new Box(w,h,d),m,name,[x,y,z])}
 function geom(vertices,indices){const a=new Geometry();a.setAttribute('position',new Attribute(new Float32Array(vertices),3));a.setIndex(indices);a.computeVertexNormals();return a}
 function tube(name,A,B,r,m=frame,segments=16){const a=v(A),b=v(B),length=a.distanceTo(b);if(length<.0001)return;const p=[],idx=[];for(let j=0;j<2;j++)for(let i=0;i<segments;i++){let t=2*Math.PI*i/segments;p.push(r*Math.cos(t),(j-.5)*length,r*Math.sin(t))}for(let i=0;i<segments;i++){let k=(i+1)%segments;idx.push(i,i+segments,k,k,i+segments,k+segments)}p.push(0,-length/2,0,0,length/2,0);for(let i=0;i<segments;i++){let k=(i+1)%segments;idx.push(segments*2,i,k,segments*2+1,k+segments,i+segments)}const o=mesh(geom(p,idx),m,name);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new Vector(0,1,0),b.sub(a).normalize());return o}
 function ring(name,x,y,z,R,r,m=frame,N=48,M=10){let p=[],idx=[];for(let i=0;i<N;i++){const a=i*2*Math.PI/N;for(let j=0;j<M;j++){const b=j*2*Math.PI/M;p.push(x+r*Math.sin(b),y+(R+r*Math.cos(b))*Math.cos(a),z+(R+r*Math.cos(b))*Math.sin(a))}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){let a=i*M+j,b=((i+1)%N)*M+j,c=((i+1)%N)*M+(j+1)%M,d=i*M+(j+1)%M;idx.push(a,b,d,b,c,d)}return mesh(geom(p,idx),m,name)}
 function wheel(name,x,y,z,r,thick=.025,spokes=false){if(spokes){ring(name+' tire',x,y,z,r-thick/2,thick/2,rubber);ring(name+' rim',x,y,z,r-thick-.006,.008,frame);for(let i=0;i<20;i++){const a=i*Math.PI/10;tube(name+' spoke',[x,y,z],[x,y+(r-thick-.012)*Math.cos(a),z+(r-thick-.012)*Math.sin(a)],.0024,frame,8)}}else tube(name,[x-thick/2,y,z],[x+thick/2,y,z],r,rubber,28);tube(name+' hub',[x-.027,y,z],[x+.027,y,z],spokes?.028:.022,accent)}
 const floor=bodyBox.min.y, points=entry.points||{};
 const surface=[];
 bodyModel?.traverse(o=>{if(o.isMesh){const a=o.geometry.getAttribute('position');for(let i=0;i<a.count;i++){const p=new Vector().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);surface.push(p)}}});
 // Fit contact surfaces to the actual posed mesh, never to the camera or a generic image.
 function minSurface(test,fallback){let y=Infinity;for(const p of surface)if(test(p))y=Math.min(y,p.y);return Number.isFinite(y)?y:fallback}

 // Body mesh and measurements remain unchanged. The seated contact plane is derived from the actual pose, rather than a fixed image scale.
 const shift=points.floor?bodyBox.min.y-points.floor[1]:points.headTop?bodyBox.max.y-points.headTop[1]:0;
 const seat=points['hip.R']?points['hip.R'][1]+shift-.101:floor+.45;
 const wrist=points['wrist.R']?points['wrist.R'][1]+shift:floor+1.12;
 function chair(y=seat,z=.11,dir=1,arms=false){let at=(a)=>z+dir*a; if(['04','05','15','16','21','22','23'].includes(id)){const contact=minSurface(p=>Math.abs(p.x)<.22&&p.z>=z-.20&&p.z<=z+.13&&p.y>floor+.24,y);y=Math.min(y,contact-.003);}
  box('Seat cushion',0,y-.025,z,.47,.05,.43,cushion);
  box('Seat pan',0,y-.059,z,.46,.022,.42,frame);
  for(let x of [-.205,.205]){tube('Front leg',[x,y-.068,at(.18)],[x*1.08,floor+.012,at(.20)],.019);tube('Back leg and upright',[x,y+.37,at(-.205)],[x*1.08,floor+.012,at(-.22)],.019);tube('Side rail',[x,y-.065,at(-.20)],[x,y-.065,at(.18)],.012)}
  box('Back support',0,y+.275,at(-.22),.46,.22,.038,cushion);
  if(arms)for(let x of [-.243,.243]){tube('Arm support',[x,y,at(-.13)],[x,y+.18,at(-.13)],.014);box('Arm pad',x,y+.18,at(-.015),.052,.035,.28,cushion)}
 }
 function desk(y,z=.62,w=.98,d=.60,transparent=false){const front=z-d/2;const handFloor=minSurface(p=>p.z>=front-.006&&p.z<=z+d/2+.006&&Math.abs(p.x)<w/2&&p.y>(['14','14-reach'].includes(id)?floor+.88:seat+.245),y+.008);y=Math.min(y,handFloor-.008);const topMat=transparent?new Material({color:0x426168,transparent:true,opacity:.56,depthWrite:false,roughness:.8}):matte;box('Work top',0,y-.019,z,w,.038,d,topMat);for(let x of [-w/2+.065,w/2-.065])for(let q of [-d/2+.06,d/2-.06])box('Desk leg',x,(floor+y-.04)/2,z+q,.048,y-.04-floor,.048,frame)}
 function monitor(x,y,z){box('Display case',x,y+.20,z,.54,.32,.045,frame);box('Display surface',x,y+.20,z-.025,.51,.288,.007,screen);box('Display support',x,y+.065,z+.027,.045,.13,.04,frame);box('Display base',x,y+.009,z,.24,.018,.15,matte)}
 function wheelchair(){
  const y=Math.min(seat,minSurface(p=>Math.abs(p.x)<.20&&p.z>-.08&&p.z<.24&&p.y>floor+.30,seat)-.003), ground=floor-.103, axleY=ground+.305, axZ=.012;
  box('Seat cushion',0,y-.024,.105,.46,.048,.42,cushion);box('Seat sling',0,y-.058,.105,.46,.024,.42,frame);
  box('Back upholstery',0,y+.185,-.114,.43,.36,.038,cushion);
  for(const s of [-1,1]){const x=s*.242,wx=s*.29;
   tube('Seat rail',[x,y-.057,-.115],[x,y-.057,.31],.016);
   tube('Back cane',[x,y-.055,-.13],[x,y+.39,-.13],.015);
   tube('Push handle',[x,y+.39,-.13],[x,y+.39,-.24],.018,rubber);
   tube('Frame upright',[x,y-.057,-.10],[x,axleY,-.055],.017);
   tube('Lower frame',[x,axleY,-.055],[x,ground+.125,.35],.017);
   tube('Caster mount',[x,y-.057,.29],[x,ground+.125,.35],.016);
   tube('Leg rest hanger',[s*.242,y-.07,.29],[s*.242,floor-.026,.455],.014);
   box('Footplate',s*.14,floor-.011,.52,.205,.022,.225,cushion);
   tube('Footplate support',[s*.242,floor-.026,.455],[s*.14,floor-.026,.52],.011);
   tube('Arm support',[x,y-.03,-.08],[x,y+.185,-.08],.013);
   box('Arm pad',x,y+.18,.065,.055,.036,.30,cushion);
   wheel('Rear wheel',wx,axleY,axZ,.305,.026,true);
   ring('Handrim',s*.327,axleY,axZ,.266,.009,accent);
   for(let a of [0,Math.PI/2,Math.PI,1.5*Math.PI])tube('Handrim mount',[wx,axleY+.266*Math.cos(a),axZ+.266*Math.sin(a)],[s*.327,axleY+.266*Math.cos(a),axZ+.266*Math.sin(a)],.006,frame);
   let cy=ground+.063;wheel('Front caster',s*.225,cy,.365,.063,.029);
   for(let xx of [s*.225-.025,s*.225+.025])tube('Caster fork',[xx,cy,.365],[s*.225,cy+.102,.365],.009,frame);
  }
  tube('Cross brace',[-.24,y-.07,.16],[.24,axleY,.16],.013);tube('Cross brace',[.24,y-.07,.16],[-.24,axleY,.16],.013);
 }
 function pushcart(){const h=Math.min(floor+1.17,wrist-.015),center=1.00;for(let q of [floor+.20,floor+.84])box('Tray',0,q,center,.52,.035,.69,matte);for(let x of [-.225,.225])for(let z of [center-.30,center+.30]){tube('Upright',[x,floor+.14,z],[x,floor+.84,z],.019);wheel('Cart caster',x,floor+.065,z,.065,.035)}for(let x of [-.225,.225])tube('Push-handle upright',[x,floor+.82,.66],[x,h,.65],.017);tube('Power grip',[-.255,h,.65],[.255,h,.65],.02,accent)}
 function doorway(){const width=.915,height=2.04,z=.22;for(let x of [-width/2-.035,width/2+.035])box('Door jamb',x,floor+height/2,z,.07,height,.125,frame);box('Door head',0,floor+height+.035,z,width+.14,.07,.125,frame);box('Threshold reference',0,floor-.008,z,width,.016,.125,matte)}
 function queue(){const y=floor+.423,z=.61; // seated operator faces negative z
 const local=g.children.length;chair(y,.11,-1);for(let o of g.children.slice(local))o.position.z+=z;
 box('Service counter top',0,floor+.84,.235,1.12,.052,.36,matte);for(let x of [-.50,.50])box('Counter side',x,floor+.40,.235,.07,.80,.36,frame);
 for(let x of [-.46,.46])for(let z of [-.49,-1.05,-1.61]){tube('Queue stanchion',[x,floor+.02,z],[x,floor+.94,z],.018,frame);tube('Base',[x,floor+.012,z],[x,floor+.025,z],.11,rubber)}
 for(let x of [-.46,.46])tube('Queue belt',[x,floor+.88,-.49],[x,floor+.88,-1.61],.012,accent)
 }

 // Distinct educational props for the new topical sheets, using the true posed
 // body box to avoid intersections. These props are schematic, not a new source
 // of anthropometric dimensions.
 const pg=entry.paneroGuide??0;
 const beside=(bodyBox.max.x+.18);
 function isolatedBlock(name,w,h,d,z=.1,x0=beside){box(name,x0+w/2,floor+h/2,z,w,h,d,matte)}
 function bed(h=.45,drawer=false){
   const w=.95,d=1.95,x=beside+w/2,z=.45;
   box('Bed frame',x,floor+h-.085,z,w,.07,d,frame);
   box('Mattress',x,floor+h-.025,z,w-.035,.07,d-.035,cushion);
   box('Headboard',x,floor+h+.20,z+d/2-.02,w,.48,.038,matte);
   for(let xx of [x-w/2+.07,x+w/2-.07])for(let zz of [z-d/2+.09,z+d/2-.09])box('Bed leg',xx,(floor+floor+h-.12)/2,zz,.05,h-.12,.05,frame);
   if(drawer)box('Partly open under-bed drawer',beside-.035,floor+.13,z,.20,.18,.6,accent);
 }
 if(sheet==='11B'){bed(pg===2?.61:.406,pg===0);}
 else if(sheet==='12A'||sheet==='12B'){
   if(['05','15','16'].includes(id)){
    chair();desk(Math.min(wrist-.028,floor+.75),.65,.96,.58);
   }else {if(id==='04')chair();isolatedBlock('Dining table study',.8,.74,.8,.5);}
 }
 else if(sheet==='13A'||sheet==='13B'){
   if(sheet==='13B'&&pg===0){
    const aisle=1.219,w=.60;
    for(const sg of [-1,1]){
      let x=sg*(aisle/2+w/2);
      box('Base cabinet',x,floor+.435,.15,w,.87,1.25,matte);box('Worktop',x,floor+.894,.15,w+.025,.04,1.28,frame);
    }
   }else{
    const h=sheet==='13A'&&pg===1?.813:.914;
    if(id==='15'){chair();desk(Math.min(wrist-.015,floor+h),.76,1,.61);}
    else {
      isolatedBlock(pg===2&&sheet==='13B'?'Basin cabinet':'Counter cabinet',.60,h-.035,.76,.42);
      box('Countertop',beside+.30,floor+h-.017,.42,.63,.034,.80,frame);
      if(sheet==='13B'&&pg===1)box('Open appliance front',beside+.28,floor+.11,-.04,.52,.04,.30,accent);
      if(sheet==='13B'&&pg===2)box('Basin reference',beside+.30,floor+h+.025,.42,.47,.05,.32,cushion);
    }
   }
 }
 else if(sheet==='14A'||sheet==='14B'){
  if(id==='08')pushcart();
  else if(id==='17')queue();
  else if(sheet==='14B'&&pg===2)bed(.61,false);
  else if(sheet==='14B'&&pg===4){isolatedBlock('Equipment reference',.50,.73,.55,.48)}
  else{
   if(['04','05','15'].includes(id))chair();
   isolatedBlock('Service counter',.62,.90,.96,.38);
   box('Counter top',beside+.31,floor+.91,.38,.66,.035,1.0,frame);
  }
 }
 else if(sheet==='15A'){
   chair();const y=Math.min(wrist-.035,floor+.74);desk(y,.73,.99,.65);monitor(0,y,1.01);
 }
 else if(sheet==='15B'){
   chair();box('Viewing screen',0,floor+1.3,2.05,1.35,.76,.045,screen);
   for(const xx of [-.70,.70])box('Screen support',xx,floor+.65,2.06,.045,1.30,.045,frame);
 }
 else
 switch(id){
 case '04':chair();break;
 case '05':chair();desk(Math.min(wrist-.028,floor+.75),.65,.96,.58);break;
 case '06':chair(floor+.45,-.145,1,true);break;
 case '07':wheelchair();break;
 case '08':pushcart();break;
 case '09':{
  box('Machine base',0,-.106,.18,.19,.09,.16,matte);box('Hinge block',0,-.06,.185,.16,.07,.08,frame);tube('Hinge pin',[-.095,-.025,.185],[.095,-.025,.185],.018,accent);let b=box('Moving cover',0,.038,.257,.16,.023,.20,frame);b.rotation.x=-.69;break;
 }
 case '10':{const cy=-.077,cz=.012;tube('Control handle',[-.066,cy,cz],[.066,cy,cz],.020,accent);tube('Single control stem',[0,cy-.02,cz],[0,-.146,cz],.009,frame);box('Control base',0,-.155,cz,.15,.018,.105,matte);break;}
 case '10-foot':{const y=floor-.018;box('Pedal mounting plate',0,y-.028,.02,.14,.02,.27,matte);box('Pedal',0,y+.006,.04,.10,.018,.22,accent);tube('Pedal hinge',[-.060,y-.013,-.058],[.060,y-.013,-.058],.010,frame);break;}
 case '11':monitor(0,-.24,.63);break;
 case '14':desk(Math.min(wrist-.05,floor+1.10),.63,1.00,.60);break;
 case '14-reach':desk(floor+1.03,.59,.95,.58);break;
 case '15':chair();desk(Math.min(wrist-.035,floor+.76),.65,1.05,.60);break;
 case '16':chair();desk(Math.min(wrist-.035,floor+.90),.68,1.12,.69,true);break;
 case '17':queue();break;
 case '18':case '18-reach':doorway();break;
 case '21':chair();break;
 case '22':case '23':chair();if(id==='23')tube('Power grip',[-.26,wrist-.055,.675],[-.14,wrist-.055,.675],.02,accent);break;
 case '28':{const top=minSurface(p=>p.x>-.34&&p.x<-.08&&p.z>.425&&p.z<.60&&p.y>floor+.8,wrist-.03)-.018;box('Hot surface',-.205,top-.06,.51,.24,.12,.17,warning);for(let z of [.47,.51,.55])box('Surface relief',-.205,top+.004,z,.18,.008,.009,frame);}break;
 case '29':box('Electrical enclosure',-.205,wrist-.04,.64,.23,.22,.12,matte);box('Insulated control panel',-.205,wrist-.04,.575,.19,.17,.014,cushion);tube('Isolated control knob',[-.205,wrist-.02,.554],[-.205,wrist-.02,.575],.019,warning);break;
 }
 // Use no extra props for body-only anthropometry and detailed head/hand/foot measurement, or the dedicated light laboratory.
 if(!g.children.length){for(let m of [matte,frame,cushion,rubber,accent,screen,warning])m.dispose();return null}
 g.updateMatrixWorld(true);
 // Optional geometry QA: detect body surface vertices entering equipment, excluding the 2 mm contact tolerance.
 if(new URLSearchParams(location.search).has('qa')){
 const hits=[];for(const o of g.children){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;const wb=new Box3().setFromObject(o,true);const inv=o.matrixWorld.clone().invert();let count=0;for(const p of surface){if(!wb.containsPoint(p))continue;const q=p.clone().applyMatrix4(inv);if(q.x>b.min.x+.002&&q.x<b.max.x-.002&&q.y>b.min.y+.002&&q.y<b.max.y-.002&&q.z>b.min.z+.002&&q.z<b.max.z-.002){if(o.geometry.type==='BoxGeometry'||o.geometry.index&&o.geometry.getAttribute('position').count<=58&&Math.hypot(q.x,q.z)<b.max.x-.002)count++}}if(count)hits.push([o.name,count])}window.atlasEquipmentQA={id,hits};
 }
 return g;
}
