// Define cell types
let types = {
  "air" : {"name" : "air", "color": [0, 0, 0], "gravity": 0},
  "sand" : {"name" : "sand", "color": [194, 178, 128], "gravity": 1},
  "water" : {"name" : "water", "color": [64, 164, 223], "gravity": 1}
}

// Grid parameters
let cellSize = 20;
let cols = 20;
let rows = 20;
let grid = make2DArray(cols, rows, types["air"]);
let nextgrid = structuredClone(grid);
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function make2DArray(cols, rows, f) {
  let arr = new Array(cols);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = new Array(rows);
    for (let j = 0; j < arr[i].length; j++) {
      arr[i][j] = f;
    }
  }
  return arr;
}

function setup() {
  createCanvas(400, 400);
}

function drawGrid(grid) {
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      let cell = grid[i][j];
      stroke(cell.color[0], cell.color[1], cell.color[2]);
      fill(cell.color[0], cell.color[1], cell.color[2]);
      rect(i * cellSize, j * cellSize, cellSize, cellSize);
    }
  }
}

function swapCells(x1, y1, x2, y2) {
  let temp = nextgrid[x1][y1];
  nextgrid[x1][y1] = nextgrid[x2][y2];
  nextgrid[x2][y2] = temp;
}

function isInBounds(x, y) {
  return x >= 0 && x < cols && y >= 0 && y < rows;
}

function waterBehavior(i, j, belowCellType, leftCellType, rightCellType) {
  if (belowCellType === "air") {
    swapCells(i, j, i, j + 1);
  } else {
    let leftInBounds = isInBounds(i - 1, j);
    let rightInBounds = isInBounds(i + 1, j);
    let canMoveLeft = leftInBounds && leftCellType === "air";
    let canMoveRight = rightInBounds && rightCellType === "air";

    if (canMoveLeft && canMoveRight) {
      if (random() < 0.5) {
        swapCells(i, j, i - 1, j);
      } else {
        swapCells(i, j, i + 1, j);
      }
    } else if (canMoveLeft) {
      swapCells(i, j, i - 1, j);
    } else if (canMoveRight) {
      swapCells(i, j, i + 1, j);
    }
  }
}

function gravityBehavior(i, j, celltype, belowCellType, leftCellType, rightCellType) {
  if (belowCellType === "air" || belowCellType === "water") {
    swapCells(i, j, i, j + 1);
  } else {
    let leftInBounds = isInBounds(i - 1, j);
    let rightInBounds = isInBounds(i + 1, j);
    let canMoveLeftDiagonal = leftInBounds && (leftCellType === "air" || leftCellType === "water") && isInBounds(i - 1, j + 1) && (grid[i - 1][j + 1].name === "air" || grid[i - 1][j + 1].name === "water");
    let canMoveRightDiagonal = rightInBounds && (rightCellType === "air" || rightCellType === "water") && isInBounds(i + 1, j + 1) && (grid[i + 1][j + 1].name === "air" || grid[i + 1][j + 1].name === "water");

    if (canMoveLeftDiagonal && canMoveRightDiagonal) {
      if (random() < 0.5) {
        swapCells(i, j, i - 1, j + 1);
      } else {
        swapCells(i, j, i + 1, j + 1);
      }
    } else if (canMoveLeftDiagonal) {
      swapCells(i, j, i - 1, j + 1);
    } else if (canMoveRightDiagonal) {
      swapCells(i, j, i + 1, j + 1);
    }
  }
}

function updateGrid() {
  for (let i = 0; i < grid.length; i++) {
    for (let j = grid[i].length - 1; j >= 0; j--) {
      let cell = grid[i][j];
      let celltype = cell.name;
      let belowCellType = grid[i][j + 1] ? grid[i][j + 1].name : null;
      let leftCellType = grid[i - 1] ? grid[i - 1][j].name : null;
      let rightCellType = grid[i + 1] ? grid[i + 1][j].name : null;

      if (cell.gravity === 1) {
        if (celltype === "water") {
          waterBehavior(i, j, belowCellType, leftCellType, rightCellType);
        } else {
          gravityBehavior(i, j, celltype, belowCellType, leftCellType, rightCellType);
        }
      }
    }
  }
  grid = structuredClone(nextgrid);
}

async function draw() {
  background(0);
  if (mouseButton === LEFT && mouseIsPressed) {
    let x = floor(mouseX / cellSize);
    let y = floor(mouseY / cellSize);
    if (isInBounds(x, y)) {
      grid[x][y] = types["sand"];
    }
  } else if (mouseButton === RIGHT && mouseIsPressed) {
    let x = floor(mouseX / cellSize);
    let y = floor(mouseY / cellSize);
    if (isInBounds(x, y)) {
      grid[x][y] = types["water"];
    }
  }
  nextgrid = structuredClone(grid);
  updateGrid();
  drawGrid(grid);
  await wait(100);
}
