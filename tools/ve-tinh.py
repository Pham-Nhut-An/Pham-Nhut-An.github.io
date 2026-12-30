"""Lấy số liệu quỹ đạo mới của các vệ tinh nhân tạo từ CelesTrak, ghi ra ve-tinh.json cho satellites.js.

Mỗi ngày chạy một lần, mỗi nơi chỉ tải một lần, đúng quy định của CelesTrak (celestrak.org/usage-policy.php).
Gặp lỗi thì dừng ngay, không thử lại; web vẫn dùng số liệu của lần trước, quá 3 ngày không lấy được thì workflow mới báo lỗi.
"""
import csv
import gzip
import io
import json
import math
import sys
import time
import urllib.request
from datetime import datetime, timezone

NAMED = [25544, 48274, 20580, 39160, 32767, 41836]      # trùng với cột no trong satellites.js
DOTS = 320                                              # số chấm Starlink vẽ trên web
KEYS = ['MEAN_MOTION', 'ECCENTRICITY', 'INCLINATION', 'RA_OF_ASC_NODE', 'ARG_OF_PERICENTER', 'MEAN_ANOMALY', 'MEAN_MOTION_DOT']


def get(query):
    request = urllib.request.Request(f'https://celestrak.org/NORAD/elements/gp.php?{query}&FORMAT=csv', headers={'Accept-Encoding': 'gzip', 'User-Agent': 'daily-satellite-data'})
    with urllib.request.urlopen(request, timeout=60) as reply:
        body = reply.read()
        if reply.headers.get('Content-Encoding') == 'gzip':
            body = gzip.decompress(body)
    rows = list(csv.DictReader(io.StringIO(body.decode())))
    if not rows or 'EPOCH' not in rows[0]:
        raise ValueError(f'{query}: {body[:120]!r}')
    time.sleep(1)
    return rows


def born(row):
    return datetime.fromisoformat(row['EPOCH'][:26]).replace(tzinfo=timezone.utc).timestamp()


def spot(row, at):
    """Quỹ đạo gần tròn thu gọn thành: độ nghiêng, điểm nút lên, vị trí trên quỹ đạo lúc `at` (phần mười độ)."""
    n, tilt = float(row['MEAN_MOTION']), math.radians(float(row['INCLINATION']))
    a = (398600.4418 / (n * 2 * math.pi / 86400) ** 2) ** (1 / 3) / 6378.137
    k, days = 1.5 * 1.08262668e-3 / a ** 2 * n * 360, (at - born(row)) / 86400
    node = float(row['RA_OF_ASC_NODE']) - k * math.cos(tilt) * days
    turn = float(row['ARG_OF_PERICENTER']) + float(row['MEAN_ANOMALY']) + (k * (2 - 2.5 * math.sin(tilt) ** 2) + n * 360) * days
    return [round(float(row['INCLINATION']) * 10), round(node % 360 * 10), round(turn % 360 * 10)]


def main():
    now = int(time.time())
    named = {str(no): get(f'CATNR={no}')[0] for no in NAMED}
    gps, star = get('GROUP=gps-ops'), get('GROUP=starlink')
    flying = sorted((r for r in star if 14.9 < float(r['MEAN_MOTION']) < 15.35), key=lambda r: (float(r['INCLINATION']), float(r['RA_OF_ASC_NODE'])))
    if len(flying) < DOTS:
        raise ValueError(f'chỉ thấy {len(flying)} vệ tinh Starlink')
    picked = [flying[int((i + 0.5) * len(flying) / DOTS)] for i in range(DOTS)]
    out = {
        'at': now * 1000,
        'named': {no: [round(born(r) * 1000), *(float(r[k]) for k in KEYS)] for no, r in named.items()},
        'gps': ','.join(' '.join(map(str, spot(r, now))) for r in gps),
        'star': ','.join(' '.join(map(str, [*spot(r, now), round((float(r['MEAN_MOTION']) - 15) * 1e4)])) for r in picked),
        'count': len(star),
    }
    with open(sys.argv[1], 'w', encoding='utf-8') as file:
        json.dump(out, file, separators=(',', ':'))
    print(f'{len(named)} vệ tinh có tên, {len(gps)} GPS, {len(star)} Starlink')


main()
