e=document.getElementsByTagName("div"); 
for(k=15; k<e.length;k++) { 
if(e[k].className=='post-content') { 
s=e[k].innerHTML; 
while (s.indexOf('[off]') != -1){ 
s=s.replace('[off]','<div style="font-size:10pt;font-style:italic;color:gray;padding:15 0 5 10px;">Оффтоп: '); s=s.replace('[/off]','</div>'); 
e[k].innerHTML=s; 
} 
} }