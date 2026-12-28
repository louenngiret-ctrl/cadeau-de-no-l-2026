import numpy as np,json,sys
Z=np.load('/home/claude/b26/cuit/%s.npz'%sys.argv[1],allow_pickle=False); I=json.loads(str(Z['info']))
for g,A in I['objets'].items():
    c=sum(Z[f'O|{g}|{k}'] for k in range(3) if f'O|{g}|{k}' in Z); v=Z[f'GO|{g}|v']; p=Z[f'GO|{g}|p']; n=Z[f'GO|{g}|n']; mi=Z[f'GO|{g}|mi']; t=c[v].reshape(-1,3).max(1)<2e-3; P=p.reshape(-1,3,3).mean(1); a=np.linalg.norm(np.cross(p.reshape(-1,3,3)[:,1]-p.reshape(-1,3,3)[:,0],p.reshape(-1,3,3)[:,2]-p.reshape(-1,3,3)[:,0]),axis=1)/2
    if t.sum()==0: continue
    for m in np.unique(mi[t]):
        q=t&(mi==m)
        if a[q].sum()<.06: continue
        b=P[q]; print('objets',g or '-',A['mats'][m]['tex'],'aire noire %.2f/%.2f'%(a[q].sum(),a[mi==m].sum()),b.min(0).round(2),b.max(0).round(2),'n',n.reshape(-1,3,3)[q].mean((0,1)).round(2))
for g,A in I['archi'].items():
    im=sum(Z[f'A|{g}|{k}'] for k in range(3) if f'A|{g}|{k}' in Z); px=A['px']; w=Z[f'GA|{g}|w'].reshape(-1,3,2).mean(1); p=Z[f'GA|{g}|p'].reshape(-1,3,3); mi=Z[f'GA|{g}|mi']; val=im[np.clip((w[:,1]*px).astype(int),0,px-1),np.clip((w[:,0]*px).astype(int),0,px-1)]; t=val<2e-3; a=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)/2; n=Z[f'GA|{g}|n'].reshape(-1,3,3).mean(1)
    for m in np.unique(mi[t]):
        q=t&(mi==m)
        if a[q].sum()<.12: continue
        b=p[q].mean(1); print('archi',g or '-',A['mats'][m]['tuile'],'aire noire %.2f/%.2f'%(a[q].sum(),a[mi==m].sum()),b.min(0).round(2),b.max(0).round(2),'n',n[q].mean(0).round(2))
