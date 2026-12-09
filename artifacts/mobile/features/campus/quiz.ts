export type Lang = 'fr' | 'en';
export type Bilingual = Record<Lang, string>;
export type Question = { id: string; storyId: string; prompt: Bilingual; choices: readonly { id: string; label: Bilingual }[]; correct: string; explanation: Bilingual };
const tr = (fr: string, en: string): Bilingual => ({ fr, en });
function q(id: string, storyId: string, prompt: Bilingual, labels: readonly Bilingual[], explanation: Bilingual): Question {
  return { id, storyId, prompt, choices: labels.map((label, i) => ({ id: String(i), label })), correct: '0', explanation };
}
// Questions based on the existing local culture catalogue (data/culture.ts).
export const QUESTIONS: readonly Question[] = [
  q('makossa','c1',tr('Dans quelle ville le makossa s’est-il développé ?', 'In which city did makossa develop?'),[tr('Douala','Douala'),tr('Foumban','Foumban'),tr('Kribi','Kribi'),tr('Bafoussam','Bafoussam')],tr('Le makossa est une musique urbaine développée à Douala.', 'Makossa is an urban music developed in Douala.')),
  q('bikutsi','c2',tr('À quelles communautés le bikutsi est-il associé ?', 'Which communities is bikutsi associated with?'),[tr('Beti','Beti'),tr('Bamoun','Bamum'),tr('Sawa','Sawa'),tr('Baleng','Baleng')],tr('Le bikutsi est un rythme et une danse des communautés beti.', 'Bikutsi is a rhythm and dance of Beti communities.')),
  q('nguon','c4',tr('Quel événement est associé aux rituels de gouvernance bamoun ?', 'Which event is associated with Bamum governance rituals?'),[tr('Nguon','Nguon'),tr('Ngondo','Ngondo'),tr('Nyang Nyang','Nyang Nyang'),tr('Course de l’Espoir','Race of Hope')],tr('Le Nguon permet à la communauté bamoun de dialoguer avec le Mfon.', 'Nguon enables the Bamum community to dialogue with the Mfon.')),
  q('mvet','c6',tr('Quel instrument est aussi associé à une tradition orale épique fang-bulu-beti ?', 'Which instrument is also associated with a Fang-Bulu-Beti oral epic tradition?'),[tr('Mvet','Mvet'),tr('Makossa','Makossa'),tr('Bikutsi','Bikutsi'),tr('Ndop','Ndop')],tr('Le mvet désigne un cordophone et une littérature orale épique.', 'Mvet names both a chordophone and an epic oral literature.')),
  q('assiko','c7',tr('Quelle danse est notamment associée aux communautés bassa ?', 'Which dance is especially associated with Bassa communities?'),[tr('Assiko','Assiko'),tr('Bikutsi','Bikutsi'),tr('Nguon','Nguon'),tr('Ngondo','Ngondo')],tr('L’assiko se distingue notamment par son jeu rapide de guitare.', 'Assiko is known in particular for its fast guitar patterns.')),
  q('ngondo','c8',tr('Quel événement sawa est célébré autour du Wouri ?', 'Which Sawa event is celebrated around the Wouri?'),[tr('Ngondo','Ngondo'),tr('Nguon','Nguon'),tr('Nyang Nyang','Nyang Nyang'),tr('Course de l’Espoir','Race of Hope')],tr('Le Ngondo associe fêtes et consultation rituelle des oracles de l’eau.', 'Ngondo combines festivities and ritual consultation of water oracles.')),
  q('nyang','c9',tr('Dans quelle ville se déroule le festival Nyang Nyang présenté dans le catalogue ?', 'In which city is the Nyang Nyang festival in the catalogue held?'),[tr('Bafoussam','Bafoussam'),tr('Douala','Douala'),tr('Buea','Buea'),tr('Foumban','Foumban')],tr('Le Nyang Nyang met en valeur la culture Baleng à Bafoussam.', 'Nyang Nyang celebrates Baleng culture in Bafoussam.')),
  q('race','c10',tr('Quel relief accueille la Course de l’Espoir ?', 'Which mountain hosts the Race of Hope?'),[tr('Mont Cameroun','Mount Cameroon'),tr('Monts Mandara','Mandara Mountains'),tr('Monts Bamboutos','Bamboutos Mountains'),tr('Mont Oku','Mount Oku')],tr('La course se déroule sur les pentes du mont Cameroun.', 'The race takes place on the slopes of Mount Cameroon.')),
  q('script','c11',tr('Qui a conçu l’écriture bamoun ?', 'Who devised the Bamum script?'),[tr('Ibrahim Njoya','Ibrahim Njoya'),tr('Un artiste sawa anonyme','An unnamed Sawa artist'),tr('Un guide du mont Cameroun','A Mount Cameroon guide'),tr('Un musicien de makossa','A makossa musician')],tr('Le roi Ibrahim Njoya conçut l’écriture à la fin du XIXe siècle.', 'King Ibrahim Njoya devised the script in the late nineteenth century.')),
  q('palace','c12',tr('Où se trouve le palais royal bamoun présenté dans le catalogue ?', 'Where is the Bamum royal palace featured in the catalogue?'),[tr('Foumban','Foumban'),tr('Buea','Buea'),tr('Kribi','Kribi'),tr('Douala','Douala')],tr('Le palais royal de Foumban abrite un musée consacré à l’histoire et aux arts du royaume.', 'Foumban Royal Palace houses a museum dedicated to the kingdom’s history and arts.')),
];
export const PASS_MARK = 4; // provisional, to be confirmed by the school
export const RETRY_MS = 24 * 60 * 60 * 1000;
export type QuizResult = { score: number; at: number };
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const output = [...items];
  for (let i = output.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [output[i], output[j]] = [output[j], output[i]]; }
  return output;
}
export function makeQuiz(random = Math.random): Question[] {
  return shuffle(QUESTIONS, random).slice(0, 5).map(q => ({ ...q, choices: shuffle(q.choices, random) }));
}
export function scoreQuiz(questions: readonly Question[], answers: Record<string,string>): number {
  return questions.reduce((n,q) => n + Number(answers[q.id] === q.correct),0);
}
export function parseResult(raw: string | null): QuizResult | null {
  if (!raw) return null;
  try { const r = JSON.parse(raw); return r && Number.isInteger(r.score) && r.score >= 0 && r.score <= 5 && Number.isFinite(r.at) && r.at > 0 && r.at <= Date.now() ? {score:r.score,at:r.at} : null; } catch { return null; }
}
export function retryRemaining(result: QuizResult | null, now = Date.now()): number {
  return result && result.score < PASS_MARK ? Math.max(0, result.at + RETRY_MS - now) : 0;
}
export function isValidContact(value: string): boolean {
  const v = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || (/^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g,'').length >= 8 && v.replace(/\D/g,'').length <= 15);
}
