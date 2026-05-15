const jobs = [
  {
    date: "2022.11 至今",
    field: "肿瘤疫苗",
    title: "中国科学院杭州医学研究所 · 科研助理",
    summary:
      "负责细胞、动物、免疫检测和适配体筛选相关实验，并承担实验室运行、采购、报销和项目组织工作。",
    points: [
      "开展原代细胞提取、培养、建库、冻存、复苏和给药处理。",
      "通过流式检测细胞表面蛋白变化，通过 ELISpot 检测 INF-r 相关免疫反应。",
      "建立小鼠肿瘤模型，结合小鼠成像和游标卡尺监测肿瘤大小，评估疫苗抗肿瘤效果。",
      "开发人的 PBMC 免疫检测方法，并根据文献设计、执行和记录实验。",
      "完成基于磁珠的适配体筛选全流程，累计 200 余靶标，并持续优化筛选方法。",
      "熟练使用 PCR、qPCR、酶标仪、流式、SPR、电泳和小鼠成像仪等仪器。"
    ]
  }
];

const state = {
  pointerX: window.innerWidth / 2,
  pointerY: window.innerHeight / 2,
  auraX: window.innerWidth / 2,
  auraY: window.innerHeight / 2
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setYear() {
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
}

function setupTimeline() {
  const buttons = [...document.querySelectorAll(".timeline-tab")];
  const date = document.querySelector("#job-date");
  const field = document.querySelector("#job-field");
  const title = document.querySelector("#job-title");
  const summary = document.querySelector("#job-summary");
  const points = document.querySelector("#job-points");

  const renderJob = (index) => {
    const job = jobs[index];
    buttons.forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

    date.textContent = job.date;
    field.textContent = job.field;
    title.textContent = job.title;
    summary.textContent = job.summary;
    points.innerHTML = job.points.map((point) => `<li>${point}</li>`).join("");
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => renderJob(Number(button.dataset.job)));
  });
}

function setupSkillFilter() {
  const filters = [...document.querySelectorAll(".filter-btn")];
  const chips = [...document.querySelectorAll(".skill-chip")];

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const selected = filter.dataset.filter;
      filters.forEach((item) => item.classList.toggle("active", item === filter));

      chips.forEach((chip) => {
        const matches = selected === "all" || chip.dataset.category === selected;
        chip.classList.toggle("is-muted", !matches);
        chip.classList.toggle("is-highlighted", matches && selected !== "all");
      });
    });
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.toggle("is-highlighted");
    });
  });
}

function setupScrollProgress() {
  const bar = document.querySelector(".progress-bar");
  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable <= 0 ? 0 : (window.scrollY / scrollable) * 100;
    bar.style.width = `${Math.min(100, progress)}%`;
  };

  document.addEventListener("scroll", update, { passive: true });
  update();
}

function setupPointerEffects() {
  const aura = document.querySelector(".cursor-aura");
  const tiltTarget = document.querySelector("[data-tilt]");

  window.addEventListener(
    "pointermove",
    (event) => {
      state.pointerX = event.clientX;
      state.pointerY = event.clientY;

      if (!tiltTarget || window.innerWidth < 900) return;
      const rect = tiltTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      tiltTarget.style.transform = `rotateX(${y * -5}deg) rotateY(${x * 7}deg)`;
    },
    { passive: true }
  );

  if (tiltTarget) {
    tiltTarget.addEventListener("pointerleave", () => {
      tiltTarget.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  const animateAura = () => {
    state.auraX += (state.pointerX - state.auraX) * 0.14;
    state.auraY += (state.pointerY - state.auraY) * 0.14;
    aura.style.left = `${state.auraX}px`;
    aura.style.top = `${state.auraY}px`;
    requestAnimationFrame(animateAura);
  };

  if (!prefersReducedMotion) animateAura();
}

function setupBioCanvas() {
  const canvas = document.querySelector("#bio-canvas");
  const context = canvas.getContext("2d");
  const particles = [];
  const colors = ["#37e6d4", "#b7ff5a", "#ff7c67", "#ffd166", "#5aa8ff"];
  let width = 0;
  let height = 0;
  let animationFrame = null;

  const resize = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    particles.length = 0;

    const count = Math.min(90, Math.max(38, Math.floor(width / 18)));
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.7 + 0.8,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        color: colors[index % colors.length]
      });
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;

    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;

      context.beginPath();
      context.fillStyle = particle.color;
      context.globalAlpha = 0.78;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();

      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
        const next = particles[nextIndex];
        const dx = particle.x - next.x;
        const dy = particle.y - next.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 120) {
          context.beginPath();
          context.strokeStyle = particle.color;
          context.globalAlpha = (1 - distance / 120) * 0.22;
          context.moveTo(particle.x, particle.y);
          context.lineTo(next.x, next.y);
          context.stroke();
        }
      }
    });

    context.globalAlpha = 1;
    animationFrame = requestAnimationFrame(draw);
  };

  resize();
  if (!prefersReducedMotion) draw();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resize();
    if (!prefersReducedMotion) draw();
  });
}

setYear();
setupTimeline();
setupSkillFilter();
setupScrollProgress();
setupPointerEffects();
setupBioCanvas();
