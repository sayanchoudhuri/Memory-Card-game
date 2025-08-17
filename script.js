class MemoryGame {
    constructor() {
        this.board = document.getElementById('gameBoard');
        this.movesDisplay = document.getElementById('moves');
        this.timeDisplay = document.getElementById('time');
        this.pairsDisplay = document.getElementById('pairs');
        this.victoryMessage = document.getElementById('victoryMessage');
        this.victoryStats = document.getElementById('victoryStats');
        
        this.difficulty = 'easy';
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.gameTimer = null;
        this.isProcessing = false;

        this.symbols = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎸', '🎺', '🎻', '🎹', '🎤', '🎧', '🎬', '🎱', '🏆', '⚽', '🏀', '🎾', '🏈'];
        
        this.difficulties = {
            easy: { rows: 4, cols: 4, pairs: 8 },
            medium: { rows: 4, cols: 4, pairs: 8 },
            hard: { rows: 6, cols: 6, pairs: 18 }
        };

        this.setupEventListeners();
        this.initGame();
    }

    setupEventListeners() {
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelector('.difficulty-btn.active').classList.remove('active');
                e.target.classList.add('active');
                this.difficulty = e.target.dataset.difficulty;
                this.initGame();
            });
        });
    }

    initGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.isProcessing = false;
        
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }

        this.updateStats();
        this.createBoard();
    }

    createBoard() {
        const config = this.difficulties[this.difficulty];
        this.board.className = `game-board ${this.difficulty}`;
        this.board.innerHTML = '';

        // Create pairs of cards
        const selectedSymbols = this.symbols.slice(0, config.pairs);
        const cardSymbols = [...selectedSymbols, ...selectedSymbols];
        this.shuffleArray(cardSymbols);

        // Create card elements
        cardSymbols.forEach((symbol, index) => {
            const card = this.createCard(symbol, index);
            this.board.appendChild(card);
            this.cards.push({
                element: card,
                symbol: symbol,
                id: index,
                isFlipped: false,
                isMatched: false
            });
        });

        this.pairsDisplay.textContent = `0/${config.pairs}`;
    }

    createCard(symbol, id) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.id = id;
        
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-front">?</div>
                <div class="card-face card-back">${symbol}</div>
            </div>
        `;

        card.addEventListener('click', () => this.flipCard(id));
        return card;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    flipCard(id) {
        if (this.isProcessing) return;
        
        const card = this.cards[id];
        if (card.isFlipped || card.isMatched) return;
        if (this.flippedCards.length >= 2) return;

        // Start timer on first move
        if (!this.startTime) {
            this.startTimer();
        }

        // Flip the card
        card.element.classList.add('flipped');
        card.isFlipped = true;
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            this.checkMatch();
        }
    }

    checkMatch() {
        this.isProcessing = true;
        const [card1, card2] = this.flippedCards;

        setTimeout(() => {
            if (card1.symbol === card2.symbol) {
                // Match found
                card1.isMatched = true;
                card2.isMatched = true;
                card1.element.classList.add('matched');
                card2.element.classList.add('matched');
                this.matchedPairs++;
                
                if (this.matchedPairs === this.difficulties[this.difficulty].pairs) {
                    this.gameWon();
                }
            } else {
                // No match - flip back
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
                card1.isFlipped = false;
                card2.isFlipped = false;
            }

            this.flippedCards = [];
            this.isProcessing = false;
            this.updateStats();
        }, 1000);
    }

    startTimer() {
        this.startTime = Date.now();
        this.gameTimer = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            this.timeDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    updateStats() {
        this.movesDisplay.textContent = this.moves;
        this.pairsDisplay.textContent = `${this.matchedPairs}/${this.difficulties[this.difficulty].pairs}`;
    }

    resetTimer() {
        // Reset all game state
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.isProcessing = false;
        
        // Clear existing timer
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }

        // Reset display
        this.timeDisplay.textContent = '00:00';
        this.updateStats();
        
        // Create new board with fresh shuffle
        this.createBoard();
    }

    gameWon() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
        }

        const totalTime = Date.now() - this.startTime;
        const minutes = Math.floor(totalTime / 60000);
        const seconds = Math.floor((totalTime % 60000) / 1000);
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        this.victoryStats.innerHTML = `
            <div>🎯 <strong>${this.moves}</strong> moves</div>
            <div>⏱️ <strong>${timeString}</strong></div>
            <div>🏆 Difficulty: <strong>${this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1)}</strong></div>
        `;

        setTimeout(() => {
            this.victoryMessage.style.display = 'flex';
        }, 500);
    }

    restart() {
        this.victoryMessage.style.display = 'none';
        this.initGame();
    }
}

let game;

function initializeGame() {
    game = new MemoryGame();
}

function restartGame() {
    game.restart();
}

function resetTimer() {
    game.resetTimer();
}

function playAgain() {
    game.restart();
}

// Initialize the game when page loads
window.addEventListener('DOMContentLoaded', initializeGame);