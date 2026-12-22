/* Halloween: a few warm motes of candle light rise through the hero sky, behind the words (engine in season.js) */
PollanSeason.add('halloween', {
  particles: [
    { count: [6, 18], per: 60000, size: [5, 11], vy: [-16, -6], sway: 9, alpha: [.35, .8], calm: .12, sprites: [function (g) {
      var s = g.createRadialGradient(0, 0, 2, 0, 0, 48);
      s.addColorStop(0, '#FFF0BF'); s.addColorStop(.3, 'rgba(255,190,96,.85)'); s.addColorStop(1, 'rgba(255,160,64,0)');
      g.fillStyle = s; g.fillRect(-50, -50, 100, 100);
    }] }
  ]
});
