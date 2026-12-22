/* Mid-Autumn: small lanterns rise slowly behind the moon and the river bank; fireflies drift low (engine in season.js) */
PollanSeason.add('midautumn', {
  particles: [
    { count: [3, 10], per: 110000, size: [30, 52], vy: [-15, -7], sway: 7, rock: .06, alpha: [.7, .95], calm: .1, sprites: [function (g) {
      var s = g.createRadialGradient(0, 4, 6, 0, 0, 50);
      s.addColorStop(0, 'rgba(255,190,100,.75)'); s.addColorStop(.5, 'rgba(255,150,70,.22)'); s.addColorStop(1, 'rgba(255,150,70,0)');
      g.fillStyle = s; g.fillRect(-50, -50, 100, 100);
      s = g.createLinearGradient(0, -24, 0, 24);
      s.addColorStop(0, '#D9512A'); s.addColorStop(.55, '#FF9A48'); s.addColorStop(1, '#FFE9B0');
      g.fillStyle = s; g.beginPath(); g.moveTo(-13, 24); g.bezierCurveTo(-19, 6, -20, -24, 0, -25); g.bezierCurveTo(20, -24, 19, 6, 13, 24); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(122,40,20,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, 24); g.quadraticCurveTo(-8, -8, 0, -25); g.moveTo(5, 24); g.quadraticCurveTo(8, -8, 0, -25); g.stroke();
      g.fillStyle = '#7A3416'; g.fillRect(-13, 23, 26, 3);
    }] },
    { count: [6, 16], per: 70000, size: [6, 11], vx: [-5, 5], vy: [-5, 2], sway: 9, bob: 7, alpha: [.35, .8], calm: 0, sprites: [function (g) {
      var s = g.createRadialGradient(0, 0, 3, 0, 0, 48);
      s.addColorStop(0, '#FFF6D0'); s.addColorStop(.3, 'rgba(255,224,138,.8)'); s.addColorStop(1, 'rgba(255,224,138,0)');
      g.fillStyle = s; g.fillRect(-50, -50, 100, 100);
    }] }
  ]
});
