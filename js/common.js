/* ============================================================
   common.js - 导航交互、回到顶部、滚动显隐动画
   职责：全站共享的 JavaScript 交互逻辑
   ============================================================ */

(function () {
  'use strict';

  /* ========== DOM 元素引用 ========== */
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navMobile = document.getElementById('navMobile');
  const scrollTopBtn = document.getElementById('scrollTop');

  /* ========== 1. 移动端汉堡菜单展开/收起 ========== */
  navToggle.addEventListener('click', function () {
    navToggle.classList.toggle('active');
    navMobile.classList.toggle('active');
  });

  /* 点击移动端导航链接后自动收起菜单 */
  const mobileNavLinks = navMobile.querySelectorAll('a');
  mobileNavLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      navToggle.classList.remove('active');
      navMobile.classList.remove('active');
    });
  });

  /* ========== 2. 页面滚动时导航栏变色（吸顶 + 背景加深） ========== */
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    /* 回到顶部按钮显隐：滚动超过 300px 显示 */
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('show');
    } else {
      scrollTopBtn.classList.remove('show');
    }
  });

  /* ========== 4. 回到顶部按钮（点击平滑滚动） ========== */
  scrollTopBtn.addEventListener('click', function () {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  /* ========== 3. 滚动到元素时触发淡入动画（IntersectionObserver） ========== */
  const fadeElements = document.querySelectorAll('.fade-in');

  const observerOptions = {
    /* threshold 用 0：区块高于视口时（如长文区）永远达不到 10% 可见率，
       会一直停在 opacity:0，因此只要有任一像素进入视口就触发 */
    threshold: 0,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        /* 一旦触发可见，不再观察，避免重复动画 */
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeElements.forEach(function (el) {
    observer.observe(el);
  });

  /* ========== 6. 数字滚动计数动画（首页数据条） ========== */
  const numberEl = document.querySelectorAll('.data-number');

  if (numberEl.length > 0) {
    const countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const target = entry.target;
          const finalValue = +target.getAttribute('data-target');
          let currentValue = 0;
          const duration = 1500;
          const increment = Math.ceil(finalValue / (duration / 16));

          function updateCount() {
            currentValue += increment;
            if (currentValue < finalValue) {
              target.textContent = currentValue;
              requestAnimationFrame(updateCount);
            } else {
              target.textContent = finalValue;
            }
          }

          target.classList.add('counted');
          updateCount();
          countObserver.unobserve(target);
        }
      });
    }, { threshold: 0.5 });

    numberEl.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* ========== 8. 表单校验（craft.html 留言预约表单） ========== */
const reservationForm = document.getElementById('reservationForm');

if (reservationForm) {
  const fields = {
    name: { id: 'name', errorId: 'nameError', msg: '请输入姓名' },
    email: { id: 'email', errorId: 'emailError', msg: '请输入有效的邮箱地址' },
    phone: { id: 'phone', errorId: 'phoneError', msg: '请输入有效的手机号码' },
    agree: { id: 'agree', errorId: 'agreeError', msg: '请勾选同意条款' }
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^1[3-9]\d{9}$/;

  function showError(fieldKey) {
    const f = fields[fieldKey];
    const input = document.getElementById(f.id);
    const errorEl = document.getElementById(f.errorId);
    input.classList.add('input-error');
    errorEl.classList.add('show');
  }

  function hideError(fieldKey) {
    const f = fields[fieldKey];
    const input = document.getElementById(f.id);
    const errorEl = document.getElementById(f.errorId);
    input.classList.remove('input-error');
    errorEl.classList.remove('show');
  }

  Object.keys(fields).forEach(function (key) {
    const el = document.getElementById(fields[key].id);
    if (el.type === 'checkbox') {
      el.addEventListener('change', function () {
        validateField(key);
      });
    } else {
      el.addEventListener('blur', function () {
        validateField(key);
      });
      el.addEventListener('input', function () {
        if (el.classList.contains('input-error')) {
          validateField(key);
        }
      });
    }
  });

  function validateField(key) {
    const f = fields[key];
    const el = document.getElementById(f.id);
    let valid = true;

    if (el.type === 'checkbox') {
      valid = el.checked;
    } else {
      const value = el.value.trim();
      if (value === '') {
        valid = false;
      } else if (key === 'email' && !emailRegex.test(value)) {
        valid = false;
      } else if (key === 'phone' && !phoneRegex.test(value)) {
        valid = false;
      }
    }

    if (valid) {
      hideError(key);
    } else {
      showError(key);
    }
    return valid;
  }

  reservationForm.addEventListener('submit', function (e) {
    let allValid = true;
    Object.keys(fields).forEach(function (key) {
      if (!validateField(key)) {
        allValid = false;
      }
    });

    if (!allValid) {
      e.preventDefault();
      Object.keys(fields).some(function (key) {
        const el = document.getElementById(fields[key].id);
        if (el.classList.contains('input-error')) {
          el.focus();
          return true;
        }
        return false;
      });
    } else {
      alert('预约提交成功！我们会尽快与您联系。');
    }
  });

  reservationForm.addEventListener('reset', function () {
    Object.keys(fields).forEach(function (key) {
      hideError(key);
    });
  });
}

/* ========== 9. 登录状态互通：与 login.html 共用 xwzh_user 存储键 ========== */
const USER_KEY = 'xwzh_user';

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    /* 浏览器禁用存储（如部分 file:// 场景）时按未登录处理 */
    return null;
  }
}

function clearUser() {
  try {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch (error) {
    /* 忽略存储异常 */
  }
}

const loginLinks = document.querySelectorAll('.nav-login');
const currentUser = readUser();

if (loginLinks.length > 0 && currentUser && currentUser.name) {
  loginLinks.forEach(function (link) {
    link.textContent = currentUser.name + ' · 退出';
    link.href = '#';
    link.title = '点击退出登录';
    link.addEventListener('click', function (event) {
      event.preventDefault();
      clearUser();
      window.location.reload();
    });
  });
}

})();
