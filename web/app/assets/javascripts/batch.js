(function(){
 var $=function(i){return document.getElementById(i)};
 var form=$('batchform'),pts=$('pts'),sum=$('bsum'),tbl=$('res'),body=tbl.querySelector('tbody'),dl=$('dl'),last=[];
 var G={sovereign:'g-sov',joint_regime:'g-joint',conflict_zone:'g-conf',none:'g-none'},L={sovereign:'Sovereign',joint_regime:'Joint regime',conflict_zone:'Conflict zone',none:'None'};
 $('fill').addEventListener('click',function(){pts.value='48.2206849, 16.3800599\n35.68, 139.69\n-33.92, 18.42\n-23.55, -46.63\n0, -30\n-45, -140\n91, 10'});
 function parse(t){return t.split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean).map(function(l){var p=l.split(/[\s,;]+/);return {lat:p[0],lng:p[1]}})}
 form.addEventListener('submit',function(e){
  e.preventDefault();var list=parse(pts.value);
  if(!list.length){sum.textContent='Paste at least one line.';return}
  if(list.length>500){sum.textContent='That is '+list.length+' lines. The limit is 500.';return}
  sum.textContent='Looking up '+list.length+'…';
  fetch('/api/lookups',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({points:list})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'failed');return j})}).then(function(j){
   last=j.results;body.replaceChildren();var bad=0;
   j.results.forEach(function(r){var tr=document.createElement('tr');
    function td(t,c){var d=document.createElement('td');d.textContent=t;if(c)d.className=c;tr.appendChild(d);return d}
    td(r.lat);td(r.lng);
    if(r.error){bad++;td('error','iso3');var d=td(r.error);d.colSpan=2}
    else{td(r.iso_a3||'none','iso3');td(r.name||'Beyond every zone');var k=td('');var g=document.createElement('span');g.className='glyph '+G[r.zone];k.appendChild(g);k.appendChild(document.createTextNode(L[r.zone]))}
    body.appendChild(tr)});
   tbl.hidden=false;dl.hidden=false;sum.textContent=j.count+' looked up'+(bad?', '+bad+' with an error':'')+'.';
  }).catch(function(e){sum.textContent=e.message});
 });
 dl.addEventListener('click',function(){
  var q=function(s){s=String(s==null?'':s);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  var out=['lat,lng,iso_a3,name,zone,error'].concat(last.map(function(r){return [r.lat,r.lng,r.iso_a3,r.name,r.zone,r.error].map(q).join(',')}));
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.join('\n')+'\n'],{type:'text/csv'}));a.download='reversegeo.csv';document.body.appendChild(a);a.click();a.remove();
 });
})();
