#!/bin/bash
# file d'attente unique : une ligne de attente.txt = une commande ; on la retire, on l'exécute, on recommence
cd /home/claude/b26
while true; do
  l=$(head -1 attente.txt 2>/dev/null); if [ -z "$l" ]; then sleep 4; [ -f arret ] && exit; continue; fi
  sed -i 1d attente.txt; set -- $l
  if [ "$1" = cuire ]; then nice -n 10 /home/claude/bpyenv/bin/python cuire.py $2 $3 $4 > cuit/$2.log 2>&1 || echo "ECHEC $2" >> cuit/lot2.txt; grep -hE "CUIT|Error" cuit/$2.log >> cuit/lot2.txt; nice -n 10 python3 ranger.py $2 >> cuit/file.log 2>&1
  else nice -n 5 bash -c "$l" >> cuit/lot2.txt 2>&1; fi
done
