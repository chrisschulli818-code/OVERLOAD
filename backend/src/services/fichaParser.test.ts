import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ExtracaoFalhouError, extrairFichaDeTreino } from './fichaParser.service';

const texto = readFileSync(`${__dirname}/__fixtures__/heavy-duty.txt`, 'utf8');
const { dias } = extrairFichaDeTreino(texto);

assert.deepEqual(dias.map((d) => d.dia_semana), ['Segunda', 'Terça', 'Quarta', 'Sexta', 'Sábado']);
assert.deepEqual(dias.map((d) => d.exercicios.length), [5, 6, 6, 5, 6]);
assert.deepEqual(dias.map((d) => d.nome_treino), [
  'Costas I — Isolado',
  'Peito + Ombros',
  'Pernas Completo',
  'Costas II — Isolado',
  'Estímulo Extra de Deltoide Lateral + Braços Completos',
]);
assert.deepEqual(dias[0].exercicios[0], {
  nome: 'Remada Máquina Articulada (Pronada Aberta, Peito Apoiado)',
  series: 1,
  repeticoes: 8,
  peso: null,
  grupo_muscular: 'COSTAS',
});
assert.equal(dias[1].exercicios[5].repeticoes, 10); // "8 - 10"
assert.equal(dias[2].exercicios[5].repeticoes, 12); // "8 - 12"
assert.ok(dias.flatMap((d) => d.exercicios).every((e) => e.grupo_muscular !== null));
assert.throws(() => extrairFichaDeTreino('Treino A\nSupino 3x10'), ExtracaoFalhouError);

console.log('fichaParser ok');
