"""Lấy lịch phóng tên lửa sắp tới từ Launch Library 2 của The Space Devs, ghi ra phong.json cho rocket.js.

Mỗi ngày hỏi một lần (họ cho hỏi miễn phí 15 lần mỗi giờ). Chỉ giữ những lần phóng đã có giờ cụ thể.
Lỗi thì không ghi gì, web dùng lịch của lần trước.
"""
import json
import sys
import time
import urllib.request
from datetime import datetime

URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=20&format=json'
EXACT, ROUGH = ('SEC', 'MIN'), ('HR',)      # giờ phóng chính xác tới phút, hoặc chỉ tới giờ
WAITING = (1, 2, 8)                         # đã chốt, chưa chốt, chờ xác nhận


def place(pad):
    """'Vandenberg SFB, CA, USA' là đủ, tên bãi phóng dài thì cắt phần trong ngoặc."""
    return pad['location']['name'].split(' (')[0]


def way(launch, lat, lon):
    """Hướng bay (độ, tính từ hướng Bắc theo chiều kim đồng hồ). Lịch không ghi nên chỉ ước chừng theo quỹ đạo và bãi phóng."""
    orbit = ((launch.get('mission') or {}).get('orbit') or {}).get('name', '')
    if 'Sun-Synchronous' in orbit or 'Polar' in orbit or (30 < lat < 40 and -125 < lon < -115):
        return 188
    return 270 if 29 < lat < 33 and 34 < lon < 36 else 80        # Israel phóng về phía Tây


def main():
    request = urllib.request.Request(URL, headers={'User-Agent': 'daily-launch-schedule'})
    with urllib.request.urlopen(request, timeout=60) as reply:
        launches = json.load(reply)['results']
    out = []
    for launch in launches:
        exact, pad, status = (launch.get('net_precision') or {}).get('abbrev'), launch['pad'], (launch.get('status') or {}).get('id')
        net = datetime.fromisoformat(launch['net'].replace('Z', '+00:00')).timestamp()
        if exact not in EXACT + ROUGH or status not in WAITING or net < time.time() or pad.get('latitude') is None:
            continue
        lat, lon = float(pad['latitude']), float(pad['longitude'])
        out.append({
            'id': launch['id'], 'net': round(net * 1000), 'sure': exact in EXACT,
            'rocket': launch['rocket']['configuration']['name'], 'mission': (launch.get('mission') or {}).get('name') or launch['name'].split(' | ')[-1],
            'who': launch['launch_service_provider']['name'], 'place': place(pad), 'lat': round(lat, 3), 'lon': round(lon, 3), 'way': way(launch, lat, lon),
        })
    with open(sys.argv[1], 'w', encoding='utf-8') as file:
        json.dump({'at': round(time.time() * 1000), 'list': sorted(out, key=lambda v: v['net'])[:8]}, file, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(out)} lần phóng có giờ cụ thể')


main()
