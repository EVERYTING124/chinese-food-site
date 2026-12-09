/* ============================================================
   festival.js - 节令倒计时、音频控制
   职责：传统节日倒计时计算、自定义音频播放/暂停控制
   ============================================================ */

(function () {
  'use strict';

  /* ========== 9. 音频自定义播放控制 ========== */
  const audioBtn = document.getElementById('audioBtn');
  const bgAudio = document.getElementById('bgAudio');
  let isPlaying = false;

  audioBtn.addEventListener('click', function () {
    if (isPlaying) {
      bgAudio.pause();
      audioBtn.classList.add('paused');
      isPlaying = false;
    } else {
      bgAudio.play().catch(function (err) {
        console.log('音频播放失败：', err);
      });
      audioBtn.classList.remove('paused');
      isPlaying = true;
    }
  });

  /* 音频结束时重置按钮状态 */
  bgAudio.addEventListener('ended', function () {
    audioBtn.classList.add('paused');
    isPlaying = false;
  });

  /* ========== 7. 传统节日倒计时 ========== */
  /* 传统节日日期列表（月/日），按年份循环 */
  const festivals = [
    { name: '春节', month: 1, day: 29, lunar: true },   /* 2025 年春节为 1 月 29 日（示例，实际按农历变动） */
    { name: '元宵节', month: 2, day: 12, lunar: true },
    { name: '清明节', month: 4, day: 4, lunar: false },
    { name: '端午节', month: 5, day: 31, lunar: true },
    { name: '中秋节', month: 10, day: 6, lunar: true },
    { name: '冬至', month: 12, day: 21, lunar: false }
  ];

  /* 简化处理：使用公历日期进行倒计时演示（实际可转换为农历） */
  const solarFestivals = [
    { name: '元宵节', date: new Date(new Date().getFullYear(), 1, 12) },
    { name: '清明节', date: new Date(new Date().getFullYear(), 3, 4) },
    { name: '端午节', date: new Date(new Date().getFullYear(), 4, 31) },
    { name: '中秋节', date: new Date(new Date().getFullYear(), 9, 6) },
    { name: '冬至', date: new Date(new Date().getFullYear(), 11, 21) },
    { name: '春节', date: new Date(new Date().getFullYear() + 1, 0, 29) }
  ];

  const countdownDisplay = document.getElementById('countdown');
  const countdownHint = document.getElementById('countdownHint');

  function calculateCountdown() {
    const now = new Date();
    let nextFestival = null;
    let minDiff = Infinity;

    solarFestivals.forEach(function (festival) {
      let festivalDate = new Date(festival.date);
      /* 如果节日已过，则计算明年的同一节日 */
      if (festivalDate < now) {
        festivalDate = new Date(festivalDate.getFullYear() + 1, festivalDate.getMonth(), festivalDate.getDate());
      }
      const diff = festivalDate - now;
      if (diff > 0 && diff < minDiff) {
        minDiff = diff;
        nextFestival = festival;
      }
    });

    if (nextFestival && minDiff > 0) {
      const days = Math.ceil(minDiff / (1000 * 60 * 60 * 24));
      countdownDisplay.textContent = days + '天';
      countdownHint.textContent = '距离' + nextFestival.name + '还有';
    } else {
      countdownDisplay.textContent = '0天';
      countdownHint.textContent = '节日已到来';
    }
  }

  /* 初始化并每天更新一次倒计时 */
  calculateCountdown();
  setInterval(calculateCountdown, 24 * 60 * 60 * 1000);
})();