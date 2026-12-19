e=document.getElementsByTagName("TD"); 
for(k=15; k<e.length;k++) { 
if(e[k].className=='posttdMessage') { 
s=e[k].innerHTML; 
while (s.indexOf('[off]') != -1){ 
s=s.replace('[off]','<div style="font-size:7pt;font-family:verdana;font-style:italic;color:gray;padding:15 0 5 10px;"><b>Оффтоп:</b> '); s=s.replace('[/off]','</div>'); 
e[k].innerHTML=s; 
} 
} } 