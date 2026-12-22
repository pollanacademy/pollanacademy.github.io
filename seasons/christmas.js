/* Christmas: slow snowfall in the hero sky, behind the words (engine in season.js) */
PollanSeason.add('christmas', {
  particles: [
    { count: [8, 24], per: 42000, size: [4, 9], vy: [14, 30], sway: 12, alpha: [.5, .9], sprites: [function (g) {
      var s = g.createRadialGradient(0, 0, 4, 0, 0, 46);
      s.addColorStop(0, '#fff'); s.addColorStop(.5, 'rgba(244,250,255,.85)'); s.addColorStop(1, 'rgba(244,250,255,0)');
      g.fillStyle = s; g.fillRect(-50, -50, 100, 100);
    }] },
    { count: [4, 14], per: 80000, size: [12, 20], vy: [20, 36], sway: 18, spin: .5, alpha: [.45, .75], sprites: [function (g) {
      g.strokeStyle = '#F4FAFF'; g.lineWidth = 6; g.lineCap = 'round';
      for (var k = 0; k < 6; k++) {
        g.rotate(Math.PI / 3); g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -44); g.moveTo(0, -24); g.lineTo(-12, -36); g.moveTo(0, -24); g.lineTo(12, -36);
        g.stroke();
      }
    }] }
  ]
});
