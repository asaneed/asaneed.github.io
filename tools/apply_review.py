"""يطبّق ملف «مراجعة أسانيد» على app/reviewed.json، ويطبع الأخطاء التي تحتاج تصحيحًا.
الاستعمال: python3 tools/apply_review.py "مراجعة أسانيد.txt"
يظهر اسم المراجع في الموقع فقط إذا وافق على ذلك."""
import json, sys, pathlib
A = pathlib.Path(__file__).parent.parent / 'app'
d = json.loads(open(sys.argv[1], encoding='utf-8').read().split('=== بيانات ===')[1])
R = json.load(open(A / 'narrators.json', encoding='utf-8'))
C = {f"{c[0]}:{'.'.join(map(str, c[2:]))}" for c in json.load(open(A / 'chains.json'))}
v = json.load(open(A / 'reviewed.json', encoding='utf-8'))
name = d['n'].strip() if d.get('ok') else ''
who = next((k for k, n in v['by'].items() if n == name), None) or str(len(v['by']) + 1)
v['by'][who] = name
n = old = 0; bad = []
for k, x in d['i'].items():
    kind, key = k[0], k[1:]
    if kind == 'c' and key not in C: old += 1; continue
    if x['v'] == 'ok': v[kind][key] = who; n += 1
    else:
        v[kind].pop(key, None)
        if x['v'] == 'bad': bad.append((k, x))
json.dump(v, open(A / 'reviewed.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'اعتُمد: {n}، يحتاج تصحيحًا: {len(bad)}، سلاسل تغيّرت منذ المراجعة: {old}')
for k, x in bad: print('-', k, '| الراوي:', '، '.join(R[i][0] for i in x.get('w', [])) or 'غير محدد', '| الصواب:', x.get('t') or 'لم يُكتب')
