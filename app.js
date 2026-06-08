/**
 * Claude Team 導入提案書 - インタラクティブスライド JavaScript
 * スライドショーの制御、テーマ切り替え、Before/After切り替え、動的ROIシミュレーター
 */

document.addEventListener('DOMContentLoaded', () => {
  // Lucideアイコンの初期化
  lucide.createIcons();

  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  let currentSlideIndex = 0;
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;

  // DOM Elements
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const currentSlideLabel = document.getElementById('current-slide');
  const totalSlidesLabel = document.getElementById('total-slides');
  const progressBar = document.getElementById('progress-bar');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const fullscreenToggleBtn = document.getElementById('fullscreen-toggle');
  const slidesContainer = document.getElementById('slides-container');

  // Initialize display labels
  totalSlidesLabel.textContent = totalSlides;

  // ==========================================================================
  // SLIDE NAVIGATION LOGIC
  // ==========================================================================
  function showSlide(index, direction = 'next') {
    // Boundary check
    if (index < 0 || index >= totalSlides) return;

    // Previous active slide exit transition
    const activeSlide = document.querySelector('.slide.active');
    if (activeSlide) {
      activeSlide.classList.remove('active');
      // Reset animations inside the exiting slide to trigger them fresh next time
      const animatedElements = activeSlide.querySelectorAll('.fade-in-up');
      animatedElements.forEach(el => {
        el.style.animation = 'none';
        // Force reflow
        void el.offsetWidth;
        el.style.animation = '';
      });
    }

    // Set new current index
    currentSlideIndex = index;

    // Active new slide
    slides[currentSlideIndex].classList.add('active');

    // Update controls & UI
    currentSlideLabel.textContent = currentSlideIndex + 1;
    
    // Progress bar update
    const progressPercent = ((currentSlideIndex + 1) / totalSlides) * 100;
    progressBar.style.width = `${progressPercent}%`;

    // Disable/Enable buttons
    prevBtn.disabled = currentSlideIndex === 0;
    nextBtn.disabled = currentSlideIndex === totalSlides - 1;
  }

  // Next / Prev wrappers
  function nextSlide() {
    if (currentSlideIndex < totalSlides - 1) {
      showSlide(currentSlideIndex + 1, 'next');
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      showSlide(currentSlideIndex - 1, 'prev');
    }
  }

  // Event Listeners for Nav
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    // Avoid triggering when focused on range sliders
    if (document.activeElement.tagName === 'INPUT') return;

    if (e.key === 'ArrowRight' || e.key === 'Space') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    }
  });

  // Mouse wheel navigation (throttled)
  let lastWheelTime = 0;
  slidesContainer.addEventListener('wheel', (e) => {
    const now = Date.now();
    if (now - lastWheelTime < 1000) return; // Throttle to 1 second
    
    if (e.deltaY > 30) {
      nextSlide();
      lastWheelTime = now;
    } else if (e.deltaY < -30) {
      prevSlide();
      lastWheelTime = now;
    }
  });

  // Mobile Swipe navigation
  let touchStartX = 0;
  let touchEndX = 0;

  slidesContainer.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  slidesContainer.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchStartX - touchEndX > swipeThreshold) {
      nextSlide(); // Swipe left -> Next
    } else if (touchEndX - touchStartX > swipeThreshold) {
      prevSlide(); // Swipe right -> Prev
    }
  }

  // ==========================================================================
  // THEME TOGGLE (DARK / LIGHT)
  // ==========================================================================
  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme');
    
    // Save to localStorage
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });

  // Initialize theme from storage
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  }

  // ==========================================================================
  // FULLSCREEN CONTROL
  // ==========================================================================
  fullscreenToggleBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  });

  // Dynamic icon change based on fullscreen state
  document.addEventListener('fullscreenchange', () => {
    const icon = fullscreenToggleBtn.querySelector('i');
    if (document.fullscreenElement) {
      icon.setAttribute('data-lucide', 'minimize');
    } else {
      icon.setAttribute('data-lucide', 'maximize');
    }
    lucide.createIcons();
  });

  // ==========================================================================
  // SLIDE 05: BEFORE/AFTER TOGGLE FOR SCENES
  // ==========================================================================
  const sceneButtons = document.querySelectorAll('.scene-toggle-btn');
  const sceneSlides = document.querySelectorAll('.scene-slide');

  sceneButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all buttons
      sceneButtons.forEach(b => b.classList.remove('active'));
      // Add active to current button
      btn.classList.add('active');

      // Hide all scene slides
      sceneSlides.forEach(slide => slide.classList.remove('active'));

      // Find target slide and show it
      const targetId = btn.id.replace('btn-', 'scene-');
      const targetSlide = document.getElementById(targetId);
      if (targetSlide) {
        targetSlide.classList.add('active');
      }
    });
  });

  // ==========================================================================
  // SLIDE 06: INTERACTIVE ROI SIMULATOR
  // ==========================================================================
  // Sliders DOM elements
  const usersRange = document.getElementById('users-range');
  const timeRange = document.getElementById('time-range');
  const wageRange = document.getElementById('wage-range');

  // Value display badges DOM elements
  const usersVal = document.getElementById('users-val');
  const timeVal = document.getElementById('time-val');
  const wageVal = document.getElementById('wage-val');

  // Output fields DOM elements
  const resHours = document.getElementById('res-hours');
  const resHoursDay = document.getElementById('res-hours-day');
  const resMoney = document.getElementById('res-money');
  const resCost = document.getElementById('res-cost');
  const resProfit = document.getElementById('res-profit');
  const resRoi = document.getElementById('res-roi');
  const resRatio = document.getElementById('res-ratio');
  const roiProgressArc = document.getElementById('roi-progress-arc');

  // Base plan details (Standard plan: ~2,900 JPY / user / month)
  const COST_PER_USER = 2900; 
  let lastCelebrated = 0;

  /**
   * ROIが基準値を超えた際に、お祝いのネオンパーティクルを放射状に放つ
   */
  function triggerCelebration() {
    const now = Date.now();
    if (now - lastCelebrated < 2500) return; // 2.5秒のクールダウン
    lastCelebrated = now;

    const container = document.querySelector('.roi-circle-container');
    if (!container) return;

    const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#8b5cf6', '#3b82f6'];
    const particleCount = 35;

    // 円形ゲージの中央からパーティクルを噴射
    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      
      const size = Math.random() * 8 + 4; // 4px〜12px
      const angle = Math.random() * Math.PI * 2; // 360度方向
      const distance = Math.random() * 120 + 60; // 飛散距離
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.backgroundColor = randomColor;
      p.style.left = '50%';
      p.style.top = '50%';
      p.style.marginTop = `-${size / 2}px`;
      p.style.marginLeft = `-${size / 2}px`;
      p.style.setProperty('--dx', `${dx}px`);
      p.style.setProperty('--dy', `${dy}px`);
      
      // 光彩エフェクト
      p.style.boxShadow = `0 0 10px ${randomColor}, 0 0 20px ${randomColor}`;

      container.appendChild(p);

      // アニメーション完了後に要素を削除
      setTimeout(() => {
        p.remove();
      }, 1200);
    }
  }

  function calculateROI() {
    // 1. Get raw inputs
    const users = parseInt(usersRange.value, 10);
    const minSavedPerDay = parseInt(timeRange.value, 10);
    const hourlyWage = parseInt(wageRange.value, 10);

    // 2. Display selected values
    usersVal.textContent = users;
    timeVal.textContent = minSavedPerDay;
    wageVal.textContent = hourlyWage.toLocaleString();

    // 3. Perform ROI Calculations
    const hoursSavedPerDay = (users * minSavedPerDay) / 60;
    
    // Monthly calculation (Assuming 20 business days)
    const hoursSavedPerMonth = hoursSavedPerDay * 20;
    
    // Cost calculation (Monthly)
    const monthlyCost = users * COST_PER_USER;

    // Monetary effect (Saved hours * Wage)
    const monthlyProfit = hoursSavedPerMonth * hourlyWage;

    // ROI Percentage: (Benefit / Cost) * 100
    const roiPercentage = Math.round((monthlyProfit / monthlyCost) * 100);
    
    // Cost recovery ratio: (Profit / Cost)
    const recoveryRatio = (monthlyProfit / monthlyCost).toFixed(1);

    // 4. Update UI Outputs
    resHoursDay.textContent = hoursSavedPerDay % 1 === 0 ? hoursSavedPerDay : hoursSavedPerDay.toFixed(1);
    resHours.textContent = Math.round(hoursSavedPerMonth);
    resMoney.textContent = Math.round(monthlyProfit).toLocaleString();
    resCost.textContent = `${Math.round(monthlyCost).toLocaleString()}円`;
    resProfit.textContent = `${Math.round(monthlyProfit).toLocaleString()}円`;
    resRoi.textContent = roiPercentage;
    resRatio.textContent = recoveryRatio;

    // 5. Update SVG Circle Gauge
    // Radius = 40. Stroke-dasharray = 2 * PI * r = 251.2
    const maxRoiScale = 1000; // 1000% is full circle
    const arcCircumference = 251.2;
    
    // Constrain percent between 0 and 1000
    const clampedRoi = Math.min(Math.max(roiPercentage, 0), maxRoiScale);
    const offset = arcCircumference - (arcCircumference * (clampedRoi / maxRoiScale));
    
    // Apply offset
    roiProgressArc.style.strokeDashoffset = offset;

    // Color dynamic shift based on ROI scale & trigger celebration
    if (roiPercentage >= 700) {
      // Outstanding ROI - Bright emerald & trigger confetti!
      roiProgressArc.style.stroke = '#10b981';
      document.querySelectorAll('.roi-percent, .roi-percent-unit').forEach(el => el.style.color = '#10b981');
      triggerCelebration();
    } else if (roiPercentage >= 500) {
      // High ROI
      roiProgressArc.style.stroke = '#10b981';
      document.querySelectorAll('.roi-percent, .roi-percent-unit').forEach(el => el.style.color = '#10b981');
    } else if (roiPercentage >= 200) {
      // Good ROI - Golden Amber
      roiProgressArc.style.stroke = '#f59e0b';
      document.querySelectorAll('.roi-percent, .roi-percent-unit').forEach(el => el.style.color = '#f59e0b');
    } else {
      // Standard/Low ROI - Red Alert
      roiProgressArc.style.stroke = '#ef4444';
      document.querySelectorAll('.roi-percent, .roi-percent-unit').forEach(el => el.style.color = '#ef4444');
    }
  }

  // Attach input listeners to all ranges for instant feedback
  usersRange.addEventListener('input', calculateROI);
  timeRange.addEventListener('input', calculateROI);
  wageRange.addEventListener('input', calculateROI);

  // Initialize ROI calculation once
  calculateROI();

  // Initialize the first slide view
  showSlide(0);
});
