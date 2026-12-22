global.window={}; require('/home/claude/cadeau-de-no-l-2026/niveaux/2.5 Le miroir de la Lune/echecs.js'); const E=window.ECHECS,n=E.numero; const ok=(a,m)=>{console.log(a?'ok ':'ECHEC ',m);if(!a)process.exitCode=1;};
const play=(P,s)=>{for(const c of s.split(' ')){const k=P.coups(n(c.slice(0,2))).find(k=>k.vers===n(c.slice(2,4)));if(!k){console.log('illegal',c);process.exitCode=1;return;}P.jouer(k,c[4]?{d:'dame',c:'cavalier',t:'tour',f:'fou'}[c[4]]:undefined);}};
// perft : nombre de positions atteintes, valeurs de référence connues
function clone(P){const Q=E.partie({pieces:[],trait:P.trait});return Object.assign(Q,{cases:P.cases.slice(),roques:P.roques.map(r=>r.slice()),passant:P.passant,demi:0,etat:'jeu',vues:{}});}
function perft(P,d){if(!d)return 1;let t=0;for(const k of P.tous())for(const pr of k.promotion?['dame','tour','fou','cavalier']:[undefined]){const Q=clone(P);Q.jouer(k,pr);Q.etat='jeu';t+=perft(Q,d-1);}return t;}
let P=E.partie(); ok(perft(P,1)===20,'perft 1 = 20'); ok(perft(P,2)===400,'perft 2 = 400'); ok(perft(P,3)===8902,'perft 3 = 8902');
const FEN=(s,trait,roques,pa)=>{const L=[];let i=0;const T={p:'pion',r:'tour',n:'cavalier',b:'fou',q:'dame',k:'roi'};for(const ch of s)if(ch==='/')continue;else if(/\d/.test(ch))i+=+ch;else{L.push([i,T[ch.toLowerCase()],ch===ch.toLowerCase()?1:0]);i++;}return E.partie({pieces:L,trait,roques,passant:pa});};
P=FEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R',0,[[true,true],[true,true]]); ok(perft(P,1)===48,'kiwipete 1 = 48'); ok(perft(P,2)===2039,'kiwipete 2 = 2039'); ok(perft(P,3)===97862,'kiwipete 3 = 97862');
P=FEN('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8',0); ok(perft(P,3)===2812,'position 3 = 2812'); ok(perft(P,4)===43238,'position 3 (4) = 43238');
P=FEN('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1',0,[[false,false],[true,true]]); ok(perft(P,1)===6,'position 4 = 6'); ok(perft(P,2)===264,'position 4 (2) = 264'); ok(perft(P,3)===9467,'position 4 (3) = 9467');
P=E.partie(); play(P,'e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'); ok(P.etat==='mat'&&P.trait===1,'mat du berger');
P=E.partie(); play(P,'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6'); ok(P.etat==='pat','pat');
P=E.partie(); play(P,'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'); ok(P.etat==='nulle'&&P.raison==='repetition','triple repetition');
P=FEN('8/8/4k3/8/8/3K4/8/6b1',0); ok(P.etat==='nulle','materiel insuffisant'); P=FEN('8/P7/4k3/8/8/3K4/8/8',0); play(P,'a7a8c'); ok(P.cases[0].t==='cavalier','sous-promotion');
