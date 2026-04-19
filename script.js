/* ═══════════════════════════════════════════════════
   COPA DO MUNDO — SIMULADOR COMPLETO
   ─ Fase de Grupos + Mata-Mata + POST Campeão
═══════════════════════════════════════════════════ */

const GIT_USER    = 'seu_usuario_git'; // ← TROQUE pelo seu usuário Git
const API_BASE    = 'https://development-internship-api.geopostenergy.com/WorldCup';
const API_HEADERS = { 'Content-Type': 'application/json', 'git-user': GIT_USER };

/* ───────────────────────────────────────────────────
   ESTADO GLOBAL
─────────────────────────────────────────────────── */
let allTeams  = [];
let groups    = {};
let standings = {};

/* ───────────────────────────────────────────────────
   UTILITÁRIOS
─────────────────────────────────────────────────── */
const rand    = (max) => Math.floor(Math.random() * max);
const randIn  = (arr) => arr[rand(arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const sleep   = (ms)  => new Promise(r => setTimeout(r, ms));

function simScore() {
  const weights = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4];
  return randIn(weights);
}

/* ───────────────────────────────────────────────────
   DICIONÁRIO: nome do pais (PT-BR) -> emoji de bandeira
─────────────────────────────────────────────────── */
const FLAG_MAP = {
  'Catar': '🇶🇦', 'Qatar': '🇶🇦',
  'Equador': '🇪🇨', 'Senegal': '🇸🇳',
  'Paises Baixos': '🇳🇱', 'Holanda': '🇳🇱',
  'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Ira': '🇮🇷',
  'Estados Unidos': '🇺🇸', 'EUA': '🇺🇸',
  'Pais de Gales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Gales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
  'Argentina': '🇦🇷', 'Arabia Saudita': '🇸🇦',
  'Mexico': '🇲🇽', 'Polonia': '🇵🇱',
  'Franca': '🇫🇷', 'Australia': '🇦🇺',
  'Dinamarca': '🇩🇰', 'Tunisia': '🇹🇳',
  'Espanha': '🇪🇸', 'Costa Rica': '🇨🇷',
  'Alemanha': '🇩🇪', 'Japao': '🇯🇵',
  'Belgica': '🇧🇪', 'Canada': '🇨🇦',
  'Marrocos': '🇲🇦', 'Croatia': '🇭🇷', 'Croacia': '🇭🇷',
  'Brasil': '🇧🇷', 'Serbia': '🇷🇸', 'Servia': '🇷🇸',
  'Suica': '🇨🇭', 'Camaroes': '🇨🇲',
  'Portugal': '🇵🇹', 'Gana': '🇬🇭',
  'Uruguai': '🇺🇾', 'Coreia do Sul': '🇰🇷',
  'Italia': '🇮🇹', 'Colombia': '🇨🇴',
  'Chile': '🇨🇱', 'Russia': '🇷🇺',
  'Suecia': '🇸🇪', 'Nigeria': '🇳🇬',
  'Egito': '🇪🇬', 'Escocia': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  'Austria': '🇦🇹', 'Turquia': '🇹🇷',
  'Hungria': '🇭🇺', 'Venezuela': '🇻🇪',
  'Iraque': '🇮🇶', 'Panama': '🇵🇦',
  'Jamaica': '🇯🇲', 'Peru': '🇵🇪',
  'Bolivia': '🇧🇴', 'Paraguai': '🇵🇾',
  'China': '🇨🇳', 'India': '🇮🇳',
  'Argelia': '🇩🇿', 'Costa do Marfim': '🇨🇮',
  'Mali': '🇲🇱', 'Republica Tcheca': '🇨🇿',
  'Eslovaquia': '🇸🇰', 'Romania': '🇷🇴',
  'Bulgaria': '🇧🇬', 'Grecia': '🇬🇷',
  'Noruega': '🇳🇴', 'Finlandia': '🇫🇮',
  'Ucrania': '🇺🇦', 'Israel': '🇮🇱',
  'Irlanda': '🇮🇪', 'Nova Zelandia': '🇳🇿',
  'Africa do Sul': '🇿🇦', 'Islandia': '🇮🇸',
  'Cuba': '🇨🇺', 'Haiti': '🇭🇹',
  'Honduras': '🇭🇳', 'Guatemala': '🇬🇹',
  'Eslovenia': '🇸🇮', 'Croacia': '🇭🇷',
  'Bosnia': '🇧🇦', 'Montenegro': '🇲🇪',
  'Albania': '🇦🇱', 'Kosovo': '🇽🇰',
  'Georgia': '🇬🇪', 'Armenia': '🇦🇲',
  'Azerbaijao': '🇦🇿', 'Cazaquistao': '🇰🇿',
  'Tailandia': '🇹🇭', 'Vietna': '🇻🇳',
  'Malasia': '🇲🇾', 'Indonesia': '🇮🇩',
  'Filipinas': '🇵🇭', 'Coreia do Norte': '🇰🇵',
  'Singapura': '🇸🇬', 'Siria': '🇸🇾',
  'Libano': '🇱🇧', 'Jordania': '🇯🇴',
  'Kuwait': '🇰🇼', 'Omã': '🇴🇲',
  'Iemen': '🇾🇪', 'Libia': '🇱🇾',
  'Angola': '🇦🇴', 'Zambia': '🇿🇲',
  'Zimbabwe': '🇿🇼', 'Tanzania': '🇹🇿',
  'Uganda': '🇺🇬', 'Etiopia': '🇪🇹',
  'Somalia': '🇸🇴', 'Sudao': '🇸🇩',
  'Ruanda': '🇷🇼', 'Burundi': '🇧🇮',
  'Namibia': '🇳🇦', 'Botsuana': '🇧🇼',
  'Lesoto': '🇱🇸', 'Mocambique': '🇲🇿',
  'Luxemburgo': '🇱🇺', 'Monaco': '🇲🇨',
  'Andorra': '🇦🇩', 'San Marino': '🇸🇲',
  'Malta': '🇲🇹', 'Chipre': '🇨🇾',
  'Moldavia': '🇲🇩', 'Bielorrussia': '🇧🇾',
  'Lituania': '🇱🇹', 'Letonia': '🇱🇻',
  'Estonia': '🇪🇪', 'Liechtenstein': '🇱🇮',
  'Suriname': '🇸🇷', 'Guiana': '🇬🇾',
  'Trinidad e Tobago': '🇹🇹',
  'Rep. Dominicana': '🇩🇴', 'Republica Dominicana': '🇩🇴',
  'El Salvador': '🇸🇻', 'Nicaragua': '🇳🇮',
  'Belize': '🇧🇿', 'Gabon': '🇬🇦',
  'Congo': '🇨🇬', 'Angola': '🇦🇴',
  'Togo': '🇹🇬', 'Benin': '🇧🇯',
  'Burkina Faso': '🇧🇫', 'Niger': '🇳🇪',
  'Chade': '🇹🇩', 'Guine': '🇬🇳',
};

function normalize(str) {
  return (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function getFlagByName(nome) {
  if (!nome) return '🏳️';
  // Busca direta
  if (FLAG_MAP[nome]) return FLAG_MAP[nome];
  // Busca com normalizacao (ignora acentos e maiusculas)
  const nomeNorm = normalize(nome);
  const match = Object.entries(FLAG_MAP).find(([k]) => normalize(k) === nomeNorm);
  if (match) return match[1];
  // Busca parcial
  const partial = Object.entries(FLAG_MAP).find(([k]) => {
    const kn = normalize(k);
    return nomeNorm.includes(kn) || kn.includes(nomeNorm);
  });
  return partial ? partial[1] : '🏳️';
}

/* ───────────────────────────────────────────────────
   1. FETCH TIMES DA API
─────────────────────────────────────────────────── */
async function fetchTeams() {
  const res  = await fetch(`${API_BASE}/GetAllTeams`, { headers: API_HEADERS });
  if (!res.ok) throw new Error(`Erro ao buscar times: ${res.status}`);
  const data = await res.json();

  const arr = Array.isArray(data)         ? data
    : Array.isArray(data.data)            ? data.data
    : Array.isArray(data.teams)           ? data.teams
    : Array.isArray(data.selecoes)        ? data.selecoes
    : Object.values(data).find(v => Array.isArray(v));

  if (!arr || arr.length === 0) throw new Error('Nenhum time encontrado na resposta da API');

  return arr.map(t => {
    const nome = t.nome ?? t.name ?? t.country ?? '?';
    return {
      ...t,
      id:   t.id ?? t.token ?? String(Math.random()),
      nome,
      flag: t.flag ?? t.bandeira ?? t.emoji ?? getFlagByName(nome),
    };
  });
}

/* ───────────────────────────────────────────────────
   2. SORTEIO DOS GRUPOS
─────────────────────────────────────────────────── */
function drawGroups(teams) {
  const shuffled   = shuffle(teams);
  const groupNames = ['A','B','C','D','E','F','G','H'];
  const result     = {};
  groupNames.forEach((g, i) => {
    result[g] = shuffled.slice(i * 4, i * 4 + 4);
  });
  return result;
}

/* ───────────────────────────────────────────────────
   3. FASE DE GRUPOS
─────────────────────────────────────────────────── */
function buildGroupMatches(teamList) {
  return [
    { round: 1, a: teamList[0], b: teamList[1] },
    { round: 1, a: teamList[2], b: teamList[3] },
    { round: 2, a: teamList[0], b: teamList[2] },
    { round: 2, a: teamList[1], b: teamList[3] },
    { round: 3, a: teamList[0], b: teamList[3] },
    { round: 3, a: teamList[1], b: teamList[2] },
  ];
}

function simulateGroupMatches(matchList) {
  return matchList.map(m => ({ ...m, goalsA: simScore(), goalsB: simScore() }));
}

/* ───────────────────────────────────────────────────
   4. PONTUAÇÃO
─────────────────────────────────────────────────── */
function calcStandings(teamList, results) {
  const table = {};
  teamList.forEach(t => { table[t.id] = { team: t, pts: 0, gf: 0, ga: 0 }; });

  results.forEach(({ a, b, goalsA, goalsB }) => {
    table[a.id].gf += goalsA; table[a.id].ga += goalsB;
    table[b.id].gf += goalsB; table[b.id].ga += goalsA;
    if      (goalsA > goalsB) { table[a.id].pts += 3; }
    else if (goalsB > goalsA) { table[b.id].pts += 3; }
    else { table[a.id].pts += 1; table[b.id].pts += 1; }
  });

  return Object.values(table)
    .map(r => ({ ...r, sd: r.gf - r.ga }))
    .sort((x, y) => {
      if (y.pts !== x.pts) return y.pts - x.pts;
      if (y.sd  !== x.sd)  return y.sd  - x.sd;
      return Math.random() - 0.5;
    });
}

/* ───────────────────────────────────────────────────
   5. CLASSIFICADOS
─────────────────────────────────────────────────── */
function getQualifiers(standingsMap) {
  const q = {};
  Object.entries(standingsMap).forEach(([g, rows]) => {
    q[g] = [rows[0].team, rows[1].team];
  });
  return q;
}

/* ───────────────────────────────────────────────────
   6. MATA-MATA
─────────────────────────────────────────────────── */
function buildR16(q) {
  return [
    { side: 'left',  a: q['A'][0], b: q['B'][1] },
    { side: 'left',  a: q['C'][0], b: q['D'][1] },
    { side: 'left',  a: q['B'][0], b: q['A'][1] },
    { side: 'left',  a: q['D'][0], b: q['C'][1] },
    { side: 'right', a: q['E'][0], b: q['F'][1] },
    { side: 'right', a: q['G'][0], b: q['H'][1] },
    { side: 'right', a: q['F'][0], b: q['E'][1] },
    { side: 'right', a: q['H'][0], b: q['G'][1] },
  ];
}

function simulateKnockoutMatch(teamA, teamB) {
  let goalsA = simScore(), goalsB = simScore();
  let penA = 0, penB = 0, penalty = false;

  if (goalsA === goalsB) {
    penalty = true;
    do { penA = 3 + rand(3); penB = 3 + rand(3); } while (penA === penB);
  }

  const winner = penalty
    ? (penA > penB ? teamA : teamB)
    : (goalsA > goalsB ? teamA : teamB);

  return { teamA, teamB, goalsA, goalsB, penA, penB, penalty, winner };
}

function simulateRound(matchups) {
  return matchups.map(({ a, b, side }) => ({ side, ...simulateKnockoutMatch(a, b) }));
}

/* ───────────────────────────────────────────────────
   7. POST RESULTADO FINAL
─────────────────────────────────────────────────── */
async function postFinalResult(finalMatch) {
  const body = {
    equipeA:          finalMatch.teamA.token ?? finalMatch.teamA.id,
    equipeB:          finalMatch.teamB.token ?? finalMatch.teamB.id,
    golsEquipeA:      finalMatch.goalsA,
    golsEquipeB:      finalMatch.goalsB,
    golsPenaltyTimeA: finalMatch.penA,
    golsPenaltyTimeB: finalMatch.penB,
  };
  const res = await fetch(`${API_BASE}/FinalResult`, {
    method: 'POST', headers: API_HEADERS, body: JSON.stringify(body),
  });
  if (!res.ok) console.warn('Falha ao registrar campeao:', res.status, await res.text());
  else         console.log('Campeao registrado com sucesso!', body);
}

/* ═══════════════════════════════════════════════════
   RENDER — FASE DE GRUPOS
═══════════════════════════════════════════════════ */
function renderGroups() {
  const container = document.getElementById('groupsGrid');
  container.innerHTML = '';

  Object.entries(groups).forEach(([letter, teamList], gi) => {
    const results = simulateGroupMatches(buildGroupMatches(teamList));
    const table   = calcStandings(teamList, results);
    standings[letter] = table;

    const card = document.createElement('div');
    card.className = 'group-card';
    card.style.animationDelay = `${gi * 80}ms`;
    card.innerHTML = `
      <div class="group-header">
        <div class="group-letter">${letter}</div>
        <div class="group-title">Grupo ${letter}</div>
      </div>`;

    const tbl = document.createElement('table');
    tbl.className = 'standings-table';
    tbl.innerHTML = `<thead><tr>
      <th>Selecao</th><th title="Pontos">P</th>
      <th title="Gols Pro">GP</th><th title="Gols Contra">GC</th><th title="Saldo">SD</th>
    </tr></thead>`;

    const tbody = document.createElement('tbody');
    table.forEach((row, idx) => {
      const tr = document.createElement('tr');
      if (idx < 2) tr.classList.add('qualified');
      tr.innerHTML = `
        <td><div class="team-cell">
          <span class="team-flag">${row.team.flag || '🏳️'}</span>
          <span class="team-name">${row.team.nome || row.team.name || '—'}</span>
        </div></td>
        <td class="pts">${row.pts}</td>
        <td>${row.gf}</td><td>${row.ga}</td>
        <td>${row.sd >= 0 ? '+' + row.sd : row.sd}</td>`;
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    card.appendChild(tbl);

    const matchSection = document.createElement('div');
    matchSection.className = 'group-matches';
    let currentRound = 0;
    results.forEach(m => {
      if (m.round !== currentRound) {
        currentRound = m.round;
        const rl = document.createElement('div');
        rl.className = 'match-round';
        rl.textContent = `Rodada ${m.round}`;
        matchSection.appendChild(rl);
      }
      const row = document.createElement('div');
      row.className = 'match-row';
      row.innerHTML = `
        <span class="match-team">${m.a.flag || ''} ${m.a.nome || '?'}</span>
        <span class="match-score">${m.goalsA} — ${m.goalsB}</span>
        <span class="match-team right">${m.b.nome || '?'} ${m.b.flag || ''}</span>`;
      matchSection.appendChild(row);
    });

    card.appendChild(matchSection);
    container.appendChild(card);
  });
}

/* ═══════════════════════════════════════════════════
   RENDER — BRACKET MATA-MATA
═══════════════════════════════════════════════════ */
const teamLabel = t => t ? (t.nome || t.name || '?') : '?';
const teamFlag  = t => t ? (t.flag || '🏳️') : '🏳️';

function renderBracketMatch(match, container) {
  const div = document.createElement('div');
  div.className = 'bracket-match';
  const winnerA    = match.winner?.id === match.teamA?.id;
  const winnerB    = match.winner?.id === match.teamB?.id;
  const penLabelA  = match.penalty ? ` (${match.penA}pen)` : '';
  const penLabelB  = match.penalty ? ` (${match.penB}pen)` : '';
  div.innerHTML = `
    <div class="bracket-match-team ${winnerA ? 'winner' : ''}">
      <span class="bm-flag">${teamFlag(match.teamA)}</span>
      <span class="bm-name">${teamLabel(match.teamA)}${penLabelA}</span>
      <span class="bm-score">${match.goalsA ?? '—'}</span>
    </div>
    <div class="bracket-match-team ${winnerB ? 'winner' : ''}">
      <span class="bm-flag">${teamFlag(match.teamB)}</span>
      <span class="bm-name">${teamLabel(match.teamB)}${penLabelB}</span>
      <span class="bm-score">${match.goalsB ?? '—'}</span>
    </div>`;
  container.appendChild(div);
}

function renderKnockout(r16, qf, sf, finalMatch) {
  document.getElementById('sectionBracket').style.display = 'block';
  ['r16-left','r16-right','qf-left','qf-right','sf-left','sf-right']
    .forEach(id => { document.getElementById(id).innerHTML = ''; });

  r16.slice(0,4).forEach(m => renderBracketMatch(m, document.getElementById('r16-left')));
  r16.slice(4,8).forEach(m => renderBracketMatch(m, document.getElementById('r16-right')));
  qf.slice(0,2).forEach(m  => renderBracketMatch(m, document.getElementById('qf-left')));
  qf.slice(2,4).forEach(m  => renderBracketMatch(m, document.getElementById('qf-right')));
  sf.slice(0,1).forEach(m  => renderBracketMatch(m, document.getElementById('sf-left')));
  sf.slice(1,2).forEach(m  => renderBracketMatch(m, document.getElementById('sf-right')));

  document.getElementById('finalTeamA').innerHTML = `
    <div class="team-flag-lg">${teamFlag(finalMatch.teamA)}</div>
    <div class="team-name-lg">${teamLabel(finalMatch.teamA)}</div>`;
  document.getElementById('finalTeamB').innerHTML = `
    <div class="team-flag-lg">${teamFlag(finalMatch.teamB)}</div>
    <div class="team-name-lg">${teamLabel(finalMatch.teamB)}</div>`;

  document.getElementById('championBox').style.display = 'block';
  document.getElementById('championName').textContent  = teamLabel(finalMatch.winner);
  document.getElementById('championFlag').textContent  = teamFlag(finalMatch.winner);

  setTimeout(() => document.getElementById('sectionBracket')
    .scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
}

/* ═══════════════════════════════════════════════════
   ORQUESTRADOR PRINCIPAL
═══════════════════════════════════════════════════ */
async function runSimulation() {
  const btn  = document.getElementById('btnSimulate');
  const grid = document.getElementById('groupsGrid');
  btn.disabled = true;
  standings    = {};

  try {
    grid.innerHTML = '<div class="loading">Buscando selecoes</div>';
    allTeams = await fetchTeams();
    groups   = drawGroups(allTeams);
    renderGroups();
    await sleep(400);

    const qualifiers = getQualifiers(standings);
    const r16Results = simulateRound(buildR16(qualifiers));

    const qfResults = simulateRound([
      { side: 'left',  a: r16Results[0].winner, b: r16Results[2].winner },
      { side: 'left',  a: r16Results[1].winner, b: r16Results[3].winner },
      { side: 'right', a: r16Results[4].winner, b: r16Results[6].winner },
      { side: 'right', a: r16Results[5].winner, b: r16Results[7].winner },
    ]);

    const sfResults = simulateRound([
      { side: 'left',  a: qfResults[0].winner, b: qfResults[1].winner },
      { side: 'right', a: qfResults[2].winner, b: qfResults[3].winner },
    ]);

    const finalResult = simulateKnockoutMatch(sfResults[0].winner, sfResults[1].winner);

    renderKnockout(r16Results, qfResults, sfResults, finalResult);
    await postFinalResult(finalResult);
    console.log('Campeao:', teamLabel(finalResult.winner));

  } catch (err) {
    console.error('Erro na simulacao:', err);
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <p>Erro ao carregar: <strong>${err.message}</strong></p>
        <p style="margin-top:8px;font-size:0.85rem;">Verifique o GIT_USER e sua conexao.</p>
      </div>`;
  } finally {
    btn.disabled = false;
  }
}

/* ═══════════════════════════════════════════════════
   INICIALIZACAO
═══════════════════════════════════════════════════ */
document.getElementById('btnSimulate').addEventListener('click', runSimulation);