# K-251231-884 · tính lại mọi số ở mục 9 của BALANCE-NEW-CLASSES.md.
# Dữ liệu (origin/docs/tc-093, Docs/qa): giải nén k776/ k815/ k881/sim-runs.jsonl, k610/raw, k634/raw vào một thư mục D, rồi: python3 -I k884.py D
import json,glob,statistics as st,collections,sys,os,math,random
B=sys.argv[1].rstrip('/')+'/'
med=st.median
jl=lambda p:[json.loads(l) for l in open(B+p) if l.strip()]
o776=jl('k776/sim-runs.jsonl');o815=jl('k815/sim-runs.jsonl');new=jl('k881/sim-runs.jsonl')
REG=['forest','crystal_mine','mist_swamp','gear_citadel','sun_moon_castle']
ASN=['dagger','shuriken','claw']
for r in o776+o815+new:
    r['s']=int(str(r['seed']).lstrip('s'))
def chrom(p,who):
    out=[]
    for f in sorted(glob.glob(B+p)):
        r=json.load(open(f));cid=r['c']['id'];reg=cid.split('-')[0]
        s=[x for x in cid.split('-') if x[0]=='s' and x[1:].isdigit()]
        w=cid.split('assassin-')[1] if 'assassin-' in cid else cid.split('-')[-1]
        if w in who and s: out.append(dict(region=reg,s=int(s[0][1:]),who=w,t=r['t'],dps=r['dealt']/r['t']*1000,dealt=r['dealt'],downs=r['downs'],raw=r,id=cid))
    return out
k634=chrom('k634/raw/*.json',ASN);k610=chrom('k610/raw/*.json',['mage','ranger'])
def sel(rs,who,reg=None,seeds=(1,2,3)):
    who=[who] if isinstance(who,str) else who
    return [r for r in rs if r['who'] in who and (reg is None or r['region']==reg) and r['s'] in seeds]

# ---- q3.py ----
import math
print({w:(len(sel(o776,w)),len(sel(o776,w,seeds=range(1,20)))) for w in sorted({r['who'] for r in o776})})
data={w:sel(o815,w) for w in ['flask','bubbler']}
data.update({'cauldron':sel(new,'cauldron'),'vac_cu':sel(o815,'cauldron')})
for w in ASN:data[w]=sel(new,w)
for w in sorted({r['who'] for r in o776}):
    if w not in data and len(sel(o776,w))>=15: data[w]=sel(o776,w)
ctl=sel(o776,['mage','ranger']); mg=sel(o776,'mage')
data['SAT']=sum((data[w] for w in ASN),[]); data['DUOCSI']=data['flask']+data['bubbler']+data['cauldron']
def cells(rs):
    d=collections.defaultdict(list)
    for r in rs: d[(r['region'],r['s'])].append(r)
    return d
def metrics(W,C,M,key):
    "W,C,M: dict region -> list of runs (đã lấy mẫu)"
    allW=[r for g in REG for r in W[g]];allC=[r for g in REG for r in C[g]];allM=[r for g in REG for r in M[g]]
    f=lambda r:r[key]
    A=med(map(f,allW))/med(map(f,allC if key=='t' else allM))
    Cg=[med(map(f,W[g]))/med(map(f,(C if key=='t' else M)[g])) for g in REG]
    out={'A gộp mọi lượt':A,'C trung vị 5 vùng':med(Cg),'G TB nhân 5 vùng':math.exp(st.mean(map(math.log,Cg)))}
    if key=='t': out['S tổng giờ 5 vùng']=sum(st.mean(map(f,W[g])) for g in REG)/sum(st.mean(map(f,C[g])) for g in REG)
    else:
        dpsT=lambda X:sum(st.mean([r['dealt'] for r in X[g]]) for g in REG)/sum(st.mean([r['t'] for r in X[g]]) for g in REG)
        out['S tổng ST ÷ tổng giờ']=dpsT(W)/dpsT(M)
    return out
import random
def boot(rs,key,N=4000):
    rng=random.Random(884)
    by={g:{s:[r for r in rs if r['region']==g and r['s']==s] for s in (1,2,3)} for g in REG}
    C={g:{s:[r for r in ctl if r['region']==g and r['s']==s] for s in (1,2,3)} for g in REG}
    M={g:{s:[r for r in mg if r['region']==g and r['s']==s] for s in (1,2,3)} for g in REG}
    res=collections.defaultdict(list)
    for _ in range(N):
        pick={g:[rng.choice((1,2,3)) for i in range(3)] for g in REG}  # cùng seed cho nghề và đối chứng (cùng bản đồ)
        S_=lambda X:{g:sum((X[g][s] for s in pick[g]),[]) for g in REG}
        for k,v in metrics(S_(by),S_(C),S_(M),key).items(): res[k].append(v)
    point=metrics({g:sum(by[g].values(),[]) for g in REG},{g:sum(C[g].values(),[]) for g in REG},{g:sum(M[g].values(),[]) for g in REG},key)
    return point,res
