// Confere a conta do simulador com exemplos feitos à mão. Uso: node teste.js
const C = require('./calculo.js');
const perto = (a, b) => Math.abs(a - b) < 0.005;
let ok = true;
function confere(nome, r, esperado) {
  for (const [ano, v] of Object.entries(esperado)) {
    const a = r.anos.find(x => x.ano == ano).anual;
    const bate = perto(a, v);
    ok = ok && bate;
    console.log(`${bate ? 'OK ' : 'ERRO'} ${nome} ${ano}: simulador ${a.toFixed(2)} | à mão ${v.toFixed(2)}`);
  }
}
// 1) 2 residenciais, R$ 5.000/mês -> R$ 60 mil/ano, até 3 imóveis: não paga
let r = C.simular({ qRes: 2, vRes: 5000, qCom: 0, vCom: 0, aliqCheia: 0.28 });
console.log(r.situacao.titulo); confere('Ex1', r, { 2027: 0, 2033: 0 });
// 2) 5 residenciais, R$ 25.000/mês -> R$ 300 mil/ano, 28%
//    base = (25000 - 5*600) * 12 = 264.000
//    2027: 264000 * 0,113 * 0,3 = 8.949,60
//    2029: CBS 11,3% + 10% * (28% - 11,3%) = 12,97% -> 264000 * 0,1297 * 0,3 = 10.272,24
//    2033: 264000 * 0,28 * 0,3 = 22.176,00
r = C.simular({ qRes: 5, vRes: 25000, qCom: 0, vCom: 0, aliqCheia: 0.28 });
console.log(r.situacao.titulo); confere('Ex2', r, { 2026: 0, 2027: 8949.60, 2029: 10272.24, 2033: 22176.00 });
// 3) 4 comerciais, R$ 21.000/mês -> R$ 252 mil/ano, 26,5%, sem redutor
//    base = 252.000; 2033: 252000 * 0,265 * 0,3 = 20.034,00; 2028: 252000 * 0,113 * 0,3 = 8.542,80
r = C.simular({ qRes: 0, vRes: 0, qCom: 4, vCom: 21000, aliqCheia: 0.265 });
console.log(r.situacao.titulo); confere('Ex3', r, { 2028: 8542.80, 2033: 20034.00 });
// 4) 4 imóveis mas R$ 19.000/mês (228 mil): não paga
r = C.simular({ qRes: 4, vRes: 19000, qCom: 0, vCom: 0, aliqCheia: 0.28 });
console.log(r.situacao.titulo); confere('Ex4', r, { 2033: 0 });
console.log(ok ? '\nTODOS OK' : '\nHÁ ERROS'); process.exit(ok ? 0 : 1);
