from jeu25 import *
import sys
R=open('/home/claude/tests/robot25.js').read()
run(sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[4:]],int(sys.argv[3]),avant='()=>{'+R+';window.DIEU=1;}',port=int(__import__('os').environ.get('PORT','8791')))