q=lambda v,p:sorted(v)[int(p*(len(v)-1))]
for key,lab,lim in (('t','GIỜ so đối chứng (%)',1.25),('dps','DPS % Pháp sư',1.00)):
    print('\n==',lab)
    widths=collections.defaultdict(list); flips=collections.defaultdict(list)
    for w,rs in data.items():
        p,res=boot(rs,key); row=[]
        for k,v in res.items():
            lo,hi=q(v,.05),q(v,.95)
            if key=='t': ok=lambda x:abs(x-1)<=.25; fmt=lambda x:f"{100*(x-1):+.0f}"
            else: ok=lambda x:x<=1.0; fmt=lambda x:f"{100*x:.0f}"
            flip=sum(ok(x)!=ok(p[k]) for x in v)/len(v)
            if w not in('SAT','DUOCSI','vac_cu'): widths[k].append(100*(hi-lo)); flips[k].append(100*flip)
            row.append(f"{k.split()[0]} {fmt(p[k])} [{fmt(lo)};{fmt(hi)}] lật {100*flip:.0f}%")
        print(f"{w:9}",' | '.join(row))
    for k in widths: print(f"TRUNG BÌNH {k}: rộng 90% = {st.mean(widths[k]):.1f} điểm, lật kết luận = {st.mean(flips[k]):.1f}%  (n vũ khí={len(widths[k])})")
print('\n== cùng chiều giờ thật (Vạc cũ -> mới)')
for key in ('t','dps'):
    for w in ['vac_cu','cauldron']:
        p,_=boot(data[w],key,1); print(key,w,{k.split()[0]:round(100*v,1) for k,v in p.items()},'tổng giờ',round(sum(r['t'] for r in data[w])/1000))
p=[(r['region'],r['s']) for r in data['cauldron']]
o={(r['region'],r['s']):r for r in data['vac_cu']}
print('so cặp Vạc giờ',med([r['t']/o[(r['region'],r['s'])]['t'] for r in data['cauldron']]),sum(r['t'] for r in data['cauldron'])/sum(r['t'] for r in data['vac_cu']))

# ---- q1c.py ----
def dA(a,m): return 100*med([r['dps'] for r in a])/med([r['dps'] for r in m])
def dS(a,m):
    T=lambda X:sum(st.mean([r['dealt'] for r in sel(X,list({r['who'] for r in X}),g)]) for g in REG)/sum(st.mean([r['t'] for r in sel(X,list({r['who'] for r in X}),g)]) for g in REG)
    return 100*T(a)/T(m)
mg=sel(o776,'mage')
print('cong cu: mage chrom/headless  A',round(dA(sel(k610,'mage'),mg)),'S',round(dS(sel(k610,'mage'),mg)))
for w in ASN+['SAT']:
    ws=ASN if w=='SAT' else [w]
    before=sel(k634,ws,None)+[] ; before=[r for r in before if r['region']!='forest']+sel(o815,ws,'forest')
    after=sel(new,ws)
    cm=sel(k610,'mage'); mixm=[r for r in cm if r['region']!='forest']+sel(o776,'mage','forest')
    print(w,'TRUOC(K634+Rung) A',round(dA(before,mg)),'S(doi chung headless)',round(dS(before,mg)),'S(doi chung cung cong cu)',round(dS(before,mixm)),'| SAU A',round(dA(after,mg)),'S',round(dS(after,mg)))
print('\nty trong chieu (%) tu K881, s1-s3 (khong chiu damageMul)')
for w in ASN:
    row=[]
    for g in REG:
        a=sel(new,w,g); row.append(f"{g[:4]} {100*sum(r['by']['skill']+r['by']['poison'] for r in a)/sum(r['dealt'] for r in a):.0f}")
    a=sel(new,w); print(w,row,'gop',round(100*sum(r['by']['skill'] for r in a)/sum(r['dealt'] for r in a)))
print('\nVac Dam cu -> moi')
for lab,rs in (('cu',sel(o815,'cauldron','mist_swamp')),('moi',sel(new,'cauldron','mist_swamp'))):
    for r in sorted(rs,key=lambda r:r['s']):
        print(lab,r['s'],'t',round(r['t']/1000),'vung',r['attacks'],'hut',r.get('whiffs'),'/',r.get('swings'),'ko vung',round(r['t']/1000-r['attacks']*.52),'dealt',r['dealt'],'kills',r.get('kills'),r.get('alive0'),r['why'],'taken',r['taken'],'potion',r['potions'],'casts',r['casts'],'maxStill',r.get('maxStill'),'near',r.get('nearTiles'),'around3',r.get('around3'),'lowMana',r.get('lowManaPct'),'downs',len(r['downs']))
for w in ['flask','mage','ranger']:
    rs=sel(o815 if w=='flask' else o776,w,'mist_swamp'); print(w,[(r['s'],round(r['t']/1000),r['why'],r.get('kills'),r.get('alive0')) for r in rs])

# ---- tach nguon (6 luot K884) ----
tot=collections.Counter()
for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src-6luot.jsonl')):
    r=json.loads(line)
    b=[x for x in new if x['who']==r['who'] and x['region']==r['region'] and x['s']==1][0]
    T=r['t']/1000;D=r['dealt'];basic=sum(v['dmg'] for k,v in r['src'].items() if k in('vung_nhat1','nhat_2_3','xe_vung','dan_thuong'))
    print(f"{r['who']:8} {r['region'][:4]} trùng K881: t {r['t']==b['t']} dealt {D==b['dealt']} | dps {r['dps']:.1f} đòn thường {100*basic/D:.0f}% chiêu {100*(1-basic/D):.0f}% | hiểm cộng {100*sum(v['bsBonus'] for v in r['src'].values())/D:.0f}% chí cộng {100*sum(v['critBonus'] for v in r['src'].values())/D:.0f}% dư máu {100*sum(v['over'] for v in r['src'].values())/D:.0f}% | crit×{r['critMul']:.2f} hiểm×{r['backstabMul']}")
    print('          '+' · '.join(f"{k} {100*v['dmg']/D:.0f}% (n={v['n']}, hiểm {v['bs']})" for k,v in sorted(r['src'].items(),key=lambda x:-x[1]['dmg'])))
