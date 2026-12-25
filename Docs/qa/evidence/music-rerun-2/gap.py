import sys, json, numpy as np
sys.path.insert(0,'/tmp/anna-qa'); from an import pcm
name=sys.argv[1]; d=json.load(open(f'/Users/harry/IdeaProjects/MazeGame/.claude/worktrees/agent-af3c26cd1b642290f/Docs/qa/evidence/music-rerun-2/{name}_crossfade.json'))
x,sr=pcm(f'/Users/harry/IdeaProjects/MazeGame/.claude/worktrees/agent-af3c26cd1b642290f/Docs/qa/evidence/music-rerun-2/{name}_crossfade.webm')
hop=0.01; n=int(sr*hop); m=len(x)//n; e=np.sqrt((x[:m*n].reshape(m,n)**2).mean(1))
t0=d['steps'][0]['ctxT']  # ctx time at day call ~ rec start approx
tn=[s for s in d['steps'] if s['label']=='night'][0]['ctxT']
print('rec len',len(x)/sr,'night call ctxT',tn)
sched=d['sched']; ts=sorted(s[0] for s in sched if s[0]>0); first=ts[0]
print('first sched',first)
# silent runs (<0.15*median) >=50ms
med=np.median(e[e>0]); thr=med*0.15
runs=[];i=0
while i<m:
    if e[i]<thr:
        j=i
        while j<m and e[j]<thr: j+=1
        if (j-i)*hop>=0.05: runs.append((round(i*hop,2),round((j-i)*hop,2)))
        i=j
    else: i+=1
print('median',med,'quiet runs (t_rec,len):',runs)
# map rec t -> ctx t: rec starts at ~first-? ; use night call offset: rec t = ctx - ctx_rec_start; estimate ctx_rec_start=t0-? 
print('call day ctxT',t0)
# onset gaps in sched around crossfade window [tn, tn+8]
w=[s for s in sched if tn-1<=s[0]<=tn+12 and s[0]>0]
ws=sorted(set(round(s[0],3) for s in w)); g=[(ws[i],round(ws[i+1]-ws[i],3)) for i in range(len(ws)-1) if ws[i+1]-ws[i]>0.3]
print('sched gaps>0.3s in window (start,len):',g)
late=[s for s in sched]
print('--- alignment')
allt=sorted(set(round(s[0],3) for s in sched if s[0]>0))
gaps=[(allt[i],allt[i+1]) for i in range(len(allt)-1) if allt[i+1]-allt[i]>0.3]
print('all sched gaps>0.3 (ctx start,len):',[(a,round(b-a,2)) for a,b in gaps if a>22.5][:30])
best=None
for off in np.arange(2.0,3.0,0.01):
    sc=sum(min(abs(a-(r+off)) for a,b in gaps) for r,l in runs if r>22)
    if best is None or sc<best[0]: best=(sc,off)
print('offset',best)
off=best[1]
for r,l in runs: 
    a=min(gaps,key=lambda g:abs(g[0]-(r+off)))
    print('quiet rec',r,l,'ctx',round(r+off,2),'nearest sched gap start',a[0],'len',round(a[1]-a[0],2),'d',round(a[0]-(r+off),2))
