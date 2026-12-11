(function(){
 var $=function(i){return document.getElementById(i)};
 var wrap=$('mapwrap'),map=$('worldmap'),form=$('lookupform'),lat=$('lat'),lng=$('lng'),err=$('err'),iso=$('iso'),zn=$('zname'),kind=$('kind'),kt=$('kindtext'),live=$('livepin');
 var KIND={sovereign:['g-sov','Country or its sea zone'],joint_regime:['g-joint','Joint regime'],conflict_zone:['g-conf','Conflict zone'],none:['g-none','No zone: open ocean']};
 function place(la,ln){live.hidden=false;live.style.left=((ln+180)/360*100)+'%';live.style.top=((90-la)/180*100)+'%'}
 function show(r){
  err.textContent='';iso.textContent=r.iso_a3||'none';iso.className='iso'+(r.iso_a3?'':' none');
  zn.textContent=r.name||'Beyond every zone';var k=KIND[r.zone]||KIND.none;
  kind.firstElementChild.className='glyph '+k[0];kt.textContent=k[1]+' · '+r.lat.toFixed(3)+', '+r.lng.toFixed(3);
  lat.value=r.lat.toFixed(4);lng.value=r.lng.toFixed(4);place(r.lat,r.lng);
 }
 function look(la,ln){
  return fetch('/api/lookup?lat='+encodeURIComponent(la)+'&lng='+encodeURIComponent(ln)).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'lookup failed');return j})}).then(show).catch(function(e){err.textContent=e.message})
 }
 function mark(i){document.querySelectorAll('.chip').forEach(function(c){c.classList.toggle('on',c.dataset.i===String(i))});document.querySelectorAll('.pin[data-i]').forEach(function(p){p.classList.toggle('on',p.dataset.i===String(i))})}
 form.addEventListener('submit',function(e){e.preventDefault();mark(-1);look(lat.value.trim(),lng.value.trim())});
 map.addEventListener('click',function(e){var r=map.getBoundingClientRect();var ln=(e.clientX-r.left)/r.width*360-180,la=90-(e.clientY-r.top)/r.height*180;mark(-1);look(la.toFixed(4),ln.toFixed(4))});
 document.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){mark(c.dataset.i);look(c.dataset.lat,c.dataset.lng)})});
 $('locate').addEventListener('click',function(){
  if(!navigator.geolocation){err.textContent='This browser cannot share a location.';return}
  navigator.geolocation.getCurrentPosition(function(p){mark(-1);look(p.coords.latitude,p.coords.longitude)},function(){err.textContent='Location was not shared.'},{timeout:8000});
 });
})();
