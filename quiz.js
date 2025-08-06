function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion() {
    // Randomly choose which variable to solve for: 0=Percentage, 1=Base, 2=Rate
    const type = getRandomInt(0, 2);
    let percentage, base, rate, questionText, correctAnswer, answerUnit;

    // Generate random values
    base = getRandomInt(10, 200);
    rate = getRandomInt(5, 90); // as percent
    percentage = Math.round(base * rate / 100);

    if (type === 0) {
        // Solve for Percentage
        questionText = `What is the Percentage if Base = <b>${base}</b> and Rate = <b>${rate}%</b>?`;
        correctAnswer = percentage;
        answerUnit = '';
    } else if (type === 1) {
        // Solve for Base
        questionText = `What is the Base if Percentage = <b>${percentage}</b> and Rate = <b>${rate}%</b>?`;
        correctAnswer = Math.round((percentage * 100) / rate);
        answerUnit = '';
    } else {
        // Solve for Rate
        questionText = `What is the Rate (%) if Percentage = <b>${percentage}</b> and Base = <b>${base}</b>?`;
        correctAnswer = Math.round((percentage / base) * 100);
        answerUnit = '%';
    }

    // Generate 3 wrong answers
    let choices = [correctAnswer];
    while (choices.length < 4) {
        let wrong;
        if (type === 2) {
            wrong = correctAnswer + getRandomInt(-15, 15);
        } else {
            wrong = correctAnswer + getRandomInt(-30, 30);
        }
        if (wrong !== correctAnswer && wrong > 0 && !choices.includes(wrong)) {
            choices.push(wrong);
        }
    }
    // Shuffle choices
    choices = choices.sort(() => Math.random() - 0.5);

    return {
        questionText,
        choices: choices.map(c => c + answerUnit),
        correct: (correctAnswer + answerUnit).toString(),
        type // add type
    };
}

function generateSampleProblem(type) {
    let percentage, base, rate, questionText, solution, explanation;
    base = getRandomInt(10, 200);
    rate = getRandomInt(5, 90);
    percentage = Math.round(base * rate / 100);
    if (type === 0) {
        // Solve for Percentage
        questionText = `What is the Percentage if Base = <b>${base}</b> and Rate = <b>${rate}%</b>?`;
        solution = `Percentage = Base × Rate = ${base} × ${rate}% = ${base} × ${rate/100} = <b>${percentage}</b>`;
        explanation = `To find the percentage, multiply the base by the rate (as a decimal). So, ${base} × ${rate/100} = ${percentage}.`;
    } else if (type === 1) {
        // Solve for Base
        questionText = `What is the Base if Percentage = <b>${percentage}</b> and Rate = <b>${rate}%</b>?`;
        const baseCalc = Math.round((percentage * 100) / rate);
        solution = `Base = Percentage ÷ Rate = ${percentage} ÷ ${rate}% = ${percentage} ÷ ${rate/100} = <b>${baseCalc}</b>`;
        explanation = `To find the base, divide the percentage by the rate (as a decimal). So, ${percentage} ÷ ${rate/100} = ${baseCalc}.`;
    } else {
        // Solve for Rate
        questionText = `What is the Rate (%) if Percentage = <b>${percentage}</b> and Base = <b>${base}</b>?`;
        const rateCalc = Math.round((percentage / base) * 100);
        solution = `Rate = Percentage ÷ Base = ${percentage} ÷ ${base} = ${(percentage/base).toFixed(2)} → <b>${rateCalc}%</b>`;
        explanation = `To find the rate, divide the percentage by the base, then multiply by 100 to get the percent. So, (${percentage} ÷ ${base}) × 100 = ${rateCalc}%.`;
    }
    return { questionText, solution, explanation };
}

const questionDiv = document.getElementById('question');
const choicesDiv = document.getElementById('choices');
const feedbackDiv = document.getElementById('feedback');
const nextBtn = document.getElementById('next-btn');

const sampleBtn = document.getElementById('sample-problem-btn');
const sampleSection = document.getElementById('sample-problem-section');
const sampleProblemDiv = document.getElementById('sample-problem');
const sampleSolutionDiv = document.getElementById('sample-solution');
const sampleExplanationDiv = document.getElementById('sample-explanation');

const userInput = document.getElementById('username');
const userDisplay = document.getElementById('user-display');

let quizActive = false;

function setQuizActive(active) {
    quizActive = active;
    // Enable/disable choice buttons
    const buttons = document.querySelectorAll('.choice-btn');
    buttons.forEach(btn => btn.disabled = !active);
    // Enable/disable sample problem button
    sampleBtn.disabled = !active;
}

userInput.addEventListener('input', function() {
    if (userInput.value.trim() !== '') {
        userDisplay.textContent = `Player: ${userInput.value}`;
        if (!quizActive) {
            setQuizActive(true);
        }
        // Reset score and show a new question when name is changed
        score = 0;
        updateScoreDisplay();
        showQuestion();
    } else {
        userDisplay.textContent = '';
        setQuizActive(false);
        // Reset score when name is cleared
        score = 0;
        updateScoreDisplay();
    }
});

let currentCorrect = '';
let currentType = 0; // 0=Percentage, 1=Base, 2=Rate
let score = 0;
const scoreDiv = document.getElementById('score');

function updateScoreDisplay() {
    scoreDiv.textContent = `Score: ${score}`;
}

function showQuestion() {
    const q = generateQuestion();
    questionDiv.innerHTML = q.questionText;
    choicesDiv.innerHTML = '';
    feedbackDiv.textContent = '';
    nextBtn.style.display = 'none';
    currentCorrect = q.correct;
    currentType = q.type;
    q.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.innerHTML = choice;
        btn.onclick = () => {
            if (quizActive) selectAnswer(choice, btn);
        };
        btn.disabled = !quizActive;
        choicesDiv.appendChild(btn);
    });
    updateScoreDisplay();
    sampleBtn.disabled = !quizActive;
}

function selectAnswer(selected, btn) {
    const buttons = document.querySelectorAll('.choice-btn');
    buttons.forEach(btn => btn.disabled = true);
    // Hide the example problem section
    sampleSection.style.display = 'none';
    let isCorrect = false;
    if (selected === currentCorrect) {
        feedbackDiv.textContent = 'Correct!';
        feedbackDiv.style.color = 'green';
        score += 1;
        isCorrect = true;
    } else {
        feedbackDiv.textContent = `Wrong! Correct answer: ${currentCorrect}`;
        feedbackDiv.style.color = 'red';
        score -= 1;
    }
    updateScoreDisplay();
    // Automatically proceed to next question after 1.2 seconds
    setTimeout(() => {
        showQuestion();
    }, 1200);
}

sampleBtn.onclick = function() {
    const sample = generateSampleProblem(currentType);
    sampleSection.style.display = 'block';
    sampleProblemDiv.innerHTML = sample.questionText;
    sampleSolutionDiv.innerHTML = '<b>Solution:</b> ' + sample.solution;
    sampleExplanationDiv.innerHTML = '<b>Explanation:</b> ' + sample.explanation;
};

// Start the first question
showQuestion();

// On page load, disable sampleBtn and all choice buttons until name is entered
window.addEventListener('DOMContentLoaded', function() {
    setQuizActive(false);
});