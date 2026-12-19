(function() {
var pars=[0,'2010','2','16','Сайту <b>%N%</b> дней(я)'];
var year=parseInt(pars[1],10), month=parseInt(pars[2],10)-1, day=parseInt(pars[3],10);
if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
  var d0=new Date(year, month, day);
  var asOf=window.ASSASSINGAME_AGE_AS_OF || [2012, 2, 22];
  var d1=new Date(asOf[0], asOf[1], asOf[2]);
  var dt=(d1.getTime()-d0.getTime())/(1000*60*60*24);
  var days=Math.max(0, Math.round(dt));
  var strttext=pars[4];
  if (strttext.indexOf('%N%')!=-1) { document.write(strttext.replace('%N%', days)); }
  else { document.write(''+strttext+' '+days); }
}
})();
