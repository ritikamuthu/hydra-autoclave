const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("level");
const pressureText = document.getElementById("pressure");
const timerText = document.getElementById("timer");
const traysText = document.getElementById("trays");
const message = document.getElementById("message");

let level = 1;
let pressure = 20;
let timer = 120;
let trays = 0;
let totalTrays = 1;
let selectedNode = 0;
let barrier = "CYAN";
let running = false;
let gameOver = false;
let valveCycle = 0;
let interval = null;

const nodes = [
    { x: 260, y: 230, done: false },
    { x: 450, y: 230, done: false },
    { x: 640, y: 230, done: false }
];

const colors = {
    RED: "#ef4444",
    AMBER: "#f59e0b",
    CYAN: "#22d3ee"
};

function updateHUD() {
    levelText.textContent = level;
    pressureText.textContent = pressure;
    timerText.textContent = timer;
    traysText.textContent = `${trays}/${totalTrays}`;
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 500);
    gradient.addColorStop(0, "#0b526b");
    gradient.addColorStop(1, "#062638");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 500);

    // Aqueduct channels
    ctx.fillStyle = "#087e9b";
    ctx.fillRect(0, 370, 900, 130);

    ctx.strokeStyle = "#35c4d5";
    ctx.lineWidth = 3;

    for (let i = 0; i < 900; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i, 400);
        ctx.lineTo(i + 30, 400);
        ctx.stroke();
    }

    // Pipes
    ctx.fillStyle = "#879da7";
    ctx.fillRect(70, 90, 760, 18);
    ctx.fillRect(70, 90, 18, 100);
    ctx.fillRect(812, 90, 18, 100);
}

