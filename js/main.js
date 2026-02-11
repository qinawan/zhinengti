// Initialize Lucide Icons
lucide.createIcons();

// Particle Configuration
(async () => {
    await tsParticles.load({
        id: "tsparticles",
        options: {
            background: {
                color: {
                    value: "#0f172a", // Dark blue/slate background
                },
            },
            fpsLimit: 120,
            interactivity: {
                events: {
                    onClick: {
                        enable: true,
                        mode: "push",
                    },
                    onHover: {
                        enable: true,
                        mode: "repulse",
                    },
                    resize: true,
                },
                modes: {
                    push: {
                        quantity: 4,
                    },
                    repulse: {
                        distance: 100,
                        duration: 0.4,
                    },
                },
            },
            particles: {
                color: {
                    value: "#ffffff",
                },
                links: {
                    color: "#ffffff",
                    distance: 150,
                    enable: true,
                    opacity: 0.2, // Subtle links
                    width: 1,
                },
                move: {
                    direction: "none",
                    enable: true,
                    outModes: {
                        default: "bounce",
                    },
                    random: false,
                    speed: 1, // Slow, elegant movement
                    straight: false,
                },
                number: {
                    density: {
                        enable: true,
                        area: 800,
                    },
                    value: 80,
                },
                opacity: {
                    value: 0.3,
                },
                shape: {
                    type: "circle",
                },
                size: {
                    value: { min: 1, max: 3 },
                },
            },
            detectRetina: true,
        },
    });
})();

// AI Robot Interaction Logic
const robotContainer = document.getElementById('aiRobot');
const eyeLeft = document.getElementById('eyeLeft');
const eyeRight = document.getElementById('eyeRight');
const speechBubble = document.getElementById('robotSpeech');

// Eye Tracking
document.addEventListener('mousemove', (e) => {
    if (!eyeLeft || !eyeRight) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const moveEye = (eye) => {
        const rect = eye.getBoundingClientRect();
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;

        const angle = Math.atan2(mouseY - eyeCenterY, mouseX - eyeCenterX);
        const distance = Math.min(3, Math.hypot(mouseX - eyeCenterX, mouseY - eyeCenterY) / 20); // Limit movement distance

        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        eye.style.transform = `translate(${x}px, ${y}px)`;
    };

    moveEye(eyeLeft);
    moveEye(eyeRight);
});

// Click Interaction
if (robotContainer) {
    robotContainer.addEventListener('click', () => {
        // Show speech bubble
        speechBubble.style.opacity = '1';
        speechBubble.style.transform = 'translateY(-10px)';
        
        // Random messages
        const messages = [
            "你好呀！我是你的智能助手~",
            "点击下方卡片开启旅程吧！",
            "今天想探索什么新功能？",
            "粒子效果是不是很酷？✨"
        ];
        speechBubble.innerText = messages[Math.floor(Math.random() * messages.length)];

        // Hide after 3 seconds
        setTimeout(() => {
            speechBubble.style.opacity = '0';
            speechBubble.style.transform = 'translateY(0)';
        }, 3000);
        
        // Add a little shake animation
        robotContainer.style.animation = 'none';
        robotContainer.offsetHeight; /* trigger reflow */
        robotContainer.style.animation = 'bounce 0.5s ease';
    });
}
