const GRID_SIZE = 7;

const GRID: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
  Array(GRID_SIZE).fill(false),
);

type GridPos = {
  line: number;
  col: number;
};
const GRID_START = {
  line: 0,
  col: 0,
};
const GRID_END = {
  line: 6,
  col: 0,
};

type Directions = {
  UP: GridPos;
  DOWN: GridPos;
  LEFT: GridPos;
  RIGHT: GridPos;
};
const DIRECTIONS: Directions = {
  UP: {
    line: -1,
    col: 0,
  },
  DOWN: {
    line: 1,
    col: 0,
  },
  LEFT: {
    line: 0,
    col: -1,
  },
  RIGHT: {
    line: 0,
    col: 1,
  },
};

const DIRECTIONS_A = [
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

function getMovement(pos: GridPos, direction: GridPos): GridPos {
  return {
    line: pos.line + direction.line,
    col: pos.col + direction.col,
  };
}

function isPosEqual(pos: GridPos, target: GridPos) {
  return pos.line === target.line && pos.col === target.col;
}

function isPosAvailable(pos: GridPos, target: GridPos): boolean {
  const nextPos = getMovement(pos, target);

  if (nextPos.line > GRID_SIZE - 1|| nextPos.line < 0) {
    return false;
  }

  if (nextPos.col > GRID_SIZE - 1|| nextPos.col < 0) {
    return false;
  }

  return !GRID[nextPos.line][nextPos.col];
}

function explore(curPos: GridPos, depth: number) {
  // add stopping rule

  // base case is being at the end point and having marked all paths
  if (isPosEqual(curPos, GRID_END)) {
    if (depth === (GRID_SIZE * GRID_SIZE) - 1) {
      PATHS++;
    }
    return;
  }

  for (let index = 0; index < DIRECTIONS_A.length; index++) {
    const direction = DIRECTIONS_A[index];

    // check if can walk
    if (!isPosAvailable(curPos, direction)) {
      continue;
    }

    const nextPos = getMovement(curPos, direction);

    // mark
    markGrid(nextPos);

    // continue
    RECURSIVE_CALLS++;
    depth++
    explore(nextPos, depth);
    depth--
    markGrid(nextPos, false);
  }

  // There are probably other cases where we can return early to stop searching a dead end
  // There should also be cases where we can infer the total path possibilities available through our curPos without the need to check further
}
// 7x7- 0,0 -> 2,2 = 111712
// 7x7-
let RECURSIVE_CALLS = 0;
let PATHS = 0;
function main() {
  markGrid(GRID_START);

  console.time("grid");
  explore(GRID_START, 0);
  console.timeEnd("grid");

  console.log("Finished:");
  console.log("Recursive calls", RECURSIVE_CALLS);
  console.log("Available Paths", PATHS);
}

main();
