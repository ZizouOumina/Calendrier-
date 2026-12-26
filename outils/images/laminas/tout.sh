#!/bin/bash
# outils/tout.sh [ids...] : construit les planches en 4 morceaux puis réunit
cd $S/images; python3 outils/spec.py > lam/spec.json || exit 1
ids=("$@"); [ ${#ids[@]} = 0 ] && ids=($(python3 -c "import json;print(*json.load(open('lam/spec.json')))"))
for k in 0 1 2 3; do part=(); for i in "${!ids[@]}"; do [ $((i % 4)) = $k ] && part+=("${ids[$i]}"); done
 [ ${#part[@]} -gt 0 ] && (rm -f lam/d$k.json; python3 -I outils/lamina.py lam/spec.json lam lam/i lam/d$k.json "${part[@]}" 2>&1) & done; wait
python3 - <<'P'
import json,glob,os
A={x['id']:x for x in (json.load(open('lam/d.json')) if os.path.exists('lam/d.json') else [])}
for f in glob.glob('lam/d[0-3].json'):
    for x in json.load(open(f)): A[x['id']]=x
    os.remove(f)
o=list(json.load(open('lam/spec.json'))); json.dump([A[i] for i in o if i in A],open('lam/d.json','w'),ensure_ascii=False)
print(len(A),'planches,',sum(len(x['pts']) for x in A.values()),'structures')
P
