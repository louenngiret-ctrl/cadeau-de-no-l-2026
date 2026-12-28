"""Les tranches cachées des battants (fermés pendant le calcul, donc noires) reçoivent la lumière moyenne de leur battant. usage : tranches.py lieu groupe…"""
import numpy as np,sys
f=f'/home/claude/b26/cuit/{sys.argv[1]}.npz'; Z=dict(np.load(f))
for g in sys.argv[2:]:
    K=[k for k in range(3) if f'A|{g}|{k}' in Z]; T=sum(np.nan_to_num(Z[f'A|{g}|{k}']) for k in K); q=T[T>0]; s=.012*np.percentile(q,65); m=T<s
    for k in K: a=np.nan_to_num(Z[f'A|{g}|{k}']); b=a[~m]; a[m]=.42*np.median(b); Z[f'A|{g}|{k}']=a
    print(g,'texels repris',round(float(m.mean()),2))
np.savez(f,**Z)
