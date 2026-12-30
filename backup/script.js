

const button = document.getElementById("flipBton");
const coin = document.getElementById("coin");
const resultText = document.getElementById("resultText");

let isFlipping = false;

// Fungsi untuk memicu putaran koin dengan durasi tetap 5 detik
function triggerSpin() {
  if (isFlipping) return;
  flipCoin(5000);
}

function flipCoin(duration) {
  isFlipping = true;
  resultText.textContent = "Spinning...";

  const isHeads = Math.random() < 0.5;
  const result = isHeads ? "Heads" : "Tails";

  // Calculate final rotation: 16 full rotations + final position (0 or 180)
  const fullRotations = 16;
  const finalRotation = fullRotations * 360 + (isHeads ? 0 : 180);
  
  // Set CSS custom property for the animation to use
  coin.style.setProperty('--final-rotation', `${finalRotation}deg`);
  
  // Start animation
  coin.classList.add("flipping");

  // Wait for animation to complete
  setTimeout(() => {
    coin.classList.remove("flipping");
    // Set exact final position (no animation)
    coin.style.transform = isHeads ? "rotateY(0deg)" : "rotateY(180deg)";
    coin.style.removeProperty('--final-rotation');
    
    resultText.textContent = result;
    isFlipping = false;
  }, duration);
}

// Event untuk Komputer (Mouse)
button.addEventListener("click", triggerSpin);

// Event untuk Layar Sentuh (HP)
button.addEventListener("touchstart", (e) => {
  e.preventDefault();
  triggerSpin();
});

