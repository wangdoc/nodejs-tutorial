class Game2048 {
    constructor() {
        this.gridSize = 4;
        this.grid = [];
        this.score = 0;
        this.bestScore = parseInt(localStorage.getItem('bestScore')) || 0;
        this.gameOver = false;
        this.won = false;

        this.tileContainer = document.getElementById('tile-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');

        this.init();
    }

    init() {
        this.setupGrid();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
        this.setupEventListeners();
        this.updateBestScore();
    }

    setupGrid() {
        this.grid = [];
        for (let i = 0; i < this.gridSize; i++) {
            this.grid[i] = [];
            for (let j = 0; j < this.gridSize; j++) {
                this.grid[i][j] = 0;
            }
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;

            let moved = false;

            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    moved = this.move('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    moved = this.move('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    moved = this.move('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    moved = this.move('right');
                    break;
            }

            if (moved) {
                this.addRandomTile();
                this.updateDisplay();

                if (this.hasWon() && !this.won) {
                    this.won = true;
                    this.showMessage('你赢了!');
                }

                if (!this.canMove()) {
                    this.gameOver = true;
                    this.showMessage('游戏结束!');
                }
            }
        });

        document.getElementById('new-game').addEventListener('click', () => {
            this.restart();
        });

        document.querySelector('.retry-button').addEventListener('click', () => {
            this.restart();
        });
    }

    addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    emptyCells.push({x: i, y: j});
                }
            }
        }

        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.x][randomCell.y] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    move(direction) {
        let moved = false;
        const previousGrid = JSON.stringify(this.grid);

        if (direction === 'left') {
            for (let i = 0; i < this.gridSize; i++) {
                const row = this.grid[i].filter(val => val !== 0);
                const mergedRow = this.mergeRow(row);
                const newRow = mergedRow.concat(Array(this.gridSize - mergedRow.length).fill(0));
                this.grid[i] = newRow;
            }
        } else if (direction === 'right') {
            for (let i = 0; i < this.gridSize; i++) {
                const row = this.grid[i].filter(val => val !== 0);
                const mergedRow = this.mergeRow(row.reverse()).reverse();
                const newRow = Array(this.gridSize - mergedRow.length).fill(0).concat(mergedRow);
                this.grid[i] = newRow;
            }
        } else if (direction === 'up') {
            for (let j = 0; j < this.gridSize; j++) {
                const column = [];
                for (let i = 0; i < this.gridSize; i++) {
                    if (this.grid[i][j] !== 0) {
                        column.push(this.grid[i][j]);
                    }
                }
                const mergedColumn = this.mergeRow(column);
                for (let i = 0; i < this.gridSize; i++) {
                    this.grid[i][j] = mergedColumn[i] || 0;
                }
            }
        } else if (direction === 'down') {
            for (let j = 0; j < this.gridSize; j++) {
                const column = [];
                for (let i = 0; i < this.gridSize; i++) {
                    if (this.grid[i][j] !== 0) {
                        column.push(this.grid[i][j]);
                    }
                }
                const mergedColumn = this.mergeRow(column.reverse()).reverse();
                const paddedColumn = Array(this.gridSize - mergedColumn.length).fill(0).concat(mergedColumn);
                for (let i = 0; i < this.gridSize; i++) {
                    this.grid[i][j] = paddedColumn[i];
                }
            }
        }

        moved = previousGrid !== JSON.stringify(this.grid);
        return moved;
    }

    mergeRow(row) {
        const result = [];
        let i = 0;

        while (i < row.length) {
            if (i + 1 < row.length && row[i] === row[i + 1]) {
                const mergedValue = row[i] * 2;
                result.push(mergedValue);
                this.score += mergedValue;
                i += 2;
            } else {
                result.push(row[i]);
                i++;
            }
        }

        return result;
    }

    updateDisplay() {
        this.tileContainer.innerHTML = '';

        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${this.grid[i][j]} tile-position-${i}-${j}`;

                    if (this.grid[i][j] > 2048) {
                        tile.classList.add('tile-super');
                    }

                    tile.textContent = this.grid[i][j];

                    // Add animation class for new tiles
                    setTimeout(() => {
                        tile.classList.add('tile-new');
                    }, 10);

                    this.tileContainer.appendChild(tile);
                }
            }
        }

        this.scoreElement.textContent = this.score;
        this.updateBestScore();
    }

    updateBestScore() {
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('bestScore', this.bestScore);
        }
        this.bestScoreElement.textContent = this.bestScore;
    }

    canMove() {
        // Check for empty cells
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    return true;
                }
            }
        }

        // Check for possible merges
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const current = this.grid[i][j];

                // Check right
                if (j < this.gridSize - 1 && current === this.grid[i][j + 1]) {
                    return true;
                }

                // Check down
                if (i < this.gridSize - 1 && current === this.grid[i + 1][j]) {
                    return true;
                }
            }
        }

        return false;
    }

    hasWon() {
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }

    showMessage(message) {
        this.gameMessage.querySelector('p').textContent = message;
        if (this.won) {
            this.gameMessage.className = 'game-message game-won';
        } else {
            this.gameMessage.className = 'game-message game-over';
        }
    }

    restart() {
        this.score = 0;
        this.gameOver = false;
        this.won = false;
        this.gameMessage.style.display = 'none';
        this.gameMessage.className = 'game-message';
        this.setupGrid();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
