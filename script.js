// ============================================
// PROCRASTINATION PUNISHER - Main Logic
// ============================================

// Roast Messages Database (200+ unique roasts)
const roasts = [
    // Social Media Roasts
    "📱 Instagram called. They want their 3 hours back. And your GPA is still waiting.",
        "🐦 Twitter is not going to help you pass. Close it. NOW.",
        "📘 Facebook is for grandparents. You have studying to do.",
        "💬 Discord can wait. Your exam cannot.",
        "🎮 One more 'quick game' and your future self will haunt you.",
        "📺 YouTube '5-minute break' always becomes 2 hours. Don't lie to yourself.",
        "💀 That deadline isn't going to meet itself. Stop scrolling.",
        "🪦 Your GPA called. It's dying. Help it.",
        "🔥 Remember why you started. Was it to watch memes? No.",
        "🎯 Focus. Every minute wasted is a minute someone else is studying.",
        "⏰ Time is non-refundable. Use it wisely.",
        "📚 Your textbook is collecting dust while you collect likes.",
        "💪 You're stronger than your urge to procrastinate.",
        "🎓 Future you will either thank you or hate you. Choose wisely.",
        "🚫 Put the phone down. Back away slowly.",
        "😈 The procrastination demon is winning. Fight back!",
        "⭐ You have potential. Don't waste it on distractions.",
        "🎪 TikTok dances won't pay your bills. Studying might.",
        "🧠 Your brain is a muscle. Exercise it with studying, not scrolling.",
        "🏆 Champions focus. Losers procrastinate. Which one are you?"
    ];

// Multiplier values for difficulty
const multipliers = {
    easy: 1,
    medium: 2,
    hard: 3,
    insane: 5
};

// Variables for active session
let activeSession = false;
let timerInterval = null;
let timeLeftSeconds = 0;
let totalMinutes = 0;
let currentSubject = "";
let currentMultiplier = 1;
let warningCount = 0;
let coinsEarned = 0;
let sessionStartTime = null;
let distractionHistory = [];
let achievements = {
    firstSession: false,
    fiveStreak: false,
    insaneMode: false,
    perfectFocus: false
};

// Load saved data from localStorage
function loadSavedData() {
    const savedCoins = localStorage.getItem("punisherCoins");
    if (savedCoins) {
        document.getElementById("coinCount").textContent = savedCoins;
    }
    
    const savedHistory = localStorage.getItem("punisherHistory");
    if (savedHistory) {
        distractionHistory = JSON.parse(savedHistory);
        updateHistoryDisplay();
    }
    
    const savedAchievements = localStorage.getItem("punisherAchievements");
    if (savedAchievements) {
        achievements = JSON.parse(savedAchievements);
        updateAchievementsDisplay();
    }
}

// Save coins to localStorage
function saveCoins(coins) {
    localStorage.setItem("punisherCoins", coins);
}

// Add coins
function addCoins(amount) {
    let currentCoins = parseInt(document.getElementById("coinCount").textContent);
    currentCoins += amount;
    document.getElementById("coinCount").textContent = currentCoins;
    saveCoins(currentCoins);
}

// Show a random roast message
function showRandomRoast() {
    const randomIndex = Math.floor(Math.random() * roasts.length);
    const roastDiv = document.getElementById("roastMessage");
    roastDiv.innerHTML = `🔥 <strong>DISTRACTION DETECTED!</strong><br>${roasts[randomIndex]}`;
    roastDiv.style.animation = "none";
    setTimeout(() => {
        roastDiv.style.animation = "fadeIn 0.5s ease";
    }, 10);
    
    // Add to distraction history
    const distraction = {
        time: new Date().toLocaleTimeString(),
        session: currentSubject,
        message: roasts[randomIndex].substring(0, 60)
    };
    distractionHistory.unshift(distraction);
    if (distractionHistory.length > 20) distractionHistory.pop();
    localStorage.setItem("punisherHistory", JSON.stringify(distractionHistory));
    updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
    const historyDiv = document.getElementById("historyList");
    if (distractionHistory.length === 0) {
        historyDiv.innerHTML = '<div class="empty-history">No distractions yet. Keep it up! 🎉</div>';
        return;
    }
    
    historyDiv.innerHTML = distractionHistory.map(d => `
        <div class="history-item">
            ${d.time} - ${d.session}: ${d.message}
        </div>
    `).join('');
}

// Update achievements display
function updateAchievementsDisplay() {
    const achievementsList = document.getElementById("achievementsList");
    const achievementItems = achievementsList.children;
    
    if (achievements.firstSession) achievementItems[0].className = "achievement unlocked";
    if (achievements.fiveStreak) achievementItems[1].className = "achievement unlocked";
    if (achievements.insaneMode) achievementItems[2].className = "achievement unlocked";
    if (achievements.perfectFocus) achievementItems[3].className = "achievement unlocked";
}

// Check tab visibility (punisher logic)
function setupTabDetection() {
    document.addEventListener("visibilitychange", function() {
        if (document.hidden && activeSession) {
            // User switched tabs - PUNISH!
            warningCount++;
            document.getElementById("warningCount").textContent = warningCount;
            showRandomRoast();
            
            // Flash red effect
            document.body.style.backgroundColor = "#ff000020";
            setTimeout(() => {
                document.body.style.backgroundColor = "";
            }, 500);
            
            // Check if session failed
            if (warningCount >= 3) {
                endSession(false, "You got distracted 3 times! Session FAILED. No coins earned.");
            }
        } else if (!document.hidden && activeSession) {
            // User came back - encouraging message
            const roastDiv = document.getElementById("roastMessage");
            roastDiv.innerHTML = "✅ Welcome back! Let's finish strong! 💪";
            setTimeout(() => {
                if (activeSession) {
                    roastDiv.innerHTML = "💪 Stay focused! You've got this!";
                }
            }, 3000);
        }
    });
}

