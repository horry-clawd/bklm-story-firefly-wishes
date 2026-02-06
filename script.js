// ===== Story Text Content =====
const storyText = {
    scene1: `One warm evening, just as the sun painted the sky in shades of pink and gold, Baby Korn and Little Martin sat together in the garden.

"Look!" whispered Korn, pointing at the tall grass. "Lights!"`,

    scene2: `Tiny golden lights began to dance around them — fireflies! 

Martin's eyes grew wide with wonder. "They're like little stars that came down to play!"

The fireflies seemed to understand. They swirled closer, glowing brighter...`,

    scene3: `Baby Korn cupped her tiny hands together, and a single firefly landed gently on her palm. It glowed so bright!

"Make a wish," Martin whispered, taking her hand.

Together, eyes closed tight, they made the same wish...`
};

// ===== DOM Elements =====
const soundToggle = document.getElementById('soundToggle');
const bgMusic = document.getElementById('bgMusic');
const sparkleSound = document.getElementById('sparkleSound');
const magicSound = document.getElementById('magicSound');
const startBtn = document.getElementById('startBtn');
const replayBtn = document.getElementById('replayBtn');
const wishCounter = document.getElementById('wishCounter');

// ===== State =====
let isMuted = true;
let wishCount = 0;
const totalWishes = 5;

// ===== Sound Control =====
soundToggle.addEventListener('click', () => {
    isMuted = !isMuted;
    soundToggle.classList.toggle('muted', isMuted);
    
    if (isMuted) {
        bgMusic.pause();
    } else {
        bgMusic.volume = 0.3;
        bgMusic.play().catch(() => {});
    }
});

function playSound(sound, volume = 0.5) {
    if (!isMuted) {
        sound.currentTime = 0;
        sound.volume = volume;
        sound.play().catch(() => {});
    }
}

// ===== Firefly Creation =====
function createFirefly(container, interactive = false) {
    const firefly = document.createElement('div');
    firefly.className = 'firefly' + (interactive ? ' interactive' : '');
    
    // Random position
    firefly.style.left = Math.random() * 90 + 5 + '%';
    firefly.style.top = Math.random() * 70 + 10 + '%';
    
    // Random animation delay and duration
    firefly.style.animationDelay = Math.random() * 5 + 's';
    firefly.style.animationDuration = 5 + Math.random() * 5 + 's';
    
    if (interactive) {
        firefly.addEventListener('click', (e) => {
            e.stopPropagation();
            catchFirefly(firefly);
        });
        
        // Touch support
        firefly.addEventListener('touchstart', (e) => {
            e.preventDefault();
            catchFirefly(firefly);
        }, { passive: false });
    }
    
    container.appendChild(firefly);
    return firefly;
}

function catchFirefly(firefly) {
    if (firefly.classList.contains('caught')) return;
    
    firefly.classList.add('caught');
    playSound(sparkleSound, 0.4);
    
    wishCount++;
    updateWishCounter();
    
    // Remove after animation
    setTimeout(() => {
        firefly.remove();
        
        // Check if all wishes caught
        if (wishCount >= totalWishes) {
            setTimeout(() => {
                const nextBtn = document.getElementById('scene2Next');
                nextBtn.classList.remove('hidden');
                playSound(magicSound, 0.5);
                
                // Hide hint
                const hint = document.querySelector('.hint-text');
                if (hint) hint.style.opacity = '0';
            }, 500);
        } else {
            // Spawn a new one
            setTimeout(() => {
                const container = document.getElementById('scene2Fireflies');
                createFirefly(container, true);
            }, 1000);
        }
    }, 500);
}

function updateWishCounter() {
    const countSpan = wishCounter.querySelector('.wish-count');
    countSpan.textContent = wishCount;
    
    // Little celebration animation
    wishCounter.style.transform = 'scale(1.1)';
    setTimeout(() => {
        wishCounter.style.transform = 'scale(1)';
    }, 200);
}

function populateFireflies(containerId, count, interactive = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // Clear existing
    container.innerHTML = '';
    if (interactive) {
        container.innerHTML = '<p class="hint-text">✨ Tap the fireflies! ✨</p>';
    }
    
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            createFirefly(container, interactive);
        }, i * 200);
    }
}

// ===== Typewriter Effect =====
function typeWriter(element, text, speed = 30) {
    return new Promise(resolve => {
        element.textContent = '';
        let i = 0;
        
        function type() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                resolve();
            }
        }
        
        type();
    });
}

// ===== Scene Navigation =====
function goToScene(sceneId) {
    // Hide all scenes
    document.querySelectorAll('.scene').forEach(scene => {
        scene.classList.remove('active');
    });
    
    // Show target scene
    const targetScene = document.getElementById(sceneId);
    if (targetScene) {
        targetScene.classList.add('active');
        
        // Trigger scene-specific actions
        setTimeout(() => {
            initScene(sceneId);
        }, 500);
    }
}

function initScene(sceneId) {
    switch(sceneId) {
        case 'scene1':
            populateFireflies('scene1Fireflies', 15);
            typeWriter(document.getElementById('text1'), storyText.scene1, 25);
            break;
            
        case 'scene2':
            wishCount = 0;
            updateWishCounter();
            populateFireflies('scene2Fireflies', 8, true);
            typeWriter(document.getElementById('text2'), storyText.scene2, 25);
            // Reset next button
            document.getElementById('scene2Next').classList.add('hidden');
            break;
            
        case 'scene3':
            populateFireflies('scene3Fireflies', 25);
            typeWriter(document.getElementById('text3'), storyText.scene3, 25);
            playSound(magicSound, 0.5);
            break;
            
        case 'ending':
            populateFireflies('endingFireflies', 30);
            playSound(magicSound, 0.6);
            break;
    }
}

// ===== Event Listeners =====
startBtn.addEventListener('click', () => {
    goToScene('scene1');
    
    // Try to start music
    if (!isMuted) {
        bgMusic.play().catch(() => {});
    }
});

replayBtn.addEventListener('click', () => {
    goToScene('titleScreen');
    populateFireflies('titleFireflies', 20);
});

// Next buttons
document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const nextScene = btn.dataset.next;
        if (nextScene) {
            goToScene(nextScene);
        }
    });
});

// ===== Image Loading =====
document.querySelectorAll('.story-image').forEach(img => {
    if (img.complete) {
        img.classList.add('loaded');
    } else {
        img.addEventListener('load', () => {
            img.classList.add('loaded');
        });
    }
});

// ===== Parallax Effect on Mouse Move =====
document.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    
    document.querySelectorAll('.scene.active .firefly').forEach(firefly => {
        const speed = Math.random() * 0.5 + 0.5;
        firefly.style.transform = `translate(${moveX * speed}px, ${moveY * speed}px)`;
    });
});

// ===== Touch Parallax =====
let lastTouchX = 0;
let lastTouchY = 0;

document.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    const moveX = (touch.clientX - lastTouchX) * 0.1;
    const moveY = (touch.clientY - lastTouchY) * 0.1;
    
    lastTouchX = touch.clientX;
    lastTouchY = touch.clientY;
});

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    // Populate title screen fireflies
    populateFireflies('titleFireflies', 20);
    
    // Add muted class initially
    soundToggle.classList.add('muted');
    
    // Preload sounds
    bgMusic.load();
    sparkleSound.load();
    magicSound.load();
});

// ===== Handle visibility change (pause music when tab hidden) =====
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        bgMusic.pause();
    } else if (!isMuted) {
        bgMusic.play().catch(() => {});
    }
});

// ===== Prevent zoom on double tap (iOS) =====
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);
