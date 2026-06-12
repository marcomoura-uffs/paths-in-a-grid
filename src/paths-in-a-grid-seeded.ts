/**
 * There are 88,418 paths in a 7 × 7 grid from the upper-left to
the lower-left square.
Each path has a 48-character description (D, U, L, R).
Example path description:
DRURRRRRDDDLUULDDDLDRRURDDLLLLLURULURRUULDLLDDDD
Task: Given a pattern that may contain ? characters (wildcard for
any direction), calculate the total number of paths matching it. Your
program should run in less than 1 second.
Input: A single line containing a 48-character string (?, D, U, L, R).
Output: Print one integer representing the total number of valid
matching paths.
Example
Input:
??????R??????U??????????????????????????LD????D?
Output:
201
You should implement a solution using backtracking and optimizations. Record a video (max
5 min) with an explanation of your solution and provide the code in a source-code repositor
 */

type GridPos = {
  line: number;
  col: number;
};

type Direction = {
  name: "UP" | "DOWN" | "LEFT" | "RIGHT";
  line: number;
  col: number;
};

type Movement = GridPos & { direction: Direction };

const GRID_SIZE = 7;

const GRID: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
  Array(GRID_SIZE).fill(false),
);

const GRID_START = {
  line: 0,
  col: 0,
};
const GRID_END = {
  line: 6,
  col: 0,
};

const DIRECTIONS: readonly [Direction, Direction, Direction, Direction] = [
  {
    name: "UP",
    line: -1,
    col: 0,
  },
  {
    name: "DOWN",
    line: 1,
    col: 0,
  },
  {
    name: "LEFT",
    line: 0,
    col: -1,
  },
  {
    name: "RIGHT",
    line: 0,
    col: 1,
  },
] as const;

function markGrid(pos: GridPos, mark = true) {
  GRID[pos.line][pos.col] = mark;
}

function getMovement(pos: GridPos, direction: Direction): Movement {
  return {
    line: pos.line + direction.line,
    col: pos.col + direction.col,
    direction,
  };
}

function isPosEqual(pos: GridPos, target: GridPos) {
  return pos.line === target.line && pos.col === target.col;
}

function isOppositeDirection(direction: Direction, target: Direction): boolean {
  if (direction.line + target.line === 0 && direction.col + target.col === 0) {
    return true;
  }

  return false;
}

function matchesSeed(direction: Direction, seedChar: string): boolean {
  return seedChar === "?" || direction.name[0] === seedChar;
}

function isInsideGrid(pos: GridPos): boolean {
  return (
    pos.line >= 0 && pos.line < GRID_SIZE && pos.col >= 0 && pos.col < GRID_SIZE
  );
}

function isFree(pos: GridPos): boolean {
  return isInsideGrid(pos) && !GRID[pos.line][pos.col];
}

function isCollision(pos: GridPos, direction: Direction): boolean {
  const nextPos = getMovement(pos, direction);

  if (nextPos.line > GRID_SIZE - 1) {
    // hit bottom wall
    return true;
  }

  if (nextPos.line < 0) {
    // hit upper wall
    return true;
  }

  if (nextPos.col > GRID_SIZE - 1) {
    // hit right wall
    return true;
  }

  if (nextPos.col < 0) {
    // hit left wall
    return true;
  }

  // Self collision
  return GRID[nextPos.line][nextPos.col];
}

function shouldPrune(curPos: Movement): boolean {
  // 4- Sempre que ele bater em qualquer coisa e puder virar para dois lados: Se os dois lados tiver espaços vazios, pode finalizar e voltar um bloco
  const forwardPos = getMovement(curPos, curPos.direction);

  // Se forward estiver BLOQUEADO E as perpendiculares LIVRES, podemos podar
  // Pega as perpendiculares
  // Somando a coluna da direção na linha da posição e a linha da direção na coluna da posição gira 90 graus da posição atual (para -90 só precisa mudar o sinal)
  const perp1: GridPos = {
    line: curPos.line + curPos.direction.col,
    col: curPos.col + curPos.direction.line,
  };
  const perp2: GridPos = {
    line: curPos.line - curPos.direction.col,
    col: curPos.col - curPos.direction.line,
  };

  return !isFree(forwardPos) && isFree(perp1) && isFree(perp2);
}

function explore(curPos: Movement, depth: number) {
  if (isPosEqual(curPos, GRID_END)) {
    // base case is being at the end point and having marked all paths
    if (depth === GRID_SIZE * GRID_SIZE - 1) {
      PATHS++;
    }
    return;
  }

  if (shouldPrune(curPos)) {
    return;
  }

  const seedChar = SEED[depth];

  for (let index = 0; index < DIRECTIONS.length; index++) {
    const direction = DIRECTIONS[index];

    if (!matchesSeed(direction, seedChar)) {
      // A SEED tem precedência: só seguimos a direção que ela determina.
      continue;
    }

    if (isCollision(curPos, direction)) {
      // decide se ainda é possível completar o caminho passando por todos os blocos
      continue;
    }

    const nextPos = getMovement(curPos, direction);

    // mark
    markGrid(nextPos);

    // continue
    RECURSIVE_CALLS++;
    explore(nextPos, depth + 1);
    markGrid(nextPos, false);
  }
}
// 7x7- 0,0 -> 2,2 = 111712
// 7x7- 0,0 -> 6,0 = 88418
// SEED "??????R??????U??????????????????????????LD????D?" -> 201
// SEED toda "?" (48x) -> 88418 (equivale a não ter SEED)

// E.G 'DRURRRRRDDDLUULDDDLDRRURDDLLLLLURULURRUULDLLDDDD'
// E.G '?????????????????????????????????????????????????'
const SEED = "?????????????????????????????????????????????????";
// const SEED = "??????R??????U??????????????????????????LD????D?";
let RECURSIVE_CALLS = 0;
let PATHS = 0;
function main() {
  markGrid(GRID_START);

  console.time("grid");
  explore(
    {
      ...GRID_START,
      direction: {
        line: 1,
        col: 0,
        name: "DOWN",
      },
    },
    0,
  );
  console.timeEnd("grid");

  console.log("Finished:");
  console.log("Seed", SEED);
  console.log("Recursive calls", RECURSIVE_CALLS);
  console.log("Available Paths", PATHS);
}

main();
