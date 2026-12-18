document.addEventListener('DOMContentLoaded', function () {

  const pages = {
    home: document.getElementById('home'),
    about: document.getElementById('about')
  };
  const wipe = document.getElementById('circle-wipe');
  const aboutWrap = document.querySelector('.about-wrap');
  const navLinks = document.querySelectorAll('.sidebar > a[data-target]');
  let switching = false;
  let currentPage = 'home';

  function switchPage(target) {
    if (switching || target === currentPage) return;
    const nextPage = pages[target];
    const prevPage = pages[currentPage];
    if (!nextPage || !prevPage) return;

    switching = true;

    if (target === 'about' && aboutWrap) {
      aboutWrap.classList.remove('show');
      void aboutWrap.offsetWidth;
    }

    wipe.classList.add('expanding');

    setTimeout(function () {
      prevPage.classList.remove('active');
      nextPage.classList.add('active');
      currentPage = target;

      navLinks.forEach(function (l) {
        l.classList.toggle('active', l.getAttribute('data-target') === target);
      });

      wipe.classList.remove('expanding');
      void wipe.offsetWidth;
      wipe.classList.add('shrinking');

      if (target === 'about' && aboutWrap) {
        setTimeout(function () {
          aboutWrap.classList.add('show');
        }, 120);
      }

      setTimeout(function () {
        wipe.classList.remove('shrinking');
        switching = false;
      }, 600);
    }, 520);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      switchPage(link.getAttribute('data-target'));
    });
  });
(function initMouseParticles() {
  const canvas = document.getElementById('mouse-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = window.innerWidth, H = window.innerHeight;
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const COUNT = isCoarse ? 0 : 12;
  const MAX_RADIUS = 90;

  let mouseX = W / 2, mouseY = H / 2;
  let hasMouse = false;

  const particles = [];
  for (let i = 0; i < COUNT; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 30 + Math.random() * 45;
    particles.push({
      x: mouseX + Math.cos(ang) * rad,
      y: mouseY + Math.sin(ang) * rad,
      size: 1.5 + Math.random() * 2.5,
      follow: 0.02 + Math.random() * 0.03,
      orbit: ang,
      orbitSpeed: (Math.random() * 0.4 + 0.15) * (Math.random() < 0.5 ? 1 : -1),
      baseRad: rad
    });
  }

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    hasMouse = true;
  });

  const buttons = document.querySelectorAll(
    '.sidebar > a, .action-btn, .social-btn, .mail-option, .friend-pop a'
  );

  function getButtonRects() {
    const rects = [];
    buttons.forEach(function (b) {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rects.push({ el: b, r: r });
      }
    });
    return rects;
  }

  let btnRects = getButtonRects();
  window.addEventListener('resize', function () { btnRects = getButtonRects(); });
  document.addEventListener('scroll', function () { btnRects = getButtonRects(); }, true);

  let time = 0;

  function animate() {
    ctx.clearRect(0, 0, W, H);
    time += 1;
    const highlightSet = new Set();

    particles.forEach(function (p) {
      p.orbit += p.orbitSpeed * 0.02;
      const targetRad = p.baseRad + Math.sin(time * 0.015 + p.orbit) * 8;
      let tx = mouseX + Math.cos(p.orbit) * targetRad;
      let ty = mouseY + Math.sin(p.orbit) * targetRad;

      let attract = null;
      for (let i = 0; i < btnRects.length; i++) {
        const rect = btnRects[i].r;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - p.x;
        const dy = cy - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const reach = Math.max(rect.width, rect.height) / 2 + 46;
        if (dist < reach) {
          if (!attract || dist < attract.dist) {
            attract = { el: btnRects[i].el, cx: cx, cy: cy, dist: dist };
          }
        }
      }

      if (attract) {
        tx = tx * 0.35 + attract.cx * 0.65;
        ty = ty * 0.35 + attract.cy * 0.65;
        highlightSet.add(attract.el);
      }

      p.x += (tx - p.x) * p.follow;
      p.y += (ty - p.y) * p.follow;

      const dxm = p.x - mouseX;
      const dym = p.y - mouseY;
      const distM = Math.sqrt(dxm * dxm + dym * dym);
      if (distM > MAX_RADIUS) {
        const k = MAX_RADIUS / distM;
        p.x = mouseX + dxm * k;
        p.y = mouseY + dym * k;
      }

      if (hasMouse) {
        const d = Math.sqrt((p.x - mouseX) ** 2 + (p.y - mouseY) ** 2);
        const alpha = Math.max(0, 1 - d / MAX_RADIUS) * 0.45;
        if (alpha > 0.02) {
          ctx.beginPath();
          ctx.moveTo(mouseX, mouseY);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.shadowColor = 'rgba(180,220,255,0.8)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    buttons.forEach(function (b) {
      if (highlightSet.has(b)) b.classList.add('highlight');
      else b.classList.remove('highlight');
    });

    requestAnimationFrame(animate);
  }

  if (COUNT > 0) animate();
})();
const friendDropdown = document.getElementById('friend-dropdown');
const friendTrigger = document.getElementById('friend-trigger');
const friendPop = document.getElementById('friend-pop');

