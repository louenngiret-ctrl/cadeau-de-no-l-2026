"""gros.py scene sortie largeur colonnes t… : comme jeu25 en plus grand"""
import sys,os; from jeu25 import run
run(sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[5:]],int(sys.argv[4]),larg=int(sys.argv[3]),q=.7,port=int(os.environ.get('PORT','8790')),avant=os.environ.get('AVANT',''))
