const PRESETS = {
  atividade: [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ],
  vazio: Array.from({ length: 9 }, () => Array(9).fill(0))
};

let cluesGrid = PRESETS.atividade.map((r) => [...r]);
let currentGrid = PRESETS.atividade.map((r) => [...r]);
let solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));

const boardEl = document.getElementById("sudokuBoard");
const presetSelect = document.getElementById("presetSelect");
const statusBannerEl = document.getElementById("statusBanner");

function setStatus(message, type = "info") {
  statusBannerEl.className = `status-banner status-${type}`;
  statusBannerEl.innerHTML = message;
}

function findConflicts(grid) {
  const conflicts = new Set();

  for (let r = 0; r < 9; r++) {
    const seen = new Map();
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c];
      if (!val) continue;
      if (seen.has(val)) {
        conflicts.add(`${r},${c}`);
        conflicts.add(`${r},${seen.get(val)}`);
      } else {
        seen.set(val, c);
      }
    }
  }

  for (let c = 0; c < 9; c++) {
    const seen = new Map();
    for (let r = 0; r < 9; r++) {
      const val = grid[r][c];
      if (!val) continue;
      if (seen.has(val)) {
        conflicts.add(`${r},${c}`);
        conflicts.add(`${seen.get(val)},${c}`);
      } else {
        seen.set(val, r);
      }
    }
  }

  for (let bR = 0; bR < 3; bR++) {
    for (let bC = 0; bC < 3; bC++) {
      const seen = new Map();
      for (let dR = 0; dR < 3; dR++) {
        for (let dC = 0; dC < 3; dC++) {
          const r = bR * 3 + dR;
          const c = bC * 3 + dC;
          const val = grid[r][c];
          if (!val) continue;
          if (seen.has(val)) {
            conflicts.add(`${r},${c}`);
            conflicts.add(seen.get(val));
          } else {
            seen.set(val, `${r},${c}`);
          }
        }
      }
    }
  }

  return conflicts;
}

function renderBoard() {
  const conflicts = findConflicts(currentGrid);
  const inputs = boardEl.querySelectorAll("input");

  inputs.forEach((input) => {
    const r = Number(input.dataset.row);
    const c = Number(input.dataset.col);
    const val = currentGrid[r][c];
    const isClue = cluesGrid[r][c] !== 0;
    const isSolved = solvedMask[r][c];
    const isConflict = conflicts.has(`${r},${c}`);

    input.value = val === 0 ? "" : String(val);
    input.classList.toggle("is-clue", isClue);
    input.classList.toggle("is-solved", !isClue && isSolved && val !== 0);
    input.classList.toggle("is-conflict", isConflict);
  });
}

function buildBoard() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const input = document.createElement("input");
      input.type = "text";
      input.inputMode = "numeric";
      input.maxLength = 1;
      input.dataset.row = String(r);
      input.dataset.col = String(c);
      input.setAttribute("aria-label", `Linha ${r + 1}, Coluna ${c + 1}`);
      input.className = "cell-input";

      if ((c + 1) % 3 === 0 && c < 8) {
        input.classList.add("border-right-thick");
      }
      if ((r + 1) % 3 === 0 && r < 8) {
        input.classList.add("border-bottom-thick");
      }

      input.addEventListener("input", (e) => {
        const cleaned = e.target.value.replace(/[^1-9]/g, "");
        const num = cleaned ? Number(cleaned.slice(-1)) : 0;

        cluesGrid[r][c] = num;
        currentGrid[r][c] = num;
        solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
        renderBoard();
      });

      boardEl.appendChild(input);
    }
  }
}

function getCandidates(grid, row, col) {
  const used = new Set();

  for (let i = 0; i < 9; i++) {
    if (grid[row][i] !== 0) used.add(grid[row][i]);
    if (grid[i][col] !== 0) used.add(grid[i][col]);
  }

  const startR = Math.floor(row / 3) * 3;
  const startC = Math.floor(col / 3) * 3;
  for (let r = startR; r < startR + 3; r++) {
    for (let c = startC; c < startC + 3; c++) {
      if (grid[r][c] !== 0) used.add(grid[r][c]);
    }
  }

  const res = [];
  for (let v = 1; v <= 9; v++) {
    if (!used.has(v)) res.push(v);
  }
  return res;
}

