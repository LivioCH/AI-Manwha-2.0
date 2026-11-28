const scoreInput = document.getElementById("scoreInput");
const scoreText = document.getElementById("scoreText");
const scoreValue = document.getElementById("scoreValue");
const suggestion = document.getElementById("suggestion");

const pie = document.getElementById("pie").getContext("2d");
const radar = document.getElementById("radar").getContext("2d");

scoreInput.addEventListener("input", updateDashboard);
updateDashboard();

function updateDashboard() {
  const score = Number(scoreInput.value);
  scoreText.textContent = score;
  scoreValue.textContent = score;

  drawPie(score);
  drawRadar(score);
  updateDescription(score);
}

/* PIE CHART */
function drawPie(score) {
  pie.clearRect(0, 0, 180, 180);

  pie.beginPath();
  pie.arc(90, 90, 70, 0, Math.PI * 2);
  pie.strokeStyle = "rgba(22,34,58,0.15)";
  pie.lineWidth = 14;
  pie.stroke();

  pie.beginPath();
  pie.arc(90, 90, 70, -Math.PI / 2, (Math.PI * 2 * score) / 100 - Math.PI / 2);
  pie.strokeStyle = "#2f7fff";
  pie.lineWidth = 14;
  pie.lineCap = "round";
  pie.stroke();
}

/* RADAR CHART */
function drawRadar(score) {
  radar.clearRect(0, 0, 260, 260);

  const cx = 130, cy = 130, max = 90;
  const angles = [0, 120, 240].map(a => a * Math.PI / 180);
  const labels = ["有趣度 😂", "情感共鳴 💖", "產品連結度 🛍️"];

  const values = [
    score,
    Math.max(20, score * 0.75),
    Math.max(20, score * 0.6)
  ];

  radar.strokeStyle = "rgba(22,34,58,0.15)";
  for (let i = 1; i <= 4; i++) {
    radar.beginPath();
    angles.forEach((a, j) => {
      const r = (max / 4) * i;
      const x = cx + Math.cos(a - Math.PI / 2) * r;
      const y = cy + Math.sin(a - Math.PI / 2) * r;
      j === 0 ? radar.moveTo(x, y) : radar.lineTo(x, y);
    });
    radar.closePath();
    radar.stroke();
  }

  radar.beginPath();
  values.forEach((v, i) => {
    const r = (v / 100) * max;
    const x = cx + Math.cos(angles[i] - Math.PI / 2) * r;
    const y = cy + Math.sin(angles[i] - Math.PI / 2) * r;
    i === 0 ? radar.moveTo(x, y) : radar.lineTo(x, y);
  });
  radar.closePath();

  radar.fillStyle = "rgba(47,127,255,0.35)";
  radar.strokeStyle = "#2f7fff";
  radar.lineWidth = 3;
  radar.fill();
  radar.stroke();

  radar.fillStyle = "#16223a";
  radar.font = "14px system-ui";
  angles.forEach((a, i) => {
    radar.fillText(
      labels[i],
      cx + Math.cos(a - Math.PI / 2) * (max + 18) - 20,
      cy + Math.sin(a - Math.PI / 2) * (max + 18)
    );
  });
}

/* DESCRIPTION */
function updateDescription(score) {
  if (score < 50) {
    suggestion.innerHTML = `
      😬 <strong>互動效果偏弱</strong><br>
      腳本的有趣度 😂 與情感吸引力 💖 不足，
      產品連結度 🛍️ 的說服力仍需加強。
    `;
  } else if (score < 75) {
    suggestion.innerHTML = `
      🙂 <strong>表現穩定但偏保守</strong><br>
      有趣度 😂 尚可，
      若能強化情感共鳴 💖，效果會更好。
    `;
  } else {
    suggestion.innerHTML = `
      🔥 <strong>行銷潛力極佳</strong><br>
      有趣度 😂、情感共鳴 💖
      與產品訊息 🛍️ 搭配得當，
      非常適合社群平台使用。
    `;
  }
}
