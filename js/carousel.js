/* ============================================================
   carousel.js - 经典名菜轮播图交互逻辑
   职责：自动播放、手动切换、圆点生成、序号与进度条、暂停控制、
        键盘控制、触摸滑动、无障碍属性维护
   依赖：仅原生 JS，不引入任何第三方库，不与 common.js 冲突
   ============================================================ */

(function () {
  'use strict';

  /* ========== DOM 元素引用 ========== */
  const carousel = document.querySelector('.carousel');

  /* 若页面未加载轮播组件（如非首页），直接退出，避免报错 */
  if (!carousel) {
    return;
  }

  const track = carousel.querySelector('.carousel-track');
  const slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
  const prevBtn = carousel.querySelector('.carousel-btn-prev');
  const nextBtn = carousel.querySelector('.carousel-btn-next');
  const dotsWrap = carousel.querySelector('.carousel-dots');
  const counter = carousel.querySelector('.carousel-counter');
  const pauseBtn = carousel.querySelector('.carousel-pause');
  const progressBar = carousel.querySelector('.carousel-progress i');

  if (!track || slides.length === 0) {
    return;
  }

  /* ========== 配置 ========== */
  const TOTAL = slides.length;
  const AUTOPLAY_INTERVAL = 5000; /* 5000ms 自动播放 */
  const TOUCH_THRESHOLD = 50;     /* 触摸阈值 50px */

  /* 检测是否开启减少动画模式 */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentIndex = 0;
  let timer = null;
  let hoverPaused = false;   /* 鼠标悬停 / 键盘聚焦时暂停 */
  let userPaused = false;    /* 用户点击暂停按钮 */
  let startX = 0;
  let currentX = 0;
  let isDragging = false;

  /* ========== 1. 按幻灯片数量生成圆点 ========== */
  let dots = [];

  function slideTitle(slide, index) {
    const title = slide.querySelector('h3');
    return title ? title.textContent.trim() : '第 ' + (index + 1) + ' 张';
  }

  function buildDots() {
    if (!dotsWrap) {
      return;
    }

    dotsWrap.innerHTML = '';

    slides.forEach(function (slide, index) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', '第 ' + (index + 1) + ' 张：' + slideTitle(slide, index));
      dot.addEventListener('click', function () {
        goToIndex(index);
        syncAutoplay();
      });
      dotsWrap.appendChild(dot);
    });

    dots = Array.prototype.slice.call(dotsWrap.children);
  }

  buildDots();

  /* ========== 2. 进度条控制 ========== */
  function resetProgress() {
    if (!progressBar) {
      return;
    }

    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';

    if (!canAutoplay()) {
      return;
    }

    /* 强制重排后再启动过渡，保证每次都是完整的 5 秒 */
    void progressBar.offsetWidth;
    progressBar.style.transition = 'width ' + AUTOPLAY_INTERVAL + 'ms linear';
    progressBar.style.width = '100%';
  }

  function freezeProgress() {
    if (!progressBar) {
      return;
    }

    const current = progressBar.getBoundingClientRect().width;
    progressBar.style.transition = 'none';
    progressBar.style.width = current + 'px';
  }

  /* ========== 3. 核心函数：跳转到指定索引 ========== */
  function goToIndex(index) {
    /* 环绕索引：支持首尾循环 */
    if (index < 0) {
      index = TOTAL - 1;
    } else if (index >= TOTAL) {
      index = 0;
    }

    currentIndex = index;

    /* 更新轨道位移：所有幻灯片同处一行，整体平移实现切换 */
    track.style.transform = 'translateX(-' + currentIndex * 100 + '%)';

    /* 更新幻灯片状态与无障碍属性 */
    slides.forEach(function (slide, i) {
      const isActive = i === currentIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      slide.setAttribute('aria-label', '第 ' + (i + 1) + ' 张，共 ' + TOTAL + ' 张');
    });

    /* 更新圆点状态 */
    dots.forEach(function (dot, i) {
      const isActive = i === currentIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    /* 更新序号 */
    if (counter) {
      counter.textContent = pad(currentIndex + 1) + ' / ' + pad(TOTAL);
    }

    /* 重开进度条 */
    if (canAutoplay()) {
      resetProgress();
    }
  }

  function pad(number) {
    return number < 10 ? '0' + number : String(number);
  }

  /* ========== 4. 自动播放控制 ========== */
  function canAutoplay() {
    return !prefersReducedMotion && !hoverPaused && !userPaused && !document.hidden;
  }

  function startAutoplay() {
    stopAutoplay();

    if (!canAutoplay()) {
      return;
    }

    timer = setInterval(function () {
      goToIndex(currentIndex + 1);
    }, AUTOPLAY_INTERVAL);
  }

  function stopAutoplay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  /* 按当前状态决定播放 / 暂停，并同步进度条 */
  function syncAutoplay() {
    if (canAutoplay()) {
      startAutoplay();
      resetProgress();
    } else {
      stopAutoplay();
      freezeProgress();
    }
  }

  /* 鼠标悬停暂停 */
  carousel.addEventListener('mouseenter', function () {
    hoverPaused = true;
    syncAutoplay();
  });

  carousel.addEventListener('mouseleave', function () {
    hoverPaused = false;
    syncAutoplay();
  });

  /* 键盘焦点进入时暂停 */
  carousel.addEventListener('focusin', function () {
    hoverPaused = true;
    syncAutoplay();
  });

  carousel.addEventListener('focusout', function () {
    hoverPaused = false;
    syncAutoplay();
  });

  /* 页面切到后台时暂停，回到前台继续 */
  document.addEventListener('visibilitychange', function () {
    syncAutoplay();
  });

  /* ========== 5. 暂停 / 播放按钮 ========== */
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseBtn.textContent = userPaused ? '▶' : 'Ⅱ';
      pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', userPaused ? '继续自动播放' : '暂停自动播放');

      /* 用户主动点播放时，忽略此刻光标正停留在轮播上的悬停暂停状态 */
      if (!userPaused) {
        hoverPaused = false;
      }

      syncAutoplay();
    });
  }

  /* ========== 6. 手动切换：上一张 / 下一张 ========== */
  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      goToIndex(currentIndex - 1);
      syncAutoplay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      goToIndex(currentIndex + 1);
      syncAutoplay();
    });
  }

  /* ========== 7. 键盘左右方向键切换 ========== */
  document.addEventListener('keydown', function (event) {
    /* 仅当焦点在轮播区域内时响应方向键，避免与全局快捷键冲突 */
    if (!carousel.contains(document.activeElement)) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToIndex(currentIndex - 1);
      syncAutoplay();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToIndex(currentIndex + 1);
      syncAutoplay();
    }
  });

  /* ========== 8. 触摸滑动 ========== */
  carousel.addEventListener('touchstart', function (event) {
    startX = event.touches[0].clientX;
    currentX = startX;
    isDragging = true;
    hoverPaused = true;
    syncAutoplay();
  }, { passive: true });

  carousel.addEventListener('touchmove', function (event) {
    if (!isDragging) {
      return;
    }
    currentX = event.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', function () {
    if (!isDragging) {
      return;
    }

    isDragging = false;
    hoverPaused = false;

    const diffX = startX - currentX;

    /* 向左滑动（diffX > 阈值）显示下一张；向右滑动显示上一张 */
    if (diffX > TOUCH_THRESHOLD) {
      goToIndex(currentIndex + 1);
    } else if (diffX < -TOUCH_THRESHOLD) {
      goToIndex(currentIndex - 1);
    }

    syncAutoplay();
  });

  /* ========== 9. 初始化 ========== */
  if (prefersReducedMotion) {
    carousel.classList.add('is-static');
  }

  goToIndex(0);
  syncAutoplay();
})();
