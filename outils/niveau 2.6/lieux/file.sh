#!/bin/bash
# file d'attente des calculs de lumière : file.sh "lieu module spp" … ; protégée si la mémoire manque
cd /home/claude/b26
for a in "$@"; do set -- $a; nice -n 10 /home/claude/bpyenv/bin/python cuire.py $1 $2 $3 > cuit/$1.log 2>&1; grep -E "CUIT|Error" cuit/$1.log || echo "RATÉ $1"; nice -n 10 python3 ranger.py $1 >> cuit/file.log 2>&1; done