const rewardTrigger = document.getElementById('reward-trigger');
const rewardPop = document.getElementById('reward-pop');

function closeAllPops() {
  if (friendPop) friendPop.classList.remove('open');
  if (rewardPop) rewardPop.classList.remove('open');
  document.querySelectorAll('.social-pop.open').forEach(function (p) {
    p.classList.remove('open');
  });
}

function positionRewardPop() {
  if (!rewardPop || !rewardTrigger) return;
  const r = rewardTrigger.getBoundingClientRect();
  const popW = rewardPop.offsetWidth || 380;
  const popH = rewardPop.offsetHeight || 300;
  const navW = 78;
  const margin = 12;

  let left = r.right + 12;
  const maxLeft = window.innerWidth - navW - popW - margin;
  if (left > maxLeft) left = Math.max(margin, maxLeft);

  let top = r.top;
  if (top + popH > window.innerHeight - margin) {
    top = window.innerHeight - popH - margin;
  }
  if (top < margin) top = margin;

  rewardPop.style.left = left + 'px';
  rewardPop.style.top = top + 'px';
}

if (friendTrigger && friendPop) {
  friendTrigger.addEventListener('click', function (e) {
    e.stopPropagation();
    const willOpen = !friendPop.classList.contains('open');
    closeAllPops();
    friendPop.classList.toggle('open', willOpen);
  });
}

if (rewardTrigger && rewardPop) {
  rewardTrigger.addEventListener('click', function (e) {
    e.stopPropagation();
    const willOpen = !rewardPop.classList.contains('open');
    closeAllPops();
    if (willOpen) {
      rewardPop.classList.add('open');
      positionRewardPop();
    }
  });
}

window.addEventListener('resize', function () {
  if (rewardPop && rewardPop.classList.contains('open')) positionRewardPop();
});
  const qqWrap = document.getElementById('qq-wrap');
  const qqTrigger = document.getElementById('qq-trigger');
  const qqPop = document.getElementById('qq-pop');

  if (qqTrigger && qqPop) {
    qqTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const willOpen = !qqPop.classList.contains('open');
      closeAllPops();
      qqPop.classList.toggle('open', willOpen);
    });
  }

  const mailWrap = document.getElementById('mail-wrap');
  const mailTrigger = document.getElementById('mail-trigger');
  const mailPop = document.getElementById('mail-pop');

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text)
        .then(function () { return true; })
        .catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (mailTrigger && mailPop) {
    const iconDefault = mailTrigger.querySelector('.mail-icon-default');
    const iconDone = mailTrigger.querySelector('.mail-icon-done');
    let resetTimer = null;

    mailTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const willOpen = !mailPop.classList.contains('open');
      closeAllPops();
      mailPop.classList.toggle('open', willOpen);
    });

    mailPop.querySelectorAll('.mail-option').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const mail = btn.getAttribute('data-mail');
        if (!mail) return;
        copyText(mail).then(function (ok) {
          mailPop.classList.remove('open');
          if (ok) {
            if (resetTimer) clearTimeout(resetTimer);
            iconDefault.style.display = 'none';
            iconDone.style.display = 'block';
            mailTrigger.style.color = '#3fae74';
            resetTimer = setTimeout(function () {
              iconDefault.style.display = 'block';
              iconDone.style.display = 'none';
              mailTrigger.style.color = '';
            }, 1800);
          }
        });
      });
    });
  }

  document.addEventListener('click', function (e) {
    let inside = false;
    if (friendDropdown && friendDropdown.contains(e.target)) inside = true;
    if (rewardTrigger && rewardTrigger.contains(e.target)) inside = true;
    if (qqWrap && qqWrap.contains(e.target)) inside = true;
    if (mailWrap && mailWrap.contains(e.target)) inside = true;
    if (!inside) closeAllPops();
  });

});


