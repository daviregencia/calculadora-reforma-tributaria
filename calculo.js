/* Regras da simulação (LC 214/2025, texto atualizado pela LC 227/2026). Conferidas em 24/11/2026.
   Fica num arquivo separado para dar para testar a conta fora do navegador (node teste.js). */
(function (raiz) {
  var LIMITE = 240000;          // art. 251, § 1º, I, "a" (valor da lei, sem correção pelo IPCA)
  var LIMITE_ANO = 288000;      // art. 251, § 2º, II (20% acima do limite)
  var MIN_IMOVEIS = 3;          // art. 251, § 1º, I, "b": mais de 3 imóveis distintos
  var REDUTOR = 600;            // art. 260: R$ 600 por mês por imóvel residencial
  var FATOR_LOCACAO = 0.30;     // art. 261, parágrafo único: alíquotas reduzidas em 70%
  var CBS_2027 = 0.113;         // TCU, 28/10/2026 (ainda depende de resolução do Senado)
  var IBS_2027 = 0.001;         // art. 344 / 2027 e 2028
  var FRACAO_IBS = { 2029: 0.1, 2030: 0.2, 2031: 0.3, 2032: 0.4 }; // EC 132/2023 (aproximação)

  function brl(v) {
    return (Math.round(v * 100) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function simular(e) {
    var qRes = e.qRes || 0, qCom = e.qCom || 0, vRes = e.vRes || 0, vCom = e.vCom || 0;
    var aliqCheia = e.aliqCheia;
    var imoveis = qRes + qCom;
    var receitaAnual = (vRes + vCom) * 12;

    var passaReceita = receitaAnual > LIMITE;
    var passaImoveis = imoveis > MIN_IMOVEIS;
    var contribuinte = passaReceita && passaImoveis;
    var duvida = !contribuinte && receitaAnual > LIMITE_ANO && imoveis > 0; // até 3 imóveis e acima de R$ 288 mil
    var calcula = contribuinte || duvida;

    var situacao;
    if (!imoveis && !receitaAnual) {
      situacao = { tipo: 'livre', titulo: 'Comece informando seus imóveis', texto: 'A conta considera as regras da LC 214/2025 para pessoa física.' };
    } else if (contribuinte && receitaAnual > LIMITE_ANO) {
      situacao = { tipo: 'paga', titulo: 'Você passa a pagar IBS e CBS sobre o aluguel',
        texto: 'Mais de 3 imóveis e receita acima de R$ 288 mil: a cobrança começa já no ano em que esse valor for passado (a partir de 2027, quando a cobrança é para valer).' };
    } else if (contribuinte) {
      situacao = { tipo: 'paga', titulo: 'Você passa a pagar IBS e CBS sobre o aluguel',
        texto: 'Mais de 3 imóveis e receita acima de R$ 240 mil: a cobrança vale a partir do ano seguinte ao ano em que isso acontecer.' };
    } else if (duvida) {
      situacao = { tipo: 'atencao', titulo: 'Caso que precisa de análise',
        texto: 'Você tem até 3 imóveis, mas a receita passa de R$ 288 mil. A lei não deixa claro se a cobrança no mesmo ano vale nesse caso. Os valores abaixo mostram o pior cenário.' };
    } else {
      var motivo = !passaImoveis && !passaReceita ? 'Você tem até 3 imóveis e receita de até R$ 240 mil por ano.'
        : !passaImoveis ? 'Você tem até 3 imóveis alugados. A lei só cobra de quem tem mais de 3.'
        : 'Sua receita com aluguel é de até R$ 240 mil por ano.';
      situacao = { tipo: 'livre', titulo: 'Pelas regras de hoje, você não paga IBS/CBS',
        texto: motivo + ' Vale acompanhar: se a carteira crescer, a situação muda.' };
    }

    var baseRes = Math.max(0, vRes - REDUTOR * qRes); // aproximação: redutor aplicado sobre a soma
    var baseAnual = calcula ? (baseRes + vCom) * 12 : 0;

    var anos = [];
    for (var ano = 2026; ano <= 2033; ano++) {
      var cheia, obs = '';
      if (ano === 2026) { cheia = 0; obs = 'teste, sem recolhimento'; }
      else if (ano <= 2028) { cheia = (CBS_2027 - 0.001) + IBS_2027; obs = ano === 2027 ? 'CBS começa' : ''; }
      else if (ano <= 2032) { cheia = CBS_2027 + FRACAO_IBS[ano] * Math.max(0, aliqCheia - CBS_2027); obs = 'IBS subindo'; }
      else { cheia = aliqCheia; obs = 'alíquota cheia'; }
      var aliqLocacao = cheia * FATOR_LOCACAO;
      anos.push({ ano: ano, obs: obs, aliqCheiaAno: cheia, aliqLocacao: aliqLocacao, anual: baseAnual * aliqLocacao });
    }

    return { qRes: qRes, qCom: qCom, vRes: vRes, vCom: vCom, imoveis: imoveis, receitaAnual: receitaAnual,
      contribuinte: contribuinte, duvida: duvida, situacao: situacao, baseRes: calcula ? baseRes : 0,
      baseAnual: baseAnual, aliqCheia: aliqCheia, anos: anos };
  }

  var Calc = { simular: simular, brl: brl, LIMITE: LIMITE, CBS_2027: CBS_2027 };
  if (typeof module !== 'undefined') module.exports = Calc; else raiz.Calc = Calc;
})(this);
