"""QA-004 OCR scorer (ST-RCP-03 AC1). usage:
  python -I score.py <set dir with manifest.json> <predictions.json> [--x 85]
  python -I score.py --selftest
predictions.json: {"<receipt id>": {"field": "total", "total_minor": <int>, "currency": "IDR"}, ...}
  produced by the parser run on the device (MO-031 harness). A missing id, an OCR failure or no total = wrong.
Rule: correct  <=>  field == "total" (not the subtotal)  and  total_minor == manifest total_minor exactly
(integer ISO minor units)  and  currency == manifest currency. Pass counts are rounded UP:
overall >= ceil(X% * n) (85 % of 30 -> 26/30), clean >= ceil(95 %), degraded >= ceil(70 %) of their tier.
"""
import json, math, sys


def need(pct, n):
    return math.ceil(pct * n / 100 - 1e-9)  # integer pct: exact ceiling, no float drift at e.g. 85 % of 40 = 34


def score(manifest, preds, x=85):
    rows, out = manifest['receipts'], {'clean': [0, 0], 'degraded': [0, 0]}
    wrong = []
    for r in rows:
        p = preds.get(r['id']) or {}
        ok = (p.get('field') == 'total' and type(p.get('total_minor')) is int
              and p['total_minor'] == r['total_minor'] and p.get('currency') == r['currency'])
        out[r['tier']][0] += ok; out[r['tier']][1] += 1
        if not ok: wrong.append((r['id'], r['tier'], r['layout'], r['total_minor'], p.get('total_minor'), p.get('field')))
    n = len(rows); c = out['clean'][0] + out['degraded'][0]
    res = dict(n=n, correct=c, need=need(x, n), x=x,
               clean=dict(correct=out['clean'][0], n=out['clean'][1], need=need(95, out['clean'][1])),
               degraded=dict(correct=out['degraded'][0], n=out['degraded'][1], need=need(70, out['degraded'][1])),
               wrong=wrong)
    res['pass'] = c >= res['need'] and all(res[t]['correct'] >= res[t]['need'] for t in ('clean', 'degraded'))
    return res


def selftest():
    assert need(85, 30) == 26 and need(85, 40) == 34 and need(95, 12) == 12 and need(95, 16) == 16 and need(70, 18) == 13
    m = {'receipts': [{'id': f'r{i}', 'tier': 'clean' if i < 12 else 'degraded', 'layout': 'single-column',
                       'currency': 'IDR', 'total_minor': 1000 * (i + 1)} for i in range(30)]}
    perfect = {r['id']: {'field': 'total', 'total_minor': r['total_minor'], 'currency': 'IDR'} for r in m['receipts']}
    assert score(m, perfect)['pass'] and score(m, perfect)['correct'] == 30
    p = dict(perfect); p['r0'] = {**p['r0'], 'field': 'subtotal'}                       # subtotal field = wrong
    p['r1'] = {**p['r1'], 'total_minor': p['r1']['total_minor'] + 1}                     # off by one minor unit = wrong
    p['r2'] = {**p['r2'], 'currency': 'USD'}; del p['r3']                                # wrong currency, missing = wrong
    p['r4'] = {**p['r4'], 'total_minor': float(p['r4']['total_minor'])}                  # not an integer = wrong
    s = score(m, p)
    assert s['correct'] == 25 and s['clean']['correct'] == 7 and not s['pass'], s       # 25 < 26 overall, clean 7 < 12
    q = dict(perfect); [q.pop(f'r{i}') for i in range(12, 16)]                           # 26/30 with clean 12/12, degraded 14/18
    assert score(m, q)['correct'] == 26 and score(m, q)['pass']
    q.pop('r16'); assert not score(m, q)['pass']                                          # 25/30 fails
    print('score.py selftest: PASS (ceil rule 26/30, 34/40; exact integer total; field and currency checked)')


if __name__ == '__main__':
    if sys.argv[1:] == ['--selftest']:
        selftest(); sys.exit(0)
    x = int(sys.argv[sys.argv.index('--x') + 1]) if '--x' in sys.argv else 85
    r = score(json.load(open(sys.argv[1] + '/manifest.json')), json.load(open(sys.argv[2])), x)
    print(json.dumps({k: v for k, v in r.items() if k != 'wrong'}))
    for w in r['wrong']: print('WRONG', *w)
    sys.exit(0 if r['pass'] else 1)
