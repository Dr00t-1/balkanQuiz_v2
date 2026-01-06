let quizData = null;
let currentSceneIndex = 0;
let totalScore = 0;
let answers = [];

// Load quiz data
async function loadQuizData() {
    try {
        const response = await fetch('assets/data/balkanometer_quiz.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        quizData = await response.json();
        console.log('Quiz data loaded successfully:', quizData);
        initializeQuiz();
    } catch (error) {
        console.error('Error loading quiz data:', error);
        alert('Error loading quiz. Please make sure balkanometer_quiz.json is available and the server is running.');
    }
}

function initializeQuiz() {
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const continueBtn = document.getElementById('continue-btn');
    
    if (startBtn) {
        startBtn.addEventListener('click', startQuiz);
    }
    
    if (restartBtn) {
        restartBtn.addEventListener('click', restartQuiz);
    }
    
    if (continueBtn) {
        continueBtn.addEventListener('click', proceedToNext);
    }
    
    
    if (quizData && quizData.settings) {
        document.getElementById('total-questions').textContent = quizData.settings.max_scenes || quizData.scenes.length;
    }
}

function startQuiz() {
    currentSceneIndex = 0;
    totalScore = 0;
    answers = [];
    
    document.getElementById('welcome-screen').classList.remove('active');
    document.getElementById('quiz-screen').classList.add('active');
    document.getElementById('results-screen').classList.remove('active');
    
    showScene(0);
}

function showScene(index) {
    if (!quizData || !quizData.scenes) {
        console.error('Quiz data or scenes not available');
        return;
    }
    
    if (index >= quizData.scenes.length) {
        showResults();
        return;
    }
    
    const scene = quizData.scenes[index];
    currentSceneIndex = index;
    
    
    const totalScenes = quizData.scenes.length;
    const progress = ((index + 1) / totalScenes) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('current-question').textContent = index + 1;
    
    
    document.getElementById('scene-title').textContent = scene.title;
    document.getElementById('scene-framework').textContent = scene.framework;
    document.getElementById('scene-text').textContent = scene.text;
    
    // Set scene image from JSON
    const sceneImage = document.getElementById('scene-image');
    sceneImage.src = scene.image;
    sceneImage.alt = scene.title;
    
    
    const choicesContainer = document.getElementById('choices-container');
    choicesContainer.innerHTML = '';
    
    // Hide explanation and show choices
    document.getElementById('explanation-container').style.display = 'none';
    choicesContainer.style.display = 'flex';
    
    scene.choices.forEach(choice => {
        const choiceBtn = document.createElement('button');
        choiceBtn.className = 'choice-btn';
        choiceBtn.textContent = choice.text;
        choiceBtn.addEventListener('click', () => selectChoice(choice.points, index, choice.id));
        choicesContainer.appendChild(choiceBtn);
    });
}

function selectChoice(points, sceneIndex, choiceId) {
    totalScore += points;
    answers.push({
        sceneIndex: sceneIndex,
        points: points,
        choiceId: choiceId
    });
    
    // Show explanation
    const scene = quizData.scenes[sceneIndex];
    const explanationText = scene.Explenation || scene.Explanation || ''; // Handle typo in JSON
    
    if (explanationText) {
        // Hide choices and show explanation
        document.getElementById('choices-container').style.display = 'none';
        document.getElementById('explanation-text').textContent = explanationText;
        document.getElementById('explanation-container').style.display = 'block';
    } else {
        // If no explanation, proceed directly
        proceedToNext();
    }
}

function proceedToNext() {
    // Hide explanation
    document.getElementById('explanation-container').style.display = 'none';
    
    // Move to next scene or show results
    if (currentSceneIndex < quizData.scenes.length - 1) {
        setTimeout(() => {
            showScene(currentSceneIndex + 1);
        }, 300);
    } else {
        setTimeout(() => {
            showResults();
        }, 300);
    }
}

function showResults() {
    document.getElementById('quiz-screen').classList.remove('active');
    document.getElementById('results-screen').classList.add('active');
    
    // pct calc
    const maxScore = quizData.scenes.length * 2; 
    const percentage = Math.round((totalScore / maxScore) * 100);
    
    // updating the display
    document.getElementById('score-percentage').textContent = percentage + '%';
    
    // updating the meter
    document.getElementById('meter-needle').style.width = percentage + '%';
    
    // tiers 
    let tier;
    if (percentage >= 70) {
        tier = quizData.results[2]; // The Balkan Soul
    } else if (percentage >= 38) {
        tier = quizData.results[1]; // The Coffee Diplomat
    } else {
        tier = quizData.results[0]; // The Confused Tourist
    }
    
    // Updating the tier display
    document.getElementById('tier-title').textContent = tier.title;
    document.getElementById('tier-description').textContent = tier.description;
    document.getElementById('tier-range').textContent = `Score Range: ${tier.range}`;
    // Set tier avatar image from JSON
    const tierImage = document.getElementById('tier-image');
    tierImage.src = tier.avatar;
    tierImage.alt = tier.title;
    
    animateScore(percentage);
}

function animateScore(targetPercentage) {
    const scoreElement = document.getElementById('score-percentage');
    let currentPercentage = 0;
    const increment = 1;
    const duration = 1500; // 1.5 seconds
    const steps = duration / 16; // 60fps
    const stepIncrement = targetPercentage / steps;
    
    const interval = setInterval(() => {
        currentPercentage += stepIncrement;
        if (currentPercentage >= targetPercentage) {
            currentPercentage = targetPercentage;
            clearInterval(interval);
        }
        scoreElement.textContent = Math.round(currentPercentage) + '%';
    }, 16);
}

function restartQuiz() {
    startQuiz();
}


loadQuizData();

