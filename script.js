/* -------------------------------------------------------------
 * associationcaptive.com — Anti-Gravity Layout Logic
 * Interactive Controls, Dynamic SVG Diagrams, & Actuarial Engine
 * ------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initHeroSimulation();
  initTechConsole();
  initFeasibilityCalculator();
  initConsultationForm();
});

/* -------------------------------------------------------------
 * 1. Header Scroll Tracking
 * ------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");

  window.addEventListener("scroll", () => {
    // Header shrink
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }

    // Nav active link tracking
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 120) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").slice(1) === current) {
        link.classList.add("active");
      }
    });
  });
}

/* -------------------------------------------------------------
 * 2. Hero Interactive SVG Simulation
 * ------------------------------------------------------------- */
function initHeroSimulation() {
  const svg = document.getElementById("hero-svg");
  const connectionsGroup = document.getElementById("connections-group");
  const nodesGroup = document.getElementById("nodes-group");
  const packetsGroup = document.getElementById("packets-group");
  const coreGroup = document.getElementById("core-group");

  if (!svg) return;

  const width = 500;
  const height = 500;
  const cx = width / 2;
  const cy = height / 2;
  const nodeCount = 6;
  const radius = 160;

  const memberLabels = [
    "MEMBER GROUP A (MED)",
    "MEMBER GROUP B (LOGISTICS)",
    "MEMBER GROUP C (TECH)",
    "MEMBER GROUP D (BUILDERS)",
    "MEMBER GROUP E (FINANCIAL)",
    "MEMBER GROUP F (SERVICES)"
  ];

  const nodes = [];
  const connections = [];

  // Generate nodes around the center core
  for (let i = 0; i < nodeCount; i++) {
    const angle = (i * 2 * Math.PI) / nodeCount - Math.PI / 2;
    const nx = cx + radius * Math.cos(angle);
    const ny = cy + radius * Math.sin(angle);

    nodes.push({
      id: i,
      x: nx,
      y: ny,
      label: memberLabels[i],
      angle: angle,
      packetInterval: 1200 + Math.random() * 800, // randomized flow offsets
      lastPacket: 0
    });
  }

  // Draw connection paths from members to Core
  nodes.forEach((node) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    // Draw straight line to the core boundary
    path.setAttribute("d", `M ${node.x} ${node.y} L ${cx} ${cy}`);
    path.setAttribute("stroke", "url(#line-gradient)");
    path.setAttribute("stroke-width", "1.5");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-dasharray", "4,6");
    path.setAttribute("id", `connection-${node.id}`);
    path.style.transition = "stroke-width 0.3s, stroke 0.3s";
    connectionsGroup.appendChild(path);
  });

  // Draw Nodes
  nodes.forEach((node) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "member-node-group");
    g.setAttribute("style", "cursor: pointer;");
    
    // Outer border ring
    const outerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    outerCircle.setAttribute("cx", node.x);
    outerCircle.setAttribute("cy", node.y);
    outerCircle.setAttribute("r", "14");
    outerCircle.setAttribute("fill", "#FFFFFF");
    outerCircle.setAttribute("stroke", "#0F172A");
    outerCircle.setAttribute("stroke-width", "1.5");
    outerCircle.setAttribute("id", `node-outer-${node.id}`);
    outerCircle.style.transition = "transform 0.3s, stroke 0.3s, fill 0.3s";
    g.appendChild(outerCircle);

    // Inner tech bullet
    const innerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    innerCircle.setAttribute("cx", node.x);
    innerCircle.setAttribute("cy", node.y);
    innerCircle.setAttribute("r", "5");
    innerCircle.setAttribute("fill", "#0D9488");
    innerCircle.setAttribute("id", `node-inner-${node.id}`);
    g.appendChild(innerCircle);

    // Text Label offset nicely
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    const textDist = 28;
    const lx = node.x + textDist * Math.cos(node.angle);
    const ly = node.y + textDist * Math.sin(node.angle) + 4;
    
    label.setAttribute("x", lx);
    label.setAttribute("y", ly);
    label.setAttribute("font-family", "'JetBrains Mono', monospace");
    label.setAttribute("font-size", "7.5");
    label.setAttribute("font-weight", "500");
    label.setAttribute("fill", "#64748B");
    
    // Align label depending on side
    if (Math.cos(node.angle) > 0.1) {
      label.setAttribute("text-anchor", "start");
    } else if (Math.cos(node.angle) < -0.1) {
      label.setAttribute("text-anchor", "end");
    } else {
      label.setAttribute("text-anchor", "middle");
    }
    
    label.textContent = node.label;
    g.appendChild(label);

    // Hover events: Increase flow activity, visually expand node
    g.addEventListener("mouseenter", () => {
      outerCircle.setAttribute("fill", "#CCFBF1");
      outerCircle.setAttribute("stroke", "#0D9488");
      outerCircle.setAttribute("r", "16");
      
      const conn = document.getElementById(`connection-${node.id}`);
      if (conn) {
        conn.setAttribute("stroke-width", "3");
        conn.setAttribute("stroke", "#0D9488");
      }
      
      // Speed up flow
      node.packetInterval = 400;
    });

    g.addEventListener("mouseleave", () => {
      outerCircle.setAttribute("fill", "#FFFFFF");
      outerCircle.setAttribute("stroke", "#0F172A");
      outerCircle.setAttribute("r", "14");
      
      const conn = document.getElementById(`connection-${node.id}`);
      if (conn) {
        conn.setAttribute("stroke-width", "1.5");
        conn.setAttribute("stroke", "url(#line-gradient)");
      }
      
      node.packetInterval = 1200 + Math.random() * 800;
    });

    nodesGroup.appendChild(g);
  });

  // Animation Loop for Risk Packets
  function spawnPacket(node) {
    const packet = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    packet.setAttribute("cx", node.x);
    packet.setAttribute("cy", node.y);
    packet.setAttribute("r", "3");
    packet.setAttribute("fill", "#0D9488");
    packetsGroup.appendChild(packet);

    let start = null;
    const duration = 1500; // ms to reach center

    function animate(time) {
      if (!start) start = time;
      const progress = (time - start) / duration;

      if (progress < 1) {
        // Linear interpolation towards center
        const px = node.x + (cx - node.x) * progress;
        const py = node.y + (cy - node.y) * progress;
        packet.setAttribute("cx", px);
        packet.setAttribute("cy", py);
        // Fade out slightly towards center
        packet.setAttribute("opacity", 1 - progress * 0.5);
        requestAnimationFrame(animate);
      } else {
        packet.remove();
        // Pulse Core slightly on arrival
        pulseCore();
      }
    }
    requestAnimationFrame(animate);
  }

  // Core Pulse visual trigger
  let lastPulse = 0;
  function pulseCore() {
    const now = Date.now();
    if (now - lastPulse < 200) return; // limit frequency
    lastPulse = now;

    const coreBase = coreGroup.querySelector("circle[r='30']");
    if (coreBase) {
      coreBase.setAttribute("stroke-width", "4");
      setTimeout(() => {
        coreBase.setAttribute("stroke-width", "2");
      }, 150);
    }
  }

  // Main simulation tick
  function tick(timestamp) {
    nodes.forEach((node) => {
      if (!node.lastPacket || timestamp - node.lastPacket > node.packetInterval) {
        spawnPacket(node);
        node.lastPacket = timestamp;
      }
    });
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* -------------------------------------------------------------
 * 3. Technical Console Log Simulation
 * ------------------------------------------------------------- */
function initTechConsole() {
  const consoleLog = document.getElementById("console-log");
  const fillCompliance = document.getElementById("fill-compliance");
  const fillRetained = document.getElementById("fill-retained");
  const fillBuffer = document.getElementById("fill-buffer");

  if (!consoleLog) return;

  // Set visual levels on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          fillCompliance.style.width = "99.8%";
          fillRetained.style.width = "72%";
          fillBuffer.style.width = "87.5%";
        }, 300);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(document.querySelector(".deployment"));

  // Log simulation
  const logs = [
    "[SECURE] Verifying member API gateway protocols...",
    "[ANALYTICS] Running actuarial regression iterations...",
    "[COMPLIANCE] Jurisdiction Cayman/Vermont covenants verified.",
    "[SECURE] Reinsurance treaty capacity verified (A+ Rating).",
    "[ANALYTICS] Optimal retention structure: Single Parent Cell.",
    "[SYSTEM] All underwriting metrics operating within nominal buffers.",
    "[MONITOR] Member A premium pool locked.",
    "[ANALYTICS] Capital reserve investment yield compound estimated at 4.65%."
  ];

  let logIndex = 0;

  setInterval(() => {
    const line = document.createElement("span");
    line.className = "console-log-line";
    line.textContent = `> ${logs[logIndex]}`;
    consoleLog.appendChild(line);

    // Scroll to bottom
    consoleLog.scrollTop = consoleLog.scrollHeight;

    // Remove oldest logs to keep it minimal
    if (consoleLog.children.length > 8) {
      consoleLog.children[0].remove();
    }

    logIndex = (logIndex + 1) % logs.length;
  }, 3500);
}

