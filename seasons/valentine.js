/* Valentine: a few folded paper hearts drift up behind the letter (engine in season.js) */
(function () {
  function heart(left, right, fold) {
    return function (g) {
      var L = new Path2D('M0 34C-32 12-44-4-41-21-38-38-13-43 0-21Z'), R = new Path2D('M0 34C32 12 44-4 41-21 38-38 13-43 0-21Z');
      g.save(); g.translate(1, 6); g.fillStyle = 'rgba(39,68,90,.2)'; g.fill(L); g.fill(R); g.restore();
      g.fillStyle = left; g.fill(L); g.fillStyle = right; g.fill(R);
      g.fillStyle = fold; g.globalAlpha = .5; g.fill(new Path2D('M0 34C-9 16-9-6 0-21Z')); g.globalAlpha = 1;
    };
  }
  PollanSeason.add('valentine', {
    particles: [{
      count: [5, 13], per: 90000, size: [16, 30], vy: [-15, -7], sway: 9, rock: .22, alpha: [.75, 1], calm: .15,
      sprites: [heart('#DE8092', '#C4546F', '#A3405B'), heart('#FFF8EC', '#F0DFD0', '#DCC4B4'), heart('#F6D3CE', '#E9B4B2', '#CF9393')]
    }]
  });
})();
