(function () {
  var pars = [0, "2011", "8", "30", "Сайту уже <b>%N%</b> дня"];
  var year = parseInt(pars[1], 10);
  var month = parseInt(pars[2], 10) - 1;
  var day = parseInt(pars[3], 10);
  if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
    var d0 = new Date(year, month, day);
    var asOf = window.SPLINTERGAME_AGE_AS_OF || [2012, 5, 24];
    var d1 = new Date(asOf[0], asOf[1], asOf[2]);
    var dt = (d1.getTime() - d0.getTime()) / (1000 * 60 * 60 * 24);
    var days = Math.max(0, Math.round(dt));
    var text = pars[4];
    if (text.indexOf("%N%") !== -1) {
      document.write(text.replace("%N%", days));
    } else {
      document.write(text + " " + days);
    }
  }
})();
