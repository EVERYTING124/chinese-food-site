/* ============================================================
   login.js - 登录 / 注册页交互
   职责：选项卡切换、密码显隐、表单校验、密码强度、轻提示
   说明：纯前端演示，不发送任何请求
   ============================================================ */

(function () {
  'use strict';

  /* ========== DOM 引用 ========== */
  const tabs = Array.prototype.slice.call(document.querySelectorAll('.auth-tab'));
  const panels = Array.prototype.slice.call(document.querySelectorAll('.auth-panel'));
  const indicator = document.querySelector('.auth-tab-indicator');
  const authTitle = document.getElementById('authTitle');
  const authSubtitle = document.getElementById('authSubtitle');
  const toast = document.getElementById('authToast');

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  /* 文案：切换选项卡时同步标题 */
  const PANEL_TEXT = {
    panelLogin: {
      title: '欢迎回来',
      subtitle: '登录后即可收藏名菜、记录节令食单'
    },
    panelRegister: {
      title: '创建账号',
      subtitle: '注册一个账号，把喜欢的味道存进中华食单'
    }
  };

  const PHONE_REGEX = /^1[3-9]\d{9}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* 与 js/common.js 共用的存储键，用于首页导航展示登录状态 */
  const USER_KEY = 'xwzh_user';

  /* 记住我 → localStorage（长期）；否则 sessionStorage（关闭标签页即失效） */
  function saveUser(user, remember) {
    try {
      const store = remember ? localStorage : sessionStorage;
      store.setItem(USER_KEY, JSON.stringify(user));
      /* 清掉另一种存储，避免两处状态不一致 */
      (remember ? sessionStorage : localStorage).removeItem(USER_KEY);
    } catch (error) {
      /* 浏览器禁用存储时忽略，页面仍可正常跳转 */
    }
  }

  /* 由账号生成导航展示昵称：邮箱取 @ 前缀，手机号取后四位 */
  function buildNickname(account) {
    if (account.indexOf('@') > -1) {
      return account.split('@')[0];
    }
    return '食客' + account.slice(-4);
  }

  /* 登录 / 注册成功后的统一收尾：提示 → 回到首页 */
  function finishAndGoHome(button, pendingText, user, remember, tip) {
    button.disabled = true;
    button.textContent = pendingText;

    setTimeout(function () {
      saveUser(user, remember);
      showToast(tip);
      setTimeout(function () {
        window.location.href = 'index.html';
      }, 800);
    }, 600);
  }

  /* ========== 1. 轻提示 ========== */
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  /* ========== 2. 选项卡切换 ========== */
  function moveIndicator(tab) {
    if (!indicator || !tab) {
      return;
    }
    indicator.style.width = tab.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
  }

  function activateTab(tab, focus) {
    const panelId = tab.getAttribute('aria-controls');

    tabs.forEach(function (item) {
      const isCurrent = item === tab;
      item.classList.toggle('is-active', isCurrent);
      item.setAttribute('aria-selected', String(isCurrent));
      item.setAttribute('tabindex', isCurrent ? '0' : '-1');
    });

    panels.forEach(function (panel) {
      const isCurrent = panel.id === panelId;
      panel.classList.toggle('is-active', isCurrent);
      panel.hidden = !isCurrent;
    });

    const text = PANEL_TEXT[panelId];
    if (text) {
      authTitle.textContent = text.title;
      authSubtitle.textContent = text.subtitle;
    }

    moveIndicator(tab);

    if (focus) {
      tab.focus();
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateTab(tab, false);
    });

    /* 键盘操作：左右方向键 / Home / End 在选项卡间移动 */
    tab.addEventListener('keydown', function (event) {
      let nextIndex = null;

      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });

  /* 支持 ?tab=register 深链，分享或刷新时可直接落在注册面板 */
  const initialTab = new URLSearchParams(window.location.search).get('tab');

  if (initialTab === 'register') {
    const registerTab = document.getElementById('tabRegister');
    if (registerTab) {
      activateTab(registerTab, false);
    }
  }

  /* 初始定位 + 视口变化时重算 */
  function syncIndicator() {
    const active = document.querySelector('.auth-tab.is-active');
    moveIndicator(active);
  }

  window.addEventListener('load', syncIndicator);
  window.addEventListener('resize', syncIndicator);
  syncIndicator();

  /* ========== 3. 密码显示 / 隐藏 ========== */
  const eyeButtons = document.querySelectorAll('.auth-eye');

  eyeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const input = document.getElementById(button.getAttribute('data-target'));
      if (!input) {
        return;
      }

      const willShow = input.type === 'password';
      input.type = willShow ? 'text' : 'password';
      button.textContent = willShow ? '隐藏' : '显示';
      button.setAttribute('aria-pressed', String(willShow));
      button.setAttribute('aria-label', willShow ? '隐藏密码' : '显示密码');
    });
  });

  /* ========== 4. 校验工具 ========== */
  function setError(input, errorEl, message) {
    const wrap = input.closest('.auth-input-wrap');

    if (message) {
      if (wrap) {
        wrap.classList.add('is-error');
      }
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
      }
      input.setAttribute('aria-invalid', 'true');
    } else {
      if (wrap) {
        wrap.classList.remove('is-error');
      }
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
      }
      input.removeAttribute('aria-invalid');
    }
  }

  /* 判断账号输入是手机号还是邮箱 */
  function validateAccount(value) {
    if (value === '') {
      return '请输入手机号或邮箱';
    }
    if (PHONE_REGEX.test(value) || EMAIL_REGEX.test(value)) {
      return '';
    }
    return '手机号或邮箱格式不正确';
  }

  /* ========== 5. 登录表单校验 ========== */
  const loginFields = [
    {
      input: document.getElementById('loginAccount'),
      error: document.getElementById('loginAccountError'),
      validate: validateAccount
    },
    {
      input: document.getElementById('loginPassword'),
      error: document.getElementById('loginPasswordError'),
      validate: function (value) {
        if (value === '') {
          return '请输入登录密码';
        }
        if (value.length < 6) {
          return '密码长度不能少于 6 位';
        }
        return '';
      }
    }
  ];

  /* 注册表单校验 */
  const registerFields = [
    {
      input: document.getElementById('regName'),
      error: document.getElementById('regNameError'),
      validate: function (value) {
        if (value === '') {
          return '请输入昵称';
        }
        if (value.length < 2 || value.length > 16) {
          return '昵称长度需为 2-16 个字符';
        }
        return '';
      }
    },
    {
      input: document.getElementById('regEmail'),
      error: document.getElementById('regEmailError'),
      validate: function (value) {
        if (value === '') {
          return '请输入邮箱';
        }
        return EMAIL_REGEX.test(value) ? '' : '邮箱格式不正确';
      }
    },
    {
      input: document.getElementById('regPassword'),
      error: document.getElementById('regPasswordError'),
      validate: function (value) {
        if (value === '') {
          return '请设置密码';
        }
        if (value.length < 8) {
          return '密码至少 8 位';
        }
        if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
          return '密码需同时包含字母与数字';
        }
        return '';
      }
    },
    {
      input: document.getElementById('regConfirm'),
      error: document.getElementById('regConfirmError'),
      validate: function (value) {
        const password = document.getElementById('regPassword').value;
        if (value === '') {
          return '请再次输入密码';
        }
        return value === password ? '' : '两次输入的密码不一致';
      }
    }
  ];

  /* 统一绑定：失焦校验、输入时修正错误、提交时全量校验 */
  function bindFields(fields) {
    fields.forEach(function (field) {
      if (!field.input) {
        return;
      }

      field.input.addEventListener('blur', function () {
        setError(field.input, field.error, field.validate(field.input.value.trim()));
      });

      field.input.addEventListener('input', function () {
        if (field.input.getAttribute('aria-invalid') === 'true') {
          setError(field.input, field.error, field.validate(field.input.value.trim()));
        }
      });
    });
  }

  bindFields(loginFields);
  bindFields(registerFields);

  function validateAll(fields) {
    let firstInvalid = null;

    fields.forEach(function (field) {
      if (!field.input) {
        return;
      }
      const message = field.validate(field.input.value.trim());
      setError(field.input, field.error, message);
      if (message && !firstInvalid) {
        firstInvalid = field.input;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  /* ========== 6. 注册协议勾选 ========== */
  const agreeInput = document.getElementById('regAgree');
  const agreeError = document.getElementById('regAgreeError');

  function validateAgree() {
    const message = agreeInput.checked ? '' : '请先阅读并同意用户协议与隐私政策';
    setError(agreeInput, agreeError, message);
    return message === '';
  }

  agreeInput.addEventListener('change', validateAgree);

  /* ========== 7. 密码强度 ========== */
  const strengthBox = document.getElementById('regPasswordStrength');
  const strengthText = strengthBox.querySelector('.auth-strength-text');

  function updateStrength(password) {
    let level = 0;

    if (password.length > 0) {
      level = 1;
    }
    if (password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)) {
      level = 2;
    }
    if (level === 2 && (password.length >= 12 || /[^A-Za-z0-9]/.test(password))) {
      level = 3;
    }

    strengthBox.setAttribute('data-level', String(level));
    strengthText.textContent = ['密码强度', '弱', '中', '强'][level];
  }

  const regPassword = document.getElementById('regPassword');

  regPassword.addEventListener('input', function () {
    updateStrength(regPassword.value);
  });

  /* ========== 8. 提交：演示登录，成功后带状态返回首页 ========== */
  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!validateAll(loginFields)) {
        showToast('请先补全登录信息');
        return;
      }

      const account = document.getElementById('loginAccount').value.trim();
      const remember = document.getElementById('remember').checked;

      finishAndGoHome(
        loginForm.querySelector('.auth-submit'),
        '登录中…',
        { name: buildNickname(account), account: account, time: Date.now() },
        remember,
        '登录成功，正在返回首页…'
      );
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const fieldsValid = validateAll(registerFields);
      const agreeValid = validateAgree();

      if (!fieldsValid || !agreeValid) {
        showToast('请检查表单中标红的内容');
        return;
      }

      const nickname = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();

      finishAndGoHome(
        registerForm.querySelector('.auth-submit'),
        '注册中…',
        { name: nickname, account: email, time: Date.now() },
        true,
        '注册成功，正在进入首页…'
      );
    });
  }

  /* ========== 9. 次要入口：忘记密码 / 第三方登录 ========== */
  const forgotLink = document.getElementById('forgotLink');

  if (forgotLink) {
    forgotLink.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('找回密码需通过注册邮箱验证，本站为演示页面暂未开放');
    });
  }

  document.querySelectorAll('.auth-oauth-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      showToast(button.getAttribute('data-platform') + '授权登录为演示占位，未接入开放平台');
    });
  });
})();
