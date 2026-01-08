class TugOfWarGame {
    constructor() {
        this.currentQuestion = 0;
        this.player1Score = 0;
        this.player2Score = 0;
        this.gameState = 'menu';
        this.maxScore = 10;
        this.questions = [];

        // ✅ SHUFFLE FUNCTION DITAMBAHKAN
        this.shuffleQuestions = this.shuffleQuestions.bind(this);

        this.initElements();
        this.bindEvents();
        this.resetAllPositions();
    }

    // ✅ FISHER-YATES SHUFFLE - SOAL RANDOM SETIAP GAME
    shuffleQuestions(questionArray) {
        const shuffled = [...questionArray];
        const length = shuffled.length;
        
        for (let i = length - 1; i > 0; i--) {
            const randomIndex = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
        }
        return shuffled;
    }

    initElements() {
        this.startScreen = document.getElementById('startScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.endScreen = document.getElementById('endScreen');
        this.questionText = document.getElementById('questionText');
        this.player1Answers = document.getElementById('player1Answers').querySelector('.answers-grid');
        this.player2Answers = document.getElementById('player2Answers').querySelector('.answers-grid');
        this.scoreP1 = document.getElementById('scoreP1');
        this.scoreP2 = document.getElementById('scoreP2');
        this.winnerText = document.getElementById('winnerText');
        this.finalScore = document.getElementById('finalScore');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.restartBtn = document.getElementById('restartBtn');

        this.tugRow = document.getElementById('tugRow');
        this.player1Station = document.getElementById('player1Station');
        this.player2Station = document.getElementById('player2Station');
        this.player1Char = document.getElementById('player1Char');
        this.player2Char = document.getElementById('player2Char');
        this.rope = document.getElementById('rope');
        this.ropeCenter = document.getElementById('ropeCenter');
    }

    bindEvents() {
        this.startBtn.onclick = () => this.startGame();
        this.fullscreenBtn.onclick = () => this.toggleFullscreen();
        this.resetBtn.onclick = () => this.resetGame();
        this.restartBtn.onclick = () => this.restartGame();

        // Load soal sesuai pilihan bab ketika mulai
        document.getElementById('chapterSelect').onchange = (e) => {
            const val = e.target.value;
            this.questions = [...questionData[val]];
            this.currentQuestion = 0;
        };
    }

    startGame() {
        if (this.questions.length === 0) {
            // Ambil default bab1
            this.questions = [...questionData['bab1']];
            document.getElementById('chapterSelect').value = 'bab1';
        }
        
        // ✅ SHUFFLE SOAL DI SINI - SETIAP GAME MULAI RANDOM!
        this.questions = this.shuffleQuestions(this.questions);
        
        this.player1Score = 0;
        this.player2Score = 0;
        this.currentQuestion = 0;
        this.gameState = 'playing';
        this.startScreen.classList.remove('active');
        this.gameScreen.classList.add('active');
        this.resetBtn.classList.remove('hidden');
        this.resetAllPositions();
        this.loadQuestion();
    }

    loadQuestion() {
        if (this.currentQuestion >= this.questions.length) this.currentQuestion = 0;

        const q = this.questions[this.currentQuestion];
        this.questionText.textContent = `${this.currentQuestion + 1}. ${q.question}`;

        this.loadAnswers(this.player1Answers, q.answers, q.correct, 1);
        this.loadAnswers(this.player2Answers, q.answers, q.correct, 2);

        this.updateRopeVisual();
    }

    loadAnswers(container, answers, correctIndex, player) {
        container.innerHTML = '';
        // Acak jawaban
        const shuffled = [...answers].sort(() => Math.random() - 0.5);
        shuffled.forEach(answer => {
            const globalIndex = answers.indexOf(answer);
            const btn = document.createElement('button');
            btn.className = 'answer-btn';
            btn.textContent = answer;
            btn.onclick = () => this.handleAnswer(player, globalIndex, correctIndex);
            container.appendChild(btn);
        });
    }

    handleAnswer(player, selectedIndex, correctIndex) {
        const opponent = player === 1 ? 2 : 1;
        const playerScoreKey = player === 1 ? 'player1Score' : 'player2Score';
        const opponentScoreKey = opponent === 1 ? 'player1Score' : 'player2Score';

        // Disable semua tombol jawaban
        document.querySelectorAll('.answer-btn').forEach(btn => btn.disabled = true);

        // Highlight jawaban pilihan pemain
        document.querySelectorAll('.answer-btn').forEach(btn => {
            try {
                const onclickString = btn.onclick.toString();
                const btnPlayerMatch = onclickString.match(/handleAnswer\((\d+),/);
                const btnIndexMatch = onclickString.match(/,(\d+),/);
                if (btnPlayerMatch && btnIndexMatch) {
                    const btnPlayer = parseInt(btnPlayerMatch[1]);
                    const btnIndex = parseInt(btnIndexMatch[1]);
                    if (btnPlayer === player && btnIndex === selectedIndex) {
                        btn.classList.add(selectedIndex === correctIndex ? 'correct' : 'wrong');
                    }
                }
            } catch (e) {}
        });

        if (selectedIndex === correctIndex) {
            this[playerScoreKey]++;
        } else {
            this[opponentScoreKey]++;
        }

        this.updateRopeVisual();

        if (this.player1Score >= this.maxScore || this.player2Score >= this.maxScore) {
            setTimeout(() => this.endGame(), 2000);
        } else {
            setTimeout(() => {
                this.currentQuestion++;
                this.loadQuestion();
            }, 2500);
        }
    }

    updateRopeVisual() {
        this.scoreP1.textContent = `P1: ${this.player1Score}`;
        this.scoreP2.textContent = `P2: ${this.player2Score}`;

        const scoreDiff = this.player2Score - this.player1Score;
        const maxMove = 35;  // ❌ 25→35 - GERAK LEBIH JAUH
        const ropeMove = (scoreDiff / this.maxScore) * maxMove;
        
        this.tugRow.style.transform = `translateX(${ropeMove}%)`;
        const p1Move = ropeMove * -0.7;
        const p2Move = ropeMove * 0.7;
        this.player1Station.style.transform = `translateX(${p1Move}%)`;
        this.player2Station.style.transform = `translateX(${p2Move}%)`;

        const intensity = Math.min(1, Math.abs(scoreDiff) / this.maxScore);
        const scale = 1 + intensity * 0.15;
        this.player1Char.style.transform = `scale(${scale})`;
        this.player2Char.style.transform = `scale(${scale})`;
        
        if (this.player1Score >= this.maxScore) {
            this.ropeCenter.textContent = '🚩'; 
            this.ropeCenter.style.color = '#ff4757';
        } else if (this.player2Score >= this.maxScore) {
            this.ropeCenter.textContent = '🚩'; 
            this.ropeCenter.style.color = '#3742fa';
        } else {
            this.ropeCenter.textContent = '🎀'; 
            this.ropeCenter.style.color = '';
        }
    }

    resetAllPositions() {
        this.tugRow.style.transform = 'translateX(0%)';
        this.player1Station.style.transform = 'translateX(0%)';
        this.player2Station.style.transform = 'translateX(0%)';
        this.rope.style.transform = 'translateX(0%)';
        this.player1Char.style.transform = 'scale(1)';
        this.player2Char.style.transform = 'scale(1)';
        this.ropeCenter.textContent = '🎀';
        this.ropeCenter.style.color = '';
    }

    endGame() {
        this.resetAllPositions();
        this.gameState = 'ended';
        this.gameScreen.classList.remove('active');
        this.endScreen.classList.add('active');

        if (this.player1Score >= this.maxScore) {
            this.winnerText.textContent = '🏆 PEMAIN 1 MENANG!';
            this.finalScore.innerHTML = `<div style="color:#ff6b6b;font-size:1.3em;">P1: ${this.player1Score}</div><div>P2: ${this.player2Score}</div>`;
        } else {
            this.winnerText.textContent = '🏆 PEMAIN 2 MENANG!';
            this.finalScore.innerHTML = `<div>P1: ${this.player1Score}</div><div style="color:#3742fa;font-size:1.3em;">P2: ${this.player2Score}</div>`;
        }
    }

    resetGame() {
        this.player1Score = 0;
        this.player2Score = 0;
        this.currentQuestion = 0;
        // ✅ RESHUFFLE JIKA RESET GAME
        this.questions = this.shuffleQuestions(this.questions);
        this.resetAllPositions();
        this.loadQuestion();
    }

    restartGame() {
        this.resetGame();
        this.endScreen.classList.remove('active');
        this.gameScreen.classList.add('active');
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
}

window.addEventListener('load', () => new TugOfWarGame());
