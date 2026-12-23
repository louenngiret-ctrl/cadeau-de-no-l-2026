"""comme gros.py, avec le robot de combat et de visée"""
import sys,os; from jeu25 import run
run(sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[5:]],int(sys.argv[4]),larg=int(sys.argv[3]),avant='()=>{'+open('/home/claude/tests/robot25.js').read()+';window.DIEU=1;}',port=int(os.environ.get('PORT','8790')))