function drawMachine(node, index) {
    // Machine body
    ctx.fillStyle = node.done ? "#247a52" : "#607d8b";
    ctx.fillRect(node.x - 65, node.y - 55, 130, 115);

    ctx.strokeStyle = "#d5e5ec";
    ctx.lineWidth = 4;
    ctx.strokeRect(node.x - 65, node.y - 55, 130, 115);

    // Machine window
    ctx.fillStyle = "#102f42";
    ctx.beginPath();
    ctx.arc(node.x, node.y - 5, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#54e5f1";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Tray
    ctx.fillStyle = node.done ? "#42e89a" : "#e7e7e7";
    ctx.fillRect(node.x - 20, node.y + 12, 40, 12);

    // Valve
    ctx.save();
    ctx.translate(node.x, node.y - 78);
    ctx.rotate(valveCycle * 0.5);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.moveTo(0, -22);
    ctx.lineTo(0, 22);
    ctx.stroke();
    ctx.restore();

    // Selection
    if (selectedNode === index) {
        ctx.strokeStyle = "#fff36b";
        ctx.lineWidth = 3;
        ctx.strokeRect(node.x - 75, node.y - 90, 150, 165);
    }

    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("NODE " + (index + 1), node.x, node.y + 90);
    ctx.textAlign = "left";
}

function drawBarrier() {
    ctx.fillStyle = colors[barrier];
    ctx.fillRect(430, 125, 40, 12);

    ctx.fillStyle = "white";
    ctx.font = "18px Arial";
    ctx.fillText("BARRIER: " + barrier, 20, 35);
}

function drawPressureMeter() {
    ctx.fillStyle = "#102f42";
    ctx.fillRect(20, 60, 180, 22);

    ctx.fillStyle = pressure >= 40 && pressure <= 70 ? "#22c55e" : "#ef4444";
    ctx.fillRect(20, 60, pressure * 1.8, 22);

    ctx.strokeStyle = "white";
    ctx.strokeRect(20, 60, 180, 22);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("PRESSURE", 20, 53);
}

function drawFloodgate() {
    if (level === 2) {
        ctx.fillStyle = "#795548";
        ctx.fillRect(405, 335, 90, 35);

        ctx.fillStyle = "#e6c18a";
        ctx.font = "13px Arial";
        ctx.fillText("SILTED FLOODGATE", 385, 325);
    }
}

function drawGame() {
    ctx.clearRect(0, 0, 900, 500);

    drawBackground();

    nodes.forEach((node, index) => {
        if (level === 1 && index > 0) return;
        drawMachine(node, index);
    });

    drawBarrier();
    drawPressureMeter();
    drawFloodgate();

    if (!running && !gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(0, 0, 900, 500);

        ctx.fillStyle = "#55e6e6";
        ctx.textAlign = "center";
        ctx.font = "bold 32px Arial";
        ctx.fillText("HYDRA AUTOCLAVE", 450, 175);

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";

        if (level === 1) {
            ctx.fillText("LEVEL 1 - TRAINING", 450, 225);
            ctx.fillText("Keep pressure between 40% and 70%.", 450, 270);
            ctx.fillText("Select the valve and press CYCLE VALVE.", 450, 305);
        } else {
            ctx.fillText("LEVEL 2 - EMERGENCY", 450, 225);
            ctx.fillText("Sterilize all three trays.", 450, 270);
            ctx.fillText("Watch the changing barriers and floodgate.", 450, 305);
        }

        ctx.textAlign = "left";
    }

    if (gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(0, 0, 900, 500);

        ctx.fillStyle = trays === totalTrays ? "#4ade80" : "#ff6b6b";
        ctx.textAlign = "center";
        ctx.font = "bold 36px Arial";

        ctx.fillText(
            trays === totalTrays ? "LEVEL COMPLETED!" : "EMERGENCY FAILED!",
            450,
            240
        );

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText("Press Restart to play again.", 450, 290);
        ctx.textAlign = "left";
    }
}

function startGame() {
    if (running) return;

    running = true;
    gameOver = false;

    document.getElementById("startBtn").style.display = "none";

    message.textContent = "Game started! Adjust the pressure and cycle the valve.";

    interval = setInterval(() => {
        if (!running) return;

        timer--;

        if (timer <= 0) {
            endGame(false);
        }

        updateHUD();
        drawGame();
    }, 1000);

    drawGame();
}

function changePressure(amount) {
    if (!running || gameOver) return;

    pressure += amount;
    pressure = Math.max(0, Math.min(100, pressure));

    updateHUD();
    drawGame();
}

function cycleValve() {
    if (!running || gameOver) return;

    valveCycle++;

    const selected = nodes[selectedNode];

    if (selected.done) {
        message.textContent = "This tray is already sterilized. Select another node.";
        return;
    }

    if (pressure < 40 || pressure > 70) {
        message.textContent = "Unsafe pressure! Keep pressure between 40% and 70%.";
        return;
    }

    if (level === 2 && barrier === "RED") {
        message.textContent = "RED barrier active! Wait for AMBER or CYAN.";
        return;
    }

    selected.done = true;
    trays++;

    message.textContent = "Tray sterilized successfully!";

    updateHUD();
    drawGame();

    if (trays === totalTrays) {
        if (level === 1) {
            endGame(true);
        } else {
            endGame(true);
        }
    }
}

function endGame(success) {
    running = false;
    gameOver = true;

    clearInterval(interval);

    if (success && level === 1) {
        message.textContent = "Level 1 completed! Start Level 2.";
        document.getElementById("startBtn").style.display = "inline-block";
        document.getElementById("startBtn").textContent = "Start Level 2";
    } else if (success) {
        message.textContent = "Excellent! All trays sterilized. You saved the aqueduct!";
    } else {
        message.textContent = "Time is over! Restart and try again.";
    }

    drawGame();
}

function resetGame() {
    clearInterval(interval);

    if (level === 1 && gameOver && trays === totalTrays) {
        level = 2;
        totalTrays = 3;
    } else {
        level = 1;
        totalTrays = 1;
    }

    pressure = 20;
    timer = 120;
    trays = 0;
    selectedNode = 0;
    barrier = "CYAN";
    valveCycle = 0;
    running = false;
    gameOver = false;

    nodes.forEach(node => node.done = false);

    document.getElementById("startBtn").style.display = "inline-block";
    document.getElementById("startBtn").textContent = "Start Game";

    message.textContent = level === 1
        ? "Level 1: Practice the valve and pressure controls."
        : "Level 2: Emergency! Sterilize all three trays.";

    updateHUD();
    drawGame();
}

document.getElementById("upBtn").addEventListener("click", () => {
    changePressure(10);
});

document.getElementById("downBtn").addEventListener("click", () => {
    changePressure(-10);
});

document.getElementById("cycleBtn").addEventListener("click", cycleValve);

document.getElementById("startBtn").addEventListener("click", () => {
    if (level === 1 && gameOver && trays === totalTrays) {
        level = 2;
        totalTrays = 3;
        pressure = 20;
        timer = 120;
        trays = 0;
        selectedNode = 0;
        barrier = "CYAN";
        valveCycle = 0;
        running = false;
        gameOver = false;

        nodes.forEach(node => node.done = false);

        updateHUD();
        message.textContent = "Level 2: Sterilize all three trays!";
        drawGame();
    }

    startGame();
});

document.getElementById("restartBtn").addEventListener("click", resetGame);

canvas.addEventListener("click", event => {
    if (!running || gameOver) return;

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * (canvas.width / rect.width);

    let availableNodes = level === 1 ? 1 : 3;

    for (let i = 0; i < availableNodes; i++) {
        if (Math.abs(x - nodes[i].x) < 75) {
            selectedNode = i;
            message.textContent = "Node " + (i + 1) + " selected.";
            drawGame();
            break;
        }
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "ArrowUp") changePressure(10);
    if (event.key === "ArrowDown") changePressure(-10);
    if (event.key.toLowerCase() === "c") cycleValve();

    if (event.key === "ArrowRight" && level === 2) {
        selectedNode = Math.min(2, selectedNode + 1);
        drawGame();
    }

    if (event.key === "ArrowLeft" && level === 2) {
        selectedNode = Math.max(0, selectedNode - 1);
        drawGame();
    }
});

function changeBarrier() {
    const phases = ["RED", "AMBER", "CYAN"];
    let index = phases.indexOf(barrier);
    barrier = phases[(index + 1) % phases.length];
    drawGame();
}

setInterval(() => {
    if (running && level === 2) {
        changeBarrier();
    }
}, 5000);

updateHUD();
drawGame();