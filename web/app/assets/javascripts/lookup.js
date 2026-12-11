(function(){
 var $=function(i){return document.getElementById(i)};
 var wrap=$('mapwrap'),map=$('worldmap'),form=$('lookupform'),lat=$('lat'),lng=$('lng'),err=$('err'),iso=$('iso'),zn=$('zname'),kind=$('kind'),kt=$('kindtext'),live=$('livepin'),cross=$('crosshair');
 var KIND={sovereign:['g-sov','Country or its sea zone'],joint_regime:['g-joint','Joint regime'],conflict_zone:['g-conf','Conflict zone'],none:['g-none','No zone: open ocean']};
 var W=1000,H=500,vb={x:0,y:0,w:W,h:H},current=null,pins=[].slice.call(document.querySelectorAll('.pin[data-lat]'));

 /* ---- map view: zoom and pan by rewriting the viewBox ---- */
 function toPx(la,ln){return [(ln+180)/360*W,(90-la)/180*H]}
 function pct(la,ln){var p=toPx(la,ln);return [(p[0]-vb.x)/vb.w*100,(p[1]-vb.y)/vb.h*100]}
 function place(el,la,ln){var q=pct(la,ln);el.style.left=q[0]+'%';el.style.top=q[1]+'%';el.style.display=(q[0]<-2||q[0]>102||q[1]<-2||q[1]>102)?'none':''}
 function apply(){
  vb.w=Math.max(40,Math.min(W,vb.w));vb.h=vb.w/2;vb.x=Math.max(0,Math.min(W-vb.w,vb.x));vb.y=Math.max(0,Math.min(H-vb.h,vb.y));
  map.setAttribute('viewBox',vb.x+' '+vb.y+' '+vb.w+' '+vb.h);wrap.classList.toggle('zoomed',vb.w<W-1);
  pins.forEach(function(p){place(p,+p.dataset.lat,+p.dataset.lng)});
  if(current&&!live.hidden)place(live,current.lat,current.lng);
 }
 function zoomAt(f,fx,fy){var nx=vb.x+vb.w*fx,ny=vb.y+vb.h*fy;vb.w=vb.w*f;vb.h=vb.w/2;vb.x=nx-vb.w*fx;vb.y=ny-vb.h*fy;apply()}
 function point(e){var r=map.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
  return {fx:fx,fy:fy,lng:(vb.x+fx*vb.w)/W*360-180,lat:90-(vb.y+fy*vb.h)/H*180}}
 $('zin').addEventListener('click',function(){zoomAt(.5,.5,.5)});
 $('zout').addEventListener('click',function(){zoomAt(2,.5,.5)});
 $('zreset').addEventListener('click',function(){vb={x:0,y:0,w:W,h:H};apply()});
 map.addEventListener('wheel',function(e){e.preventDefault();var p=point(e);zoomAt(e.deltaY<0?.8:1.25,p.fx,p.fy)},{passive:false});

 var ptrs={},drag=null,pinch=null;
 map.addEventListener('pointerdown',function(e){
  ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(ptrs);
  if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),w:vb.w};drag=null;return}
  drag={x:e.clientX,y:e.clientY,vx:vb.x,vy:vb.y,moved:false,id:e.pointerId};
 });
 map.addEventListener('pointermove',function(e){
  if(!ptrs[e.pointerId])return;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  if(pinch){var ids=Object.keys(ptrs);if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y),r=map.getBoundingClientRect();
    var cx=((a.x+b.x)/2-r.left)/r.width,cy=((a.y+b.y)/2-r.top)/r.height;var nw=pinch.w*pinch.d/d;zoomAt(nw/vb.w,cx,cy)}return}
  if(!drag||drag.id!==e.pointerId)return;
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)>6&&vb.w<W-1){drag.moved=true;wrap.classList.add('dragging');try{map.setPointerCapture(e.pointerId)}catch(x){}}
  if(drag.moved){var r=map.getBoundingClientRect();vb.x=drag.vx-dx/r.width*vb.w;vb.y=drag.vy-dy/r.height*vb.h;apply()}
 });
 function up(e){
  var wasPinch=!!pinch;delete ptrs[e.pointerId];if(Object.keys(ptrs).length<2)pinch=null;
  if(drag&&drag.id===e.pointerId){var d=drag;drag=null;wrap.classList.remove('dragging');
   if(!d.moved&&!wasPinch&&e.type==='pointerup'){var p=point(e);mark(-1);look(p.lat.toFixed(4),p.lng.toFixed(4))}}
 }
 map.addEventListener('pointerup',up);map.addEventListener('pointercancel',up);
 map.tabIndex=0;map.setAttribute('role','application');
 map.setAttribute('aria-label','World map. Arrow keys pan, plus and minus zoom, Enter looks up the point under the crosshair.');
 map.addEventListener('focus',function(){cross.hidden=false});map.addEventListener('blur',function(){cross.hidden=true});
 map.addEventListener('keydown',function(e){
  var s=vb.w*.1,k=e.key,h=true;
  if(k==='ArrowLeft')vb.x-=s;else if(k==='ArrowRight')vb.x+=s;else if(k==='ArrowUp')vb.y-=s;else if(k==='ArrowDown')vb.y+=s;
  else if(k==='+'||k==='=')zoomAt(.5,.5,.5);else if(k==='-'||k==='_')zoomAt(2,.5,.5);
  else if(k==='Enter'||k===' '){var cx=vb.x+vb.w/2,cy=vb.y+vb.h/2;mark(-1);look((90-cy/H*180).toFixed(4),(cx/W*360-180).toFixed(4))}
  else h=false;
  if(h){e.preventDefault();apply()}
 });

 /* ---- lookup, readout, share, recent ---- */
 function show(r,quiet){
  current=r;err.textContent='';iso.textContent=r.iso_a3||'none';iso.className='iso'+(r.iso_a3?'':' none');
  zn.textContent=r.name||'Beyond every zone';var k=KIND[r.zone]||KIND.none;
  kind.firstElementChild.className='glyph '+k[0];kt.textContent=k[1]+' · '+r.lat.toFixed(3)+', '+r.lng.toFixed(3);
  lat.value=r.lat.toFixed(4);lng.value=r.lng.toFixed(4);live.hidden=false;place(live,r.lat,r.lng);
  if(!quiet){try{history.replaceState(null,'','?lat='+r.lat.toFixed(4)+'&lng='+r.lng.toFixed(4))}catch(x){}remember(r)}
 }
 function look(la,ln,quiet){
  return fetch('/api/lookup?lat='+encodeURIComponent(la)+'&lng='+encodeURIComponent(ln)).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'lookup failed');return j})}).then(function(r){show(r,quiet)}).catch(function(e){err.textContent=e.message})
 }
 function mark(i){document.querySelectorAll('.samples .chip').forEach(function(c){c.classList.toggle('on',c.dataset.i===String(i))});pins.forEach(function(p){p.classList.toggle('on',p.dataset.i===String(i))})}
 form.addEventListener('submit',function(e){e.preventDefault();mark(-1);look(lat.value.trim(),lng.value.trim())});
 document.querySelectorAll('.samples .chip').forEach(function(c){c.addEventListener('click',function(){mark(c.dataset.i);look(c.dataset.lat,c.dataset.lng)})});
 $('locate').addEventListener('click',function(){
  if(!navigator.geolocation){err.textContent='This browser cannot share a location. Type coordinates instead.';return}
  navigator.geolocation.getCurrentPosition(function(p){mark(-1);look(p.coords.latitude,p.coords.longitude)},function(){err.textContent='Location was not shared. Allow it for this site, or type coordinates.'},{timeout:8000});
 });
 function say(t){var c=$('copied');c.textContent=t;setTimeout(function(){if(c.textContent===t)c.textContent=''},2500)}
 function copy(text,msg){(navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(function(){say(msg)},function(){say('Copy was blocked by the browser.')})}
 $('copyjson').addEventListener('click',function(){if(current)copy(JSON.stringify(current),'JSON copied.')});
 $('copylink').addEventListener('click',function(){if(current)copy(location.origin+'/?lat='+current.lat.toFixed(4)+'&lng='+current.lng.toFixed(4),'Link copied.')});
 var KEY='reversegeo.recent',rw=$('recentwrap'),rl=$('recent');
 function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(x){return[]}}
 function remember(r){var l=load().filter(function(o){return o.lat!==r.lat||o.lng!==r.lng});l.unshift({lat:r.lat,lng:r.lng,iso:r.iso_a3});l=l.slice(0,6);try{localStorage.setItem(KEY,JSON.stringify(l))}catch(x){}draw(l)}
 function draw(l){rl.replaceChildren();rw.hidden=!l.length;l.forEach(function(o){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='chip';
  var t=document.createElement('b');t.textContent=o.lat.toFixed(1)+', '+o.lng.toFixed(1);var s=document.createElement('span');s.textContent=o.iso||'none';b.appendChild(t);b.appendChild(s);
  b.addEventListener('click',function(){mark(-1);look(o.lat,o.lng)});li.appendChild(b);rl.appendChild(li)})}
 draw(load());apply();
 var q=new URLSearchParams(location.search);if(q.get('lat')&&q.get('lng'))look(q.get('lat'),q.get('lng'),true);
})();
