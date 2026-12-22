/* Tết: mai petals drifting down through the hero, behind the words (engine in season.js) */
PollanSeason.add('tet', {
  particles: [
    { count: [6, 16], per: 62000, size: [11, 18], vx: [-10, 4], vy: [14, 26], sway: 14, spin: .5, alpha: [.65, .95], calm: .12, sprites: [function (g) {
      var s = g.createLinearGradient(0, 46, 0, -46);
      s.addColorStop(0, '#EE9A0C'); s.addColorStop(.5, '#FFC81E'); s.addColorStop(1, '#FFE468');
      g.fillStyle = s; g.beginPath(); g.moveTo(0, 46);
      g.bezierCurveTo(-10, 28, -40, 14, -38, -16); g.bezierCurveTo(-37, -42, -14, -48, -3, -38);
      g.bezierCurveTo(12, -48, 38, -40, 37, -14); g.bezierCurveTo(36, 14, 10, 28, 0, 46); g.fill();
    }] },
    { count: [1, 5], per: 230000, size: [18, 24], vx: [-8, 2], vy: [12, 20], sway: 10, spin: .3, alpha: [.7, .95], calm: .12, sprites: ['seasons/tet/mai.svg'] }
  ]
});
