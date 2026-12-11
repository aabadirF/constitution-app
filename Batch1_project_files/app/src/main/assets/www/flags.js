/* Regional flags and the national emblem, drawn as inline SVG (viewBox 30 x 20). */
(function () {
  function starPoints(cx, cy, r, rot) {
    var pts = [], inner = r * 0.382;
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : inner;
      var a = (rot - 90 + i * 36) * Math.PI / 180;
      pts.push((cx + rad * Math.cos(a)).toFixed(3) + ',' + (cy + rad * Math.sin(a)).toFixed(3));
    }
    return pts.join(' ');
  }
  function star(cx, cy, r, fill, rot) {
    return '<polygon points="' + starPoints(cx, cy, r, rot || 0) + '" fill="' + fill + '"/>';
  }
  function pentagramPath(cx, cy, r, rot) {
    var p = [];
    for (var i = 0; i < 5; i++) {
      var a = (rot - 90 + i * 72) * Math.PI / 180;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    var order = [0, 2, 4, 1, 3, 0];
    return 'M' + order.map(function (k) { return p[k][0].toFixed(3) + ' ' + p[k][1].toFixed(3); }).join(' L') + 'Z';
  }
  var W = 30, H = 20;
  function wrap(inner, label) {
    return '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '" preserveAspectRatio="xMidYMid slice">' + inner + '</svg>';
  }
  var RED = '#DA121A', YEL = '#FCDD09', GRN = '#078930', BLU = '#0F47AF', LBL = '#4189DD', BLK = '#111111', WHT = '#FFFFFF';

  var FLAGS = {
    oromia: function () {
      // Red, white, black horizontal tricolour with a green Odaa (sycamore) tree on the white stripe.
      var tree =
        '<rect x="14.45" y="9.2" width="1.1" height="3.6" fill="#6B3E1E"/>' +
        '<path d="M15 10.6 L13.6 9.3 M15 10.4 L16.5 9.2" stroke="#6B3E1E" stroke-width=".45" fill="none"/>' +
        '<g fill="#0B6B2E">' +
        '<ellipse cx="15" cy="8.15" rx="4.3" ry="1.25"/>' +
        '<ellipse cx="12.4" cy="8.6" rx="1.7" ry=".95"/><ellipse cx="17.6" cy="8.6" rx="1.7" ry=".95"/>' +
        '<ellipse cx="13.6" cy="7.35" rx="1.9" ry="1"/><ellipse cx="16.4" cy="7.35" rx="1.9" ry="1"/>' +
        '<ellipse cx="15" cy="6.95" rx="1.8" ry="1"/></g>';
      return wrap('<rect width="30" height="20" fill="' + WHT + '"/><rect width="30" height="6.667" fill="' + RED + '"/>' +
        '<rect y="13.333" width="30" height="6.667" fill="' + BLK + '"/>' + tree, 'Oromia');
    },
    amhara: function () {
      // Gold field, broad red diagonal from lower hoist to upper fly, gold star in the centre.
      return wrap('<rect width="30" height="20" fill="' + YEL + '"/>' +
        '<polygon points="17,0 30,0 30,7.5 13,20 0,20 0,12.5" fill="' + RED + '"/>' +
        star(15, 10, 4.2, YEL, 0), 'Amhara');
    },
    tigray: function () {
      // Red field, gold triangle at the hoist, large gold star in the fly pointing to the fly.
      return wrap('<rect width="30" height="20" fill="' + RED + '"/>' +
        '<polygon points="0,0 9,10 0,20" fill="' + YEL + '"/>' +
        star(19.5, 10, 5.4, YEL, 90), 'Tigray');
    },
    somali: function () {
      // Green, white, red stripes with a light-blue hoist triangle bearing a white star.
      return wrap('<rect width="30" height="20" fill="' + WHT + '"/><rect width="30" height="6.667" fill="' + GRN + '"/>' +
        '<rect y="13.333" width="30" height="6.667" fill="' + RED + '"/>' +
        '<polygon points="0,0 11,10 0,20" fill="' + LBL + '"/>' + star(4.1, 10.3, 3.1, WHT, 0), 'Somali');
    },
    ethiopia: function () {
      // National flag: green, yellow, red with the blue disc and gold star emblem.
      var rays = '';
      for (var i = 0; i < 5; i++) {
        var a = (-90 + 36 + i * 72) * Math.PI / 180;
        rays += '<line x1="' + (15 + 1.6 * Math.cos(a)).toFixed(2) + '" y1="' + (10 + 1.6 * Math.sin(a)).toFixed(2) + '" x2="' + (15 + 3.3 * Math.cos(a)).toFixed(2) + '" y2="' + (10 + 3.3 * Math.sin(a)).toFixed(2) + '"/>';
      }
      return wrap('<rect width="30" height="20" fill="' + YEL + '"/><rect width="30" height="6.667" fill="' + GRN + '"/>' +
        '<rect y="13.333" width="30" height="6.667" fill="' + RED + '"/><circle cx="15" cy="10" r="4.4" fill="' + BLU + '"/>' +
        '<g stroke="' + YEL + '" stroke-width=".35">' + rays + '</g>' +
        '<path d="' + pentagramPath(15, 10.2, 3.2, 0) + '" fill="none" stroke="' + YEL + '" stroke-width=".42"/>', 'Ethiopia');
    },
    afar: function () {
      // Blue, white, green stripes with a red hoist triangle; emblem (crossed blades, red star) on the white stripe.
      var emb =
        '<path d="M15.2 13 Q17 10.5 19.9 7.9" stroke="#8A6B3A" stroke-width=".55" fill="none" stroke-linecap="round"/>' +
        '<path d="M19.8 13 Q18 10.5 15.1 7.9" stroke="#8A6B3A" stroke-width=".55" fill="none" stroke-linecap="round"/>' +
        '<path d="' + pentagramPath(17.5, 8.3, 1.6, 0) + '" stroke="' + RED + '" stroke-width=".38" fill="none" stroke-linejoin="round"/>';
      return wrap('<rect width="30" height="20" fill="' + WHT + '"/><rect width="30" height="6.667" fill="' + BLU + '"/>' +
        '<rect y="13.333" width="30" height="6.667" fill="' + GRN + '"/>' +
        '<polygon points="0,0 11,10 0,20" fill="' + RED + '"/>' + emb, 'Afar');
    }
  };

  function emblem(size, disc, ink) {
    // Gold disc with a pentagram and rays, after the cover of the source document.
    var cx = 50, cy = 50, r = 34, rays = '';
    for (var i = 0; i < 5; i++) {
      var a = (-90 + 36 + i * 72) * Math.PI / 180;
      var x1 = cx + 17 * Math.cos(a), y1 = cy + 17 * Math.sin(a);
      var x2 = cx + 30 * Math.cos(a), y2 = cy + 30 * Math.sin(a);
      rays += '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '"/>';
    }
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><radialGradient id="eg" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#F1DB98"/><stop offset="1" stop-color="' + (disc || '#D8B866') + '"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="48" fill="url(#eg)"/>' +
      '<g stroke="' + (ink || '#0E214D') + '" stroke-width="3.2" stroke-linecap="round">' + rays + '</g>' +
      '<path d="' + pentagramPath(cx, cy + 2, r, 0) + '" fill="none" stroke="' + (ink || '#0E214D') + '" stroke-width="4.6" stroke-linejoin="miter"/>' +
      '</svg>';
  }

  window.FLAGS = FLAGS;
  window.EMBLEM = emblem;
})();