/* -------------------------------------------------------------
 * 4. Actuarial Feasibility Calculator
 * ------------------------------------------------------------- */
function initFeasibilityCalculator() {
  // Select DOM Elements
  const industryInput = document.getElementById("industry-type");
  
  const memberCountRange = document.getElementById("member-count");
  const memberCountNum = document.getElementById("member-count-num");
  
  const premiumRange = document.getElementById("annual-premium");
  const premiumNum = document.getElementById("annual-premium-num");
  
  const lossRatioRange = document.getElementById("loss-ratio");
  const lossRatioNum = document.getElementById("loss-ratio-num");
  
  const resultAnnual = document.getElementById("result-annual");
  const result5Year = document.getElementById("result-5year");
  const viabilityLabel = document.getElementById("viability-index-label");
  const viabilityBadge = document.getElementById("viability-badge");

  if (!industryInput) return;

  // Sync inputs helper
  function syncInputs(slider, number, onUpdate) {
    slider.addEventListener("input", () => {
      number.value = slider.value;
      onUpdate();
    });
    number.addEventListener("change", () => {
      let val = parseFloat(number.value);
      const min = parseFloat(slider.min);
      const max = parseFloat(slider.max);
      
      if (isNaN(val)) val = min;
      if (val < min) val = min;
      if (val > max) val = max;
      
      number.value = val;
      slider.value = val;
      onUpdate();
    });
  }

  // Bind Syncs
  syncInputs(memberCountRange, memberCountNum, calculateFeasibility);
  syncInputs(premiumRange, premiumNum, calculateFeasibility);
  syncInputs(lossRatioRange, lossRatioNum, calculateFeasibility);
  industryInput.addEventListener("change", calculateFeasibility);

  // Actuarial modeling calculations
  function calculateFeasibility() {
    const riskMultiplier = parseFloat(industryInput.value);
    const members = parseInt(memberCountNum.value);
    const premium = parseFloat(premiumNum.value); // in millions
    const lossRatio = parseFloat(lossRatioNum.value) / 100.0;

    // 1. Calculate operational overhead + reinsurance cost of the captive
    // Reinsurance/Admin costs typically decline as scale increases (economies of scale)
    // Small premiums spend more relative overhead. Range is ~18% down to ~9% of premium
    const baseAdminPercent = 0.16;
    const volumeDiscount = Math.min(0.07, (premium / 50.0) * 0.07);
    const operatingCostPercent = (baseAdminPercent - volumeDiscount) * riskMultiplier;

    // 2. Retained Annual Profit = Premium * (1 - Loss Ratio - Operating Cost Percent)
    // If losses are extremely high, retained surplus could be zero
    let annualRetained = premium * (1.0 - lossRatio - operatingCostPercent);
    if (annualRetained < 0) annualRetained = 0;

    // 3. 5-Year reserve buildup assuming a conservative 4.5% annual compound yield
    // of the underwriting profits reinvested inside the captive treasury
    let capitalGrowth = 0;
    const investmentYield = 0.045;
    for (let i = 0; i < 5; i++) {
      capitalGrowth = (capitalGrowth + annualRetained) * (1.0 + investmentYield);
    }

    // 4. Update the visual values
    resultAnnual.textContent = `$${annualRetained.toFixed(2)}M`;
    result5Year.textContent = `$${capitalGrowth.toFixed(2)}M`;

    // 5. Viability index calculations
    let viabilityText = "HIGHLY FEASIBLE";
    let badgeText = "EXCELLENT FIT";
    let badgeBg = "rgba(13, 148, 136, 0.15)";
    let badgeColor = "#0D9488";
    let badgeBorderColor = "#0D9488";

    if (premium < 3.0) {
      // Too small for standalone setup
      viabilityText = "CONVENTIONAL MARKET PREFERRED";
      badgeText = "LIMITED SCALE";
      badgeBg = "rgba(220, 38, 38, 0.1)";
      badgeColor = "#DC2626";
      badgeBorderColor = "#DC2626";
    } else if (premium >= 3.0 && premium < 5.0) {
      if (members < 25) {
        viabilityText = "FEASIBLE WITH SEGREGATED CELL";
        badgeText = "CELL STRUCTURE";
        badgeBg = "rgba(2, 132, 199, 0.15)";
        badgeColor = "#0284C7";
        badgeBorderColor = "#0284C7";
      } else {
        viabilityText = "FEASIBLE";
        badgeText = "VIABLE FIT";
        badgeBg = "rgba(2, 132, 199, 0.15)";
        badgeColor = "#0284C7";
        badgeBorderColor = "#0284C7";
      }
    } else {
      // Premium >= 5M
      if (lossRatio > 0.65) {
        viabilityText = "REQUIRES LOSS CONTROL PROTOCOLS";
        badgeText = "HIGH LOSS CORRELATION";
        badgeBg = "rgba(245, 158, 11, 0.1)";
        badgeColor = "#F59E0B";
        badgeBorderColor = "#F59E0B";
      } else {
        viabilityText = "HIGHLY FEASIBLE";
        badgeText = "EXCELLENT FIT";
        badgeBg = "rgba(13, 148, 136, 0.15)";
        badgeColor = "#0D9488";
        badgeBorderColor = "#0D9488";
      }
    }

    viabilityLabel.textContent = viabilityText;
    viabilityBadge.textContent = badgeText;
    viabilityBadge.style.backgroundColor = badgeBg;
    viabilityBadge.style.color = badgeColor;
    viabilityBadge.style.borderLeft = `2px solid ${badgeBorderColor}`;
  }

  // Initial Calculation Run
  calculateFeasibility();
}

/* -------------------------------------------------------------
 * 5. B2B Consultation Form
 * ------------------------------------------------------------- */
function initConsultationForm() {
  const form = document.getElementById("consultation-form");
  const successState = document.getElementById("form-success");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Client-side Validation Checks
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const org = document.getElementById("contact-org").value.trim();
    const title = document.getElementById("contact-title").value.trim();

    if (!name || !email || !org || !title) {
      alert("Please complete all required fields before submission.");
      return;
    }

    // Mock successful post - in real applications this will hook into GHL/Hubspot APIs
    console.log("[FORM SUBMISSION]", { name, email, org, title, timestamp: new Date() });

    // Transition elements out, display success
    form.style.display = "none";
    successState.style.display = "flex";
  });
}