function solveGrid(grid) {
  let bestRow = -1;
  let bestCol = -1;
  let bestCandidates = null;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] !== 0) continue;
      const candidates = getCandidates(grid, r, c);
      if (candidates.length === 0) return null;
      if (!bestCandidates || candidates.length < bestCandidates.length) {
        bestCandidates = candidates;
        bestRow = r;
        bestCol = c;
      }
    }
  }

  if (bestRow === -1) {
    return grid.map((row) => [...row]);
  }

  for (const cand of bestCandidates) {
    grid[bestRow][bestCol] = cand;
    const found = solveGrid(grid);
    if (found) return found;
    grid[bestRow][bestCol] = 0;
  }

  return null;
}

function countSolutionsUpTo(grid, limit = 2) {
  let count = 0;

  function dfs(g) {
    if (count >= limit) return;

    let bestRow = -1;
    let bestCol = -1;
    let bestCandidates = null;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c] !== 0) continue;
        const cands = getCandidates(g, r, c);
        if (cands.length === 0) return;
        if (!bestCandidates || cands.length < bestCandidates.length) {
          bestCandidates = cands;
          bestRow = r;
          bestCol = c;
        }
      }
    }

    if (bestRow === -1) {
      count++;
      return;
    }

    for (const cand of bestCandidates) {
      g[bestRow][bestCol] = cand;
      dfs(g);
      g[bestRow][bestCol] = 0;
      if (count >= limit) return;
    }
  }

  dfs(grid.map((r) => [...r]));
  return count;
}

document.getElementById("solveBtn").addEventListener("click", () => {
  const conflicts = findConflicts(cluesGrid);
  if (conflicts.size > 0) {
    currentGrid = cluesGrid.map((r) => [...r]);
    solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
    renderBoard();
    setStatus("<strong>Sem solução:</strong> há números conflitantes na grade.", "error");
    return;
  }

  const solution = solveGrid(cluesGrid.map((r) => [...r]));
  if (!solution) {
    setStatus("<strong>Sem solução:</strong> não há solução válida para essa grade.", "error");
    return;
  }

  const nextMask = Array.from({ length: 9 }, () => Array(9).fill(false));
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (cluesGrid[r][c] === 0) {
        nextMask[r][c] = true;
      }
    }
  }

  currentGrid = solution;
  solvedMask = nextMask;
  renderBoard();
  setStatus("<strong>Sudoku resolvido!</strong>", "success");
});

document.getElementById("uniquenessBtn").addEventListener("click", () => {
  const conflicts = findConflicts(cluesGrid);
  if (conflicts.size > 0) {
    currentGrid = cluesGrid.map((r) => [...r]);
    solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
    renderBoard();
    setStatus("<strong>Sem solução:</strong> corrija os conflitos antes de testar a unicidade.", "error");
    return;
  }

  const totalSolutions = countSolutionsUpTo(cluesGrid, 2);
  if (totalSolutions === 0) {
    setStatus("<strong>Sem solução:</strong> o tabuleiro não possui solução.", "error");
  } else if (totalSolutions === 1) {
    setStatus("<strong>Solução única:</strong> este Sudoku tem apenas 1 solução possível.", "success");
  } else {
    setStatus("<strong>Não é única:</strong> este Sudoku possui mais de uma solução possível.", "warn");
  }
});

document.getElementById("clearSolvedBtn").addEventListener("click", () => {
  currentGrid = cluesGrid.map((r) => [...r]);
  solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
  renderBoard();
  setStatus("Solução limpa.", "info");
});

document.getElementById("resetAllBtn").addEventListener("click", () => {
  presetSelect.value = "vazio";
  cluesGrid = PRESETS.vazio.map((r) => [...r]);
  currentGrid = PRESETS.vazio.map((r) => [...r]);
  solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
  renderBoard();
  setStatus("Grade limpa.", "info");
});

presetSelect.addEventListener("change", (e) => {
  const key = e.target.value;
  cluesGrid = PRESETS[key].map((r) => [...r]);
  currentGrid = PRESETS[key].map((r) => [...r]);
  solvedMask = Array.from({ length: 9 }, () => Array(9).fill(false));
  renderBoard();
  setStatus(`Tabuleiro carregado: <strong>${e.target.options[e.target.selectedIndex].text}</strong>.`, "info");
});

buildBoard();
renderBoard();
