// Regras de nomes em português para a saudação e para "Dr." / "Dra.".

const PARTICLES = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'di', 'del', 'van', 'von'])

// Primeiros nomes que costumam formar nome composto (Maria Eduarda, João Pedro…)
const COMPOUND_FIRST = new Set([
  'maria', 'ana', 'joao', 'jose', 'luiz', 'luis', 'pedro', 'paulo', 'carlos', 'antonio',
  'francisco', 'joana', 'luiza', 'luisa', 'marco', 'marcos', 'vitor', 'victor', 'rosa',
  'lucas', 'gabriel', 'miguel', 'rafael', 'davi', 'anna', 'julia', 'clara', 'helena',
])

// Segundos nomes comuns. Só formam nome composto se aparecerem aqui,
// assim "Maria Silva" vira "Maria" e não "Maria Silva".
const COMMON_GIVEN = new Set([
  'eduarda', 'eduardo', 'clara', 'julia', 'luiza', 'luisa', 'fernanda', 'fernando', 'cecilia',
  'alice', 'vitoria', 'victoria', 'helena', 'sofia', 'beatriz', 'carolina', 'gabriela', 'isabel',
  'isabela', 'isabella', 'laura', 'leticia', 'lucia', 'luana', 'paula', 'rita', 'teresa', 'tereza',
  'aparecida', 'de lourdes', 'das gracas', 'jose', 'joao', 'pedro', 'paulo', 'carlos', 'antonio',
  'antonia', 'francisco', 'francisca', 'henrique', 'gabriel', 'guilherme', 'lucas', 'luiz', 'luis',
  'miguel', 'rafael', 'ricardo', 'roberto', 'vitor', 'victor', 'augusto', 'otavio', 'felipe',
  'arthur', 'artur', 'emanuel', 'manuel', 'manoel', 'mateus', 'matheus', 'marcelo', 'eduardo',
  'cristina', 'regina', 'luciana', 'mariana', 'marta', 'heloisa', 'flor', 'elena', 'silvia',
])

// Nomes femininos que não terminam em "a"
const FEMALE_EXCEPTIONS = new Set([
  'alice', 'beatriz', 'carmen', 'raquel', 'isabel', 'ingrid', 'ruth', 'rute', 'miriam', 'esther',
  'ester', 'lourdes', 'denise', 'simone', 'elaine', 'jaqueline', 'jacqueline', 'cleide', 'aline',
  'caroline', 'karine', 'tatiane', 'viviane', 'rosane', 'rosimeire', 'rosemeire', 'cristiane',
  'gisele', 'michele', 'monique', 'nicole', 'yasmin', 'jasmin', 'raissa', 'ines', 'liz', 'lis',
  'abigail', 'agnes', 'mabel', 'iris', 'deise', 'elisabete', 'elizabeth', 'suely', 'sueli',
  'irene', 'ivone', 'joyce', 'kelly', 'nathalie', 'noemi', 'rosemary', 'heloise', 'ione',
  'marilene', 'marlene', 'darlene', 'arlete', 'ivete', 'claudete', 'odete', 'ane', 'luz', 'mel',
])

// Nomes masculinos que terminam em "a"
const MALE_EXCEPTIONS = new Set([
  'luca', 'joshua', 'jonatha', 'jonata', 'nicola', 'garcia', 'batista', 'elisha', 'mustafa',
  'akira', 'jeova', 'josua', 'isaia', 'jeremia', 'zacaria', 'sasha',
])

const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const capitalize = (word) =>
  word
    .toLowerCase()
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('-')

function tokens(fullName = '') {
  return fullName.trim().split(/\s+/).filter(Boolean)
}

/** Primeiro nome, ou nome composto quando reconhecido (ex.: "Maria Eduarda"). */
export function firstName(fullName) {
  const parts = tokens(fullName)
  if (parts.length === 0) return ''
  const [first, second, third] = parts
  if (second && parts.length > 2 && COMPOUND_FIRST.has(strip(first))) {
    if (COMMON_GIVEN.has(strip(second))) return `${capitalize(first)} ${capitalize(second)}`
    // "Maria de Lourdes", "Maria das Graças"
    if (third && PARTICLES.has(strip(second)) && COMMON_GIVEN.has(`${strip(second)} ${strip(third)}`)) {
      return `${capitalize(first)} ${second.toLowerCase()} ${capitalize(third)}`
    }
  }
  return capitalize(first)
}

/** Gênero provável a partir do primeiro nome: 'F' ou 'M'. */
export function guessGender(fullName) {
  const first = strip(tokens(fullName)[0] ?? '')
  if (!first) return 'M'
  if (FEMALE_EXCEPTIONS.has(first)) return 'F'
  if (MALE_EXCEPTIONS.has(first)) return 'M'
  return first.endsWith('a') ? 'F' : 'M'
}

/** "Mario de Toledo" → "Dr. Mario de Toledo"; "Ana Paula Silva" → "Dra. Ana Paula Silva". */
export function doctorTitle(name = '') {
  const clean = name.trim().replace(/^dr[a]?\.?\s+/i, '')
  if (!clean) return ''
  return `${guessGender(clean) === 'F' ? 'Dra.' : 'Dr.'} ${clean}`
}

/** "Bem-vinda" ou "Bem-vindo" de acordo com o nome. */
export function welcomeWord(fullName) {
  return guessGender(fullName) === 'F' ? 'Bem-vinda' : 'Bem-vindo'
}