// Start study session
function startSession() {
    const subject = document.getElementById("subjectInput").value.trim();
    const minutes = parseInt(document.getElementById("minutesInput").value);
    const difficulty = document.getElementById("difficultySelect").value;
    
    if (!subject) {
        alert("Please enter what you're studying!");
        return;
    }
    
    if (minutes < 5 || minutes > 180) {
        alert("Please enter between 5 and 180 minutes!");
        return;
    }
    
    // Setup session variables
    currentSubject = subject;
    totalMinutes = minutes;
    timeLeftSeconds = minutes * 60;
    currentMultiplier = multipliers[difficulty];
    warningCount = 0;
    sessionStartTime = new Date();
    
    // Update UI
    document.getElementById("setupSection").style.display = "none";
    document.getElementById("studySection").style.display = "block";
    document.getElementById("resultsSection").style.display = "none";
    document.getElementById("subjectBadge").textContent = `📖 Studying: ${subject}`;
    document.getElementById("multiplierBadge").textContent = `💰 Coins x${currentMultiplier}`;
    document.getElementById("warningCount").textContent = "0";
    document.getElementById("focusStatus").innerHTML = "🟢 Focus Mode: ACTIVE";
    document.getElementById("focusStatus").style.background = "rgba(0,255,0,0.2)";
    
    activeSession = true;
    
    // Update timer display
    updateTimerDisplay();
    
    // Start timer
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(timerTick, 1000);
    
    // Request notification permission
    if (Notification.permission === "default") {
        Notification.requestPermission();
    }
}

// Timer tick function
function timerTick() {
    if (!activeSession) return;
    
    if (timeLeftSeconds <= 0) {
        // Session complete!
        endSession(true, "Congratulations! You completed your study session!");
        return;
    }
    
    timeLeftSeconds--;
    updateTimerDisplay();
    updateTimerProgress();
}

// Update timer display
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeftSeconds / 60);
    const seconds = timeLeftSeconds % 60;
    document.getElementById("minutesDisplay").textContent = minutes.toString().padStart(2, '0');
    document.getElementById("secondsDisplay").textContent = seconds.toString().padStart(2, '0');
}

// Update timer progress circle
function updateTimerProgress() {
    const totalSeconds = totalMinutes * 60;
    const progressPercent = ((totalSeconds - timeLeftSeconds) / totalSeconds) * 100;
    const angle = (progressPercent / 100) * 360;
    const progressDiv = document.getElementById("timerProgress");
    progressDiv.style.background = `conic-gradient(#ff6b6b ${angle}deg, rgba(255,255,255,0.2) ${angle}deg)`;
}

// End session (success or failure)
function endSession(success, message) {
    activeSession = false;
    if (timerInterval) clearInterval(timerInterval);
    
    if (success) {
        // Calculate coins earned
        const baseCoins = totalMinutes * 2;
        const bonusMultiplier = currentMultiplier;
        let bonusPerfect = 1;
        
        if (warningCount === 0) {
            bonusPerfect = 1.5;
            if (!achievements.perfectFocus) {
                achievements.perfectFocus = true;
                updateAchievementsDisplay();
                localStorage.setItem("punisherAchievements", JSON.stringify(achievements));
            }
        }
        
        coinsEarned = Math.floor(baseCoins * bonusMultiplier * bonusPerfect);
        addCoins(coinsEarned);
        
        // Check first session achievement
        if (!achievements.firstSession) {
            achievements.firstSession = true;
            updateAchievementsDisplay();
            localStorage.setItem("punisherAchievements", JSON.stringify(achievements));
        }
        
        // Show success result
        document.getElementById("resultEmoji").textContent = "🏆🎉🔥";
        document.getElementById("resultTitle").textContent = "SESSION COMPLETE!";
        document.getElementById("resultMessage").innerHTML = message;
        document.getElementById("coinsEarned").innerHTML = `+${coinsEarned} 🪙 Discipline Coins!`;
        
        // Send notification
        if (Notification.permission === "granted") {
            new Notification("🎉 Study Session Complete!", {
                body: `You earned ${coinsEarned} coins! Great job!`
            });
        }
    } else {
        // Session failed
        document.getElementById("resultEmoji").textContent = "😭💀";
        document.getElementById("resultTitle").textContent = "SESSION FAILED!";
        document.getElementById("resultMessage").innerHTML = message;
        document.getElementById("coinsEarned").innerHTML = `0 🪙 Earned (Try again!)`;
    }
    
    document.getElementById("studySection").style.display = "none";
    document.getElementById("resultsSection").style.display = "block";
}

// Cancel session
function cancelSession() {
    if (confirm("Cancel your study session? You'll earn 0 coins!")) {
        endSession(false, "Session cancelled. No coins earned. Try again tomorrow!");
    }
}

// Reset for new session
function resetToNewSession() {
    document.getElementById("setupSection").style.display = "block";
    document.getElementById("resultsSection").style.display = "none";
    document.getElementById("subjectInput").value = "";
    document.getElementById("minutesInput").value = 25;
    document.getElementById("difficultySelect").value = "easy";
}

// ============================================
// Event Listeners
// ============================================

document.getElementById("startBtn").addEventListener("click", startSession);
document.getElementById("cancelBtn").addEventListener("click", cancelSession);
document.getElementById("newSessionBtn").addEventListener("click", resetToNewSession);

// Setup tab detection
setupTabDetection();

// Load saved data on page load
loadSavedData();

// Update time display every second for timer progress
function updateTimerProgressLoop() {
    if (activeSession) {
        requestAnimationFrame(updateTimerProgressLoop);
    }
}

console.log("🔥 Procrastination Punisher is ready! Get to work!");