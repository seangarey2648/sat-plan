// Bank part 4: math practice built from templates. Every answer is computed, so it is always right.
// Same rule, new numbers: you practice the method, not a memorized answer. Fixed seed, so ids stay stable.
(function () {
  let h = 20261205;
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pickOne = a => a[Math.floor(rnd() * a.length)];
  const f = n => (n < 0 ? '\u2212' + Math.abs(n) : String(n));
  const money = n => '$' + n.toLocaleString('en-US');
  // keep three wrong answers that differ from the right one and from each other
  function opts(ans, wrong, fill) {
    const F = v => typeof v === 'number' ? f(v) : String(v); const out = [], seen = new Set([F(ans)]);
    wrong.concat(fill || []).forEach(w => { const s = F(w); if (!seen.has(s) && out.length < 3) { seen.add(s); out.push(s); } });
    let k = 1; while (out.length < 3) { const s = typeof ans === 'number' ? F(ans + k * (k % 2 ? 1 : -1) * 2) : String(ans) + k; if (!seen.has(s)) { seen.add(s); out.push(s); } k++; }
    return [F(ans)].concat(out);
  }
  const T = {
    Algebra: [
      () => { const x = ri(2, 9), a = ri(2, 6), b = ri(1, 5); let c = ri(1, 4); if (c === a) c++; const d = a * (x - b) - c * x;
        const noDist = (a - c) !== 0 && Number.isInteger((d + b) / (a - c)) ? (d + b) / (a - c) : x + 3;
        return [a + '(x \u2212 ' + b + ') = ' + (c === 1 ? '' : c) + 'x ' + (d < 0 ? '\u2212 ' + Math.abs(d) : '+ ' + d), 'What is the value of x?', opts(x, [noDist, -x, x + 1]), 'Distribute: ' + a + 'x \u2212 ' + (a * b) + ' = ' + (c === 1 ? '' : c) + 'x ' + (d < 0 ? '\u2212 ' + Math.abs(d) : '+ ' + d) + '. Collect x terms: ' + (a - c) + 'x = ' + ((a - c) * x) + ', so x = ' + x + '.', 'Forgetting to multiply ' + b + ' by ' + a + ' when distributing gives a wrong value.', 1]; },
      () => { const k = ri(2, 5), x = ri(2, 8), m = ri(1, 9), n = k * x + m, mult = pickOne([2, 3]);
        return [k + 'x + ' + m + ' = ' + n, 'What is the value of ' + (mult * k) + 'x?', opts(mult * k * x, [k * x, x, mult * x]), k + 'x = ' + (k * x) + ', so ' + (mult * k) + 'x = ' + mult + ' \u00d7 ' + (k * x) + ' = ' + (mult * k * x) + '. You never need x itself.', (k * x) + ' is ' + k + 'x, and ' + x + ' is x. Neither is what was asked.', 1]; },
      () => { const m = pickOne([2, 3, 4, -2, -3, 5]), b = ri(-6, 6), x1 = ri(-3, 3), x2 = x1 + ri(2, 4), y1 = m * x1 + b, y2 = m * x2 + b;
        return ['A line in the xy-plane passes through the points (' + f(x1) + ', ' + f(y1) + ') and (' + f(x2) + ', ' + f(y2) + ').', 'What is the y-intercept of the line?', opts(b, [m, y1, -b]), 'Slope = (' + f(y2) + ' \u2212 (' + f(y1) + ')) \u00f7 (' + f(x2) + ' \u2212 (' + f(x1) + ')) = ' + f(m) + '. Then ' + f(y1) + ' = ' + f(m) + '(' + f(x1) + ') + b, so b = ' + f(b) + '.', f(m) + ' is the slope, not the intercept.', 2]; },
      () => { const fee = ri(3, 9) * 5, rate = ri(2, 8) * 5, h1 = ri(2, 3), h2 = h1 + 2;
        return ['A repair service charges a fixed fee plus a constant hourly rate. A ' + h1 + '-hour job costs ' + money(fee + rate * h1) + ', and a ' + h2 + '-hour job costs ' + money(fee + rate * h2) + '.', 'What is the fixed fee?', opts(money(fee), [money(rate), money(fee + rate), money(rate * 2)]), 'Two more hours cost ' + money(rate * 2) + ', so the rate is ' + money(rate) + ' an hour. Fee = ' + money(fee + rate * h1) + ' \u2212 ' + h1 + ' \u00d7 ' + money(rate) + ' = ' + money(fee) + '.', money(rate) + ' is the hourly rate, not the fee.', 2]; },
      () => { const a = ri(2, 5), x = ri(2, 6), b = ri(1, 9), c = b - a * x - ri(1, 5) * a, lim = (b - c) / a;
        return ['\u2212' + a + 'x + ' + b + ' > ' + f(c), 'Which inequality describes all solutions?', opts('x < ' + f(lim), ['x > ' + f(lim), 'x < ' + f(-lim), 'x > ' + f(-lim)]), 'Subtract ' + b + ': \u2212' + a + 'x > ' + f(c - b) + '. Divide by \u2212' + a + ' and flip the sign: x < ' + f(lim) + '.', 'x > ' + f(lim) + ' is what you get if you forget to flip.', 2]; },
      () => { const a = ri(1, 4), b = ri(2, 5), c = ri(5, 15), mult = ri(2, 3), k = b * mult;
        return [a + 'x + ' + b + 'y = ' + c + '\n' + (a * mult) + 'x + ky = ' + (c * mult + ri(1, 6)), 'In the system above, k is a constant. For what value of k does the system have no solution?', opts(k, [b, -k, c * mult]), 'Multiply the first equation by ' + mult + ': ' + (a * mult) + 'x + ' + k + 'y = ' + (c * mult) + '. With k = ' + k + ' the left sides match but the right sides differ, so the lines are parallel.', b + ' matches the y coefficient without scaling the whole equation.', 3]; },
      () => { const s = ri(10, 20), d = ri(1, 4) * 2, x = (s + d) / 2, y = (s - d) / 2;
        return ['x + y = ' + s + '\nx \u2212 y = ' + d, 'What is the value of y?', opts(y, [x, s, d]), 'Add the equations: 2x = ' + (s + d) + ', so x = ' + x + '. Then y = ' + s + ' \u2212 ' + x + ' = ' + y + '.', x + ' is x. Read which variable they ask for.', 1]; },
      () => { const m = pickOne([2, 3, -2, -3, 4]), px = ri(-2, 4) * 2 * Math.abs(m) / Math.abs(m), py = ri(-5, 5), pm = -1 / m;
        const bb = py - pm * px; if (!Number.isInteger(bb)) return null;
        return ['Line \u2113 has the equation y = ' + f(m) + 'x + ' + ri(1, 7) + '. Line k is perpendicular to \u2113 and passes through (' + f(px) + ', ' + f(py) + ').', 'What is the y-intercept of line k?', opts(bb, [py - m * px, py + pm * px, -bb].filter(Number.isInteger)), 'Perpendicular slope = \u22121/' + f(m) + '. Then ' + f(py) + ' = (\u22121/' + f(m) + ')(' + f(px) + ') + b, so b = ' + f(bb) + '.', 'Using the same slope as \u2113 instead of the negative reciprocal.', 3]; }
    ],
    'Advanced math': [
      () => { const a = pickOne([16, 4, 2]), t = ri(1, 4), b = 2 * a * t, c = ri(2, 20), mx = -a * t * t + b * t + c;
        return ['h(t) = \u2212' + a + 't\u00b2 + ' + b + 't + ' + c, 'The function h gives the height, in feet, of an object t seconds after launch. What is the maximum height, in feet?', opts(mx, [t, b, c + b]), 'The vertex is at t = \u2212b/(2a) = ' + b + '/' + (2 * a) + ' = ' + t + '. h(' + t + ') = ' + mx + '.', t + ' is when the maximum happens, not how high.', 2]; },
      () => { const n = ri(2, 9);
        return ['x\u00b2 \u2212 kx + ' + (n * n) + ' = 0', 'In the equation above, k is a positive constant. If the equation has exactly one real solution, what is k?', opts(2 * n, [n, n * n, 4 * n]), 'One solution means the discriminant is 0: k\u00b2 \u2212 4(' + (n * n) + ') = 0, so k\u00b2 = ' + (4 * n * n) + ' and k = ' + (2 * n) + '.', n + ' is the square root of the constant, not k.', 3]; },
      () => { const a = ri(2, 5), b = ri(1, 6), x = ri(2, 4), g = x * x, fg = a * g + b, gf = (a * x + b) * (a * x + b);
        return ['f(x) = ' + a + 'x + ' + b + '\ng(x) = x\u00b2', 'What is the value of f(g(' + x + '))?', opts(fg, [gf, a * x + b, g]), 'g(' + x + ') = ' + g + ', then f(' + g + ') = ' + a + '(' + g + ') + ' + b + ' = ' + fg + '.', gf + ' is g(f(' + x + ')). Work from the inside out.', 1]; },
      () => { const p = ri(2, 9) * 100, hrs = ri(2, 4), k = ri(3, 5), tot = hrs * k;
        return ['A population of ' + p.toLocaleString('en-US') + ' bacteria doubles every ' + hrs + ' hours.', 'What is the population after ' + tot + ' hours?', opts((p * 2 ** k).toLocaleString('en-US'), [(p * 2 * k).toLocaleString('en-US'), (p * 2 ** (k - 1)).toLocaleString('en-US'), (p * tot).toLocaleString('en-US')]), tot + ' \u00f7 ' + hrs + ' = ' + k + ' doublings, so ' + p + ' \u00d7 2^' + k + ' = ' + (p * 2 ** k).toLocaleString('en-US') + '.', (p * 2 * k).toLocaleString('en-US') + ' doubles once and multiplies by ' + k + '. Growth compounds.', 2]; },
      () => { const r = -ri(1, 3), a = ri(1, 3), b = ri(1, 6), d = ri(1, 9);
        const k = -(a * r ** 3 + b * r * r + d) / r; if (!Number.isInteger(k)) return null;
        const wrong = -(a * 27 + b * 9 + d) / 3;
        return ['p(x) = ' + (a > 1 ? a : '') + 'x\u00b3 + ' + b + 'x\u00b2 + kx + ' + d, 'If (x + ' + (-r) + ') is a factor of p(x), what is the value of k?', opts(k, [-k, Number.isInteger(wrong) ? wrong : k + 2, k - 1]), '(x + ' + (-r) + ') is a factor, so p(' + f(r) + ') = 0. Substitute and solve: k = ' + f(k) + '.', 'Plugging in +' + (-r) + ' instead of ' + f(r) + '.', 3]; },
      () => { const a = ri(2, 4), s = ri(2, 7), b = -a * s, c = ri(1, 9);
        return [a + 'x\u00b2 ' + (b < 0 ? '\u2212 ' + Math.abs(b) : '+ ' + b) + 'x + ' + c + ' = 0', 'What is the sum of the solutions to the equation?', opts(s, [-s, b, c / a % 1 === 0 ? c / a : s * a]), 'For ax\u00b2 + bx + c = 0, the sum of the solutions is \u2212b/a = ' + Math.abs(b) + '/' + a + ' = ' + s + '.', f(-s) + ' forgets the minus sign in \u2212b/a.', 2]; },
      () => { const p = ri(1, 5), q = ri(1, 6) + p; // (x - q)(x + p) with x > 0 answer q
        return ['x\u00b2 ' + (q - p > 0 ? '\u2212 ' + (q - p) : '+ ' + (p - q)) + 'x = ' + (p * q) + ', and x > 0', 'What is the value of x?', opts(q, [p, -p, p * q]), 'Move everything to one side: x\u00b2 \u2212 ' + (q - p) + 'x \u2212 ' + (p * q) + ' = 0, which factors as (x \u2212 ' + q + ')(x + ' + p + ') = 0. Since x > 0, x = ' + q + '.', f(-p) + ' is a real solution, but x > 0 rules it out.', 2]; },
      () => { const pctv = pickOne([80, 85, 90, 75, 95]);
        return ['A machine\u2019s value is modeled by V = ' + (ri(2, 9) * 5000).toLocaleString('en-US') + '(' + (pctv / 100) + ')\u1d57, where t is years after purchase.', 'Which statement best describes how the value changes each year?', opts('It decreases by ' + (100 - pctv) + '% each year.', ['It decreases by ' + pctv + '% each year.', 'It increases by ' + (100 - pctv) + '% each year.', 'It decreases by $' + (pctv / 100) + ' each year.']), 'Multiplying by ' + (pctv / 100) + ' keeps ' + pctv + '%, so it loses ' + (100 - pctv) + '% a year.', 'Reading ' + (pctv / 100) + ' as the percent lost.', 2]; }
    ],
    'Problem solving and data': [
      () => { const orig = ri(4, 16) * 10, d = pickOne([10, 20, 25, 40]), sale = orig * (100 - d) / 100;
        return ['After a ' + d + '% discount, a jacket costs ' + money(sale) + '.', 'What was the original price?', opts(money(orig), [money(sale + sale * d / 100), money(sale * (100 - d) / 100), money(orig + 10)]), money(sale) + ' is ' + (100 - d) + '% of the original, so ' + money(sale) + ' \u00f7 ' + ((100 - d) / 100) + ' = ' + money(orig) + '.', 'Adding ' + d + '% of the sale price uses the wrong base.', 2]; },
      () => { const n = ri(4, 7), m1 = ri(10, 20), m2 = m1 + ri(1, 3), x = m2 * (n + 1) - m1 * n;
        return ['The mean of ' + n + ' numbers is ' + m1 + '. When one more number is added, the mean becomes ' + m2 + '.', 'What number was added?', opts(x, [m2 - m1, m2, m1 + m2]), 'Sums: ' + n + ' \u00d7 ' + m1 + ' = ' + (n * m1) + ' and ' + (n + 1) + ' \u00d7 ' + m2 + ' = ' + ((n + 1) * m2) + '. The new number is ' + x + '.', (m2 - m1) + ' is the change in the mean, not the new number.', 3]; },
      () => { const per = ri(2, 6), u = ri(3, 8), cost = per * u, want = u + ri(2, 7);
        return ['A recipe uses ' + cost + ' cups of flour to make ' + u + ' dozen muffins.', 'At this rate, how many cups are needed for ' + want + ' dozen muffins?', opts(per * want, [want, cost + want - u, per * want + per]), cost + ' \u00f7 ' + u + ' = ' + per + ' cups per dozen. ' + per + ' \u00d7 ' + want + ' = ' + (per * want) + '.', 'Adding the difference instead of scaling by the rate.', 1]; },
      () => { const up = pickOne([10, 20, 25, 50]), down = up;
        const res = Math.round((1 + up / 100) * (1 - down / 100) * 10000) / 100;
        return ['The price of a stock rose ' + up + '% on Monday, then fell ' + down + '% on Tuesday.', 'The final price is what percent of the original price?', opts(res + '%', ['100%', (100 - up) + '%', (100 + up) + '%']), 'Multiply the changes: ' + (1 + up / 100) + ' \u00d7 ' + (1 - down / 100) + ' = ' + (res / 100) + ', which is ' + res + '%.', '100% assumes the changes cancel. The second change is a percent of a bigger number.', 2]; },
      () => { const r = ri(2, 6), b = ri(2, 6), g = ri(3, 8), tot = r + b + g, num = r + b;
        const gcd = (x, y) => y ? gcd(y, x % y) : x, k = gcd(num, tot);
        return ['A bag contains ' + r + ' red, ' + b + ' blue, and ' + g + ' green marbles. One marble is chosen at random.', 'What is the probability that it is not green?', opts((num / k) + '/' + (tot / k), [(g / gcd(g, tot)) + '/' + (tot / gcd(g, tot)), (r / gcd(r, tot)) + '/' + (tot / gcd(r, tot)), num + '/' + g]), 'Not green: ' + r + ' + ' + b + ' = ' + num + ' of ' + tot + ', which is ' + (num / k) + '/' + (tot / k) + '.', 'The probability of green is the opposite of what was asked.', 1]; },
      () => { const p = ri(2, 5) * 1000, g = pickOne([2, 4, 5, 10]), yr = 2, val = Math.round(p * (1 + g / 100) ** yr);
        return ['A town has ' + p.toLocaleString('en-US') + ' residents. Its population grows by ' + g + '% each year.', 'What is the population after 2 years, to the nearest whole number?', opts(val.toLocaleString('en-US'), [(p + 2 * p * g / 100).toLocaleString('en-US'), (p + p * g / 100).toLocaleString('en-US'), (p * (1 + 2 * g / 100) + 10).toLocaleString('en-US')]), p.toLocaleString('en-US') + ' \u00d7 ' + (1 + g / 100) + ' \u00d7 ' + (1 + g / 100) + ' = ' + val.toLocaleString('en-US') + '.', 'Adding ' + g + '% of the original twice ignores compounding.', 2]; },
      () => { const s = ri(40, 70), mg = pickOne([3, 4, 5]), n = ri(3, 9) * 100;
        return ['A random sample of ' + n + ' students found that ' + s + '% support a later start time, with a margin of error of ' + mg + ' percentage points.', 'Which conclusion is best supported?', opts('The percent of all students who support it is likely between ' + (s - mg) + '% and ' + (s + mg) + '%.', ['Exactly ' + s + '% of all students support it.', 'Between ' + (s - mg) + ' and ' + (s + mg) + ' students support it.', 'The later start time will definitely be approved.']), 'A margin of error gives a likely range for the whole population: ' + s + ' \u00b1 ' + mg + '.', '"Exactly" and "definitely" are never supported by a sample.', 3]; }
    ],
    'Geometry and trig': [
      () => { const t = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = ri(1, 3), a = t[0] * k, b = t[1] * k, c = t[2] * k;
        return ['A rectangle has a length of ' + b + ' and a width of ' + a + '.', 'What is the length of its diagonal?', opts(c, [a + b, b, c + k]), a + '\u00b2 + ' + b + '\u00b2 = ' + (c * c) + ', so the diagonal is ' + c + '.', (a + b) + ' adds the sides instead of using the Pythagorean theorem.', 1]; },
      () => { const r = ri(3, 12);
        return ['A circle has an area of ' + (r * r) + '\u03c0.', 'What is the circumference of the circle?', opts(2 * r + '\u03c0', [r + '\u03c0', r * r + '\u03c0', 4 * r + '\u03c0']), '\u03c0r\u00b2 = ' + (r * r) + '\u03c0, so r = ' + r + ' and C = 2\u03c0r = ' + (2 * r) + '\u03c0.', r + '\u03c0 forgets the 2 in 2\u03c0r.', 2]; },
      () => { const r = ri(2, 6), hh = ri(3, 10);
        return ['A cylinder has a radius of ' + r + ' and a volume of ' + (r * r * hh) + '\u03c0.', 'What is the height of the cylinder?', opts(hh, [r * hh, hh * r * r / 2, hh + r]), 'V = \u03c0r\u00b2h, so ' + (r * r) + '\u03c0h = ' + (r * r * hh) + '\u03c0 and h = ' + hh + '.', (r * hh) + ' comes from using r instead of r\u00b2.', 2]; },
      () => { const s1 = ri(2, 5), k = pickOne([2, 3, 1.5, 2.5]), s2 = s1 * k, A = ri(2, 9) * 4, big = A * k * k;
        if (!Number.isInteger(big) || !Number.isInteger(s2)) return null;
        return ['Two similar triangles have corresponding sides of ' + s1 + ' and ' + s2 + '. The smaller triangle has an area of ' + A + '.', 'What is the area of the larger triangle?', opts(big, [A * k, A * k * k * k, A + s2 - s1].filter(Number.isInteger)), 'Scale factor ' + k + '. Areas scale by ' + k + '\u00b2 = ' + (k * k) + ', so ' + A + ' \u00d7 ' + (k * k) + ' = ' + big + '.', (A * k) + ' scales area by ' + k + ' instead of ' + k + '\u00b2.', 3]; },
      () => { const r = pickOne([6, 9, 12, 18]), ang = pickOne([30, 40, 60, 90, 120]), num = 2 * r * ang / 360;
        if (!Number.isInteger(num)) return null;
        return ['An arc of a circle with radius ' + r + ' has a central angle of ' + ang + '\u00b0.', 'What is the length of the arc?', opts(num + '\u03c0', [2 * num + '\u03c0', r * ang / 360 + '\u03c0', r + '\u03c0']), 'Arc = (' + ang + '/360) \u00d7 2\u03c0(' + r + ') = ' + num + '\u03c0.', 'Using r instead of 2r halves the answer.', 2]; },
      () => { const h = ri(-6, 6), k = ri(-6, 6), r = ri(2, 7);
        const sx = h < 0 ? '+ ' + Math.abs(h) : '\u2212 ' + h, sy = k < 0 ? '+ ' + Math.abs(k) : '\u2212 ' + k;
        if (h === 0 || k === 0 || h === k) return null;
        return ['(x ' + sx + ')\u00b2 + (y ' + sy + ')\u00b2 = ' + (r * r), 'What are the center and radius of the circle?', opts('(' + f(h) + ', ' + f(k) + '), radius ' + r, ['(' + f(-h) + ', ' + f(-k) + '), radius ' + r, '(' + f(h) + ', ' + f(k) + '), radius ' + (r * r), '(' + f(-h) + ', ' + f(-k) + '), radius ' + (r * r)]), 'In (x \u2212 h)\u00b2 + (y \u2212 k)\u00b2 = r\u00b2 the center is (h, k), so (' + f(h) + ', ' + f(k) + '), and r = \u221a' + (r * r) + ' = ' + r + '.', 'Flipping the signs, or giving r\u00b2 as the radius.', 2]; }
    ]
  };
  const COUNT = { 'Algebra': 27, 'Advanced math': 26, 'Problem solving and data': 23, 'Geometry and trig': 20 };
  const PRE = { 'Algebra': 'ga', 'Advanced math': 'gm', 'Problem solving and data': 'gp', 'Geometry and trig': 'gg' };
  const rows = [];
  Object.keys(COUNT).forEach(skill => {
    const seen = new Set(); let n = 0, tries = 0;
    while (n < COUNT[skill] && tries < 2000) {
      tries++;
      const tpl = T[skill][n % T[skill].length], r = tpl();
      if (!r || seen.has(r[0] + r[1])) continue;
      const [stem, q, ch, why, trap, lv] = r;
      if (new Set(ch).size !== 4) continue;
      seen.add(r[0] + r[1]); n++;
      rows.push([PRE[skill] + n, skill, lv, stem, ch, why, trap, q]);
    }
  });
  window.addBank(rows);
})();
