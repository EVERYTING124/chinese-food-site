/* ============================================================
   cuisine.js - 菜系筛选、Tab 切换
   职责：八大菜系卡片分类筛选，点击按钮筛选卡片并带过渡动画
   ============================================================ */

(function () {
  'use strict';

  /* DOM 元素引用 */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cuisineCards = document.querySelectorAll('.cuisine-card');

  /* 当前选中的筛选类别 */
  let currentFilter = 'all';

  /* ========== 5. 八大菜系分类筛选 ========== */
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      /* 切换按钮 active 状态 */
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      currentFilter = btn.getAttribute('data-filter');

      /* 筛选卡片 */
      cuisineCards.forEach(function (card) {
        const cardCategory = card.getAttribute('data-category');

        if (currentFilter === 'all' || cardCategory === currentFilter) {
          /* 显示卡片：先重置隐藏状态，添加淡入动画类 */
          card.classList.remove('hidden');
          card.style.display = 'block';
          /* 使用 setTimeout 让 display:block 生效后再触发 opacity 过渡 */
          requestAnimationFrame(function () {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          });
        } else {
          /* 隐藏卡片：先淡出，再设置 display:none */
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(function () {
            card.classList.add('hidden');
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
})();