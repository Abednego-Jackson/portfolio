document.addEventListener("DOMContentLoaded", () => {
  // 1. Dynamic Footer Year
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // 2. Dark / Light Theme Toggle
  const themeToggle = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
  rootEl.setAttribute("data-theme", savedTheme);
  themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";

  themeToggle.addEventListener("click", () => {
    const current = rootEl.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    rootEl.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
  });

  // 3. Mobile Navigation Drawer
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  // 4. Project Category Filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // 5. Subtle 3D CSS Tilt Effect on Cards
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg)";
    });
  });

  // 6. Contact Form Validation & Feedback
  const contactForm = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email.includes("@") || !message) {
      feedback.style.color = "#f87171";
      feedback.textContent = "Please complete all fields with a valid email address.";
      return;
    }

    feedback.style.color = "#34d399";
    feedback.textContent = `Thank you, ${name}! Your message has been validated and prepared.`;
    contactForm.reset();
  });

  // 7. Interactive 3D Geospatial Wireframe Globe (Three.js)
  initThreeHero();
});

function initThreeHero() {
  const canvas = document.getElementById("hero-3d-canvas");
  const container = canvas ? canvas.parentElement : null;
  if (!canvas || !container || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.z = 4.2;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Outer Wireframe Icosahedron (GIS/Network Globe)
  const outerGeo = new THREE.IcosahedronGeometry(1.45, 2);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const globeMesh = new THREE.Mesh(outerGeo, outerMat);
  scene.add(globeMesh);

  // Inner Glowing Core
  const innerGeo = new THREE.IcosahedronGeometry(0.85, 1);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
  });
  const coreMesh = new THREE.Mesh(innerGeo, innerMat);
  scene.add(coreMesh);

  // Orbiting Ring
  const ringGeo = new THREE.TorusGeometry(1.9, 0.015, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.45,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2.6;
  ringMesh.rotation.y = 0.25;
  scene.add(ringMesh);

  // Pointer Drag & Hover Interaction
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotX = 0;
  let targetRotY = 0;

  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    targetRotY += dx * 0.008;
    targetRotX += dy * 0.008;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  // Responsive Resize
  window.addEventListener("resize", () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    globeMesh.rotation.y += 0.004 + (targetRotY - globeMesh.rotation.y) * 0.05;
    globeMesh.rotation.x += (targetRotX - globeMesh.rotation.x) * 0.05;
    coreMesh.rotation.y -= 0.006;
    ringMesh.rotation.z += 0.003;
    renderer.render(scene, camera);
  }

  animate();
}