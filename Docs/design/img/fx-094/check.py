import json,sys
AX=['size','hat','bright','hot','ms']
for name in ('current','target'):
    d=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),name+'.json'))); bad=[]
    for e,rows in d.items():
        for i in range(1,5):
            a=rows[i-1][1];b=rows[i][1]
            up=sum(b[x]>a[x] for x in AX); down=[x for x in AX if b[x]<a[x]]
            if up<2 or down: bad.append(f"{e}{rows[i][0]}(tăng {up}, giảm {down})")
    print(f"{name}: {len(bad)}/28 bước vi phạm (cần ≥2 trục tăng, 0 trục giảm)"); [print('  ',x) for x in bad]
