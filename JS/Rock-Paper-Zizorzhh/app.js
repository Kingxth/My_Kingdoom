const userScoreSpan = document.getElementById('user-score');
const compScoreSpan = document.getElementById('comp-score');
const userChoiceDisplay = document.getElementById('user-current-choice');
const compChoiceDisplay = document.getElementById('comp-current-choice');
const resultText = document.getElementById('result-text');
const buttons = document.querySelectorAll('.choice-btn');

let userScore = 0;
let compScore = 0;

const emojis = {
    piedra: '🪨',
    papel: '📄',
    tijera: '✂️'
};

function getComputerChoice() {
    const choices = ['piedra', 'papel', 'tijera'];
    const randomNumber = Math.floor(Math.random() * 3);
    return choices[randomNumber];
}

function play(userChoice) {
    const compChoice = getComputerChoice();
    userChoiceDisplay.textContent = emojis[userChoice];
    compChoiceDisplay.textContent = emojis[compChoice];

    if (userChoice === compChoice) {
        resultText.textContent = `Empate ${userChoice}.`;
        resultText.style.color = '#ffffff';
    } else if (
        (userChoice === 'piedra' && compChoice === 'tijera') ||
        (userChoice === 'papel' && compChoice === 'piedra') ||
        (userChoice === 'tijera' && compChoice === 'papel')
    ) {
        resultText.textContent = `Ganaste ${userChoice} vence a ${compChoice}.`;
        resultText.style.color = '#4ed9a6';
        userScore++;
        userScoreSpan.textContent = userScore;
    } else {
        resultText.textContent = `Perdiste  ${compChoice} vence a ${userChoice}.`;
        resultText.style.color = '#ff6b6b';
        compScore++;
        compScoreSpan.textContent = compScore;
    }
}

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const userChoice = button.getAttribute('data-choice');
        play(userChoice);
    });
});