(function() {
var pars=[0,'2010','2','16','Сайту <b>%N%</b> дней(я)']; var year=parseInt(pars[1]); var month=parseInt(pars[2])-1; var day=parseInt(pars[3]); if ((!isNaN(year)) && (!isNaN(month)) && (!isNaN(day))) { d0 = new Date(year, month, day); d1 = new Date(); dt = (d1.getTime() - d0.getTime()) / (1000*60*60*24); var strttext=pars[4]; if (strttext.indexOf('%N%')!=-1) { document.write(strttext.replace('%N%',Math.round(dt))); } else { document.write(''+strttext+' '+Math.round(dt)); }}
})();
