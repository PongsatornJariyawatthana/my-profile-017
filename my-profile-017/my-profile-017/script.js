/**
 * My Portfolio - JavaScript Engine
 * รองรับ:
 * 1. ฟังก์ชันเดิมของเว็บไซต์ (Prompt รับชื่อ, คำนวณราคา, ปุ่มทักทาย) ครบถ้วน 100%
 * 2. Dark Mode System: สลับโหมดมืด/สว่าง พร้อมบันทึกสถานะลง localStorage และป้องกัน Theme Flash
 * 3. Project Filter System: ระบบกรองหมวดหมู่ผลงานแบบโต้ตอบ
 * 4. Cost Estimator Form: คำนวณราคาหน้าเว็บได้ทั้งตอนเปิดเว็บและคำนวณใหม่ได้ทันที
 */

// โหลดธีมทันทีก่อน DOM แสดงผล เพื่อป้องกันปัญหาหน้าจอกะพริบ (FOUC / Theme Flash)
(function () {
  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const activeTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', activeTheme);
  } catch (e) {
    console.warn('Storage access restricted', e);
  }
})();

document.addEventListener('DOMContentLoaded', function () {
  /* ==========================================================================
     1. ฟังก์ชันเดิมของเว็บไซต์ (Original Core Logic - คงไว้ 100%)
     ========================================================================== */
  const greetButton = document.getElementById('greetButton');
  const greetingMessage = document.getElementById('greetingMessage');
  const estimateMessage = document.getElementById('estimateMessage');
  const pageInput = document.getElementById('pageInput');
  const calcButton = document.getElementById('calcButton');

  // ฟังก์ชันคำนวณราคาค่าบริการทำเว็บ
  function calculateCost(pages) {
    if (pages === null || isNaN(pages)) {
      return 'ยกเลิกการประมาณราคา';
    }
    if (!Number.isInteger(pages) || pages < 1) {
      return 'กรุณาระบุจำนวนหน้าเป็นจำนวนเต็มตั้งแต่ 1 หน้าขึ้นไป';
    }
    const totalCost = pages * 500;
    return `จำนวน ${pages.toLocaleString('th-TH')} หน้า รวมค่าบริการ ${totalCost.toLocaleString('th-TH')} บาท`;
  }

  // ถามชื่อผู้เยี่ยมชมผ่าน prompt เดิม (ทำงานเฉพาะหน้าหลักที่มี element #greetingMessage)
  if (greetingMessage) {
    const visitorName = prompt('กรุณากรอกชื่อของคุณ');
    const displayName = visitorName && visitorName.trim()
      ? visitorName.trim()
      : 'ผู้เยี่ยมชม';
    greetingMessage.textContent = `ยินดีต้อนรับคุณ ${displayName} เข้าสู่เว็บไซต์ Portfolio ของฉัน`;
  }

  // ถามจำนวนหน้าที่ต้องการพัฒนาผ่าน prompt เดิม (ทำงานเฉพาะหน้าหลักที่มี element #estimateMessage)
  if (estimateMessage) {
    const pageCountInput = prompt('ต้องการให้พัฒนาเว็บไซต์จำนวนกี่หน้า?');
    const pageCount = Number(pageCountInput);

    if (pageCountInput === null) {
      estimateMessage.textContent = 'ยกเลิกการประมาณราคา';
    } else if (!Number.isInteger(pageCount) || pageCount < 1) {
      estimateMessage.textContent = 'กรุณาระบุจำนวนหน้าเป็นจำนวนเต็มตั้งแต่ 1 หน้าขึ้นไป';
    } else {
      estimateMessage.textContent = calculateCost(pageCount);
      if (pageInput) {
        pageInput.value = pageCount;
      }
    }
  }

  // ปุ่มทักทายเดิม
  if (greetButton && greetingMessage) {
    greetButton.addEventListener('click', function () {
      greetingMessage.textContent = 'สวัสดีครับ! ยินดีที่ได้รู้จักครับ';
    });
  }

  // เสริม: คำนวณราคาใหม่ผ่านฟอร์มหน้าเว็บโดยไม่ต้องรีเฟรชหน้า
  if (calcButton && pageInput && estimateMessage) {
    calcButton.addEventListener('click', function () {
      const val = Number(pageInput.value);
      estimateMessage.textContent = calculateCost(val);
    });

    pageInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        calcButton.click();
      }
    });
  }

  /* ==========================================================================
     2. Dark Mode System (ระบบสลับธีมมืดและสว่าง)
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');

  // ฟังก์ชันอ่านค่าธีมที่ควรใช้ (จาก localStorage หรือ System Preferences)
  function getPreferredTheme() {
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      return savedTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  // ฟังก์ชันอัปเดตสถานะธีมบนหน้าเว็บ
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (e) {
      // ป้องกัน error ในโหมด incognito ที่ disable storage
    }

    if (themeToggle) {
      const themeText = themeToggle.querySelector('.theme-text');
      if (theme === 'dark') {
        themeToggle.setAttribute('aria-label', 'สลับเป็นโหมดสว่าง');
        themeToggle.setAttribute('title', 'สลับเป็นโหมดสว่าง');
        if (themeText) themeText.textContent = 'โหมดสว่าง';
      } else {
        themeToggle.setAttribute('aria-label', 'สลับเป็นโหมดมืด');
        themeToggle.setAttribute('title', 'สลับเป็นโหมดมืด');
        if (themeText) themeText.textContent = 'โหมดมืด';
      }
    }
  }

  // ตั้งค่าธีมเริ่มต้น
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  // สลับธีมเมื่อคลิกปุ่ม
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // ดักจับเมื่อผู้ใช้เปลี่ยนธีมของระบบปฏิบัติการ (OS)
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!localStorage.getItem('portfolio-theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  /* ==========================================================================
     3. Project Filter System (ระบบกรองหมวดหมู่ผลงาน)
     ========================================================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const projectCount = document.getElementById('projectCount');

  function updateVisibleCount(count) {
    if (projectCount) {
      projectCount.textContent = `${count} รายการ`;
    }
  }

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const filterCategory = this.getAttribute('data-filter');

        // ปรับสถานะปุ่ม Active
        filterButtons.forEach(function (btn) {
          btn.classList.remove('active');
          btn.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-pressed', 'true');

        // กรองการแสดงผลของ Card
        let visibleItems = 0;
        projectCards.forEach(function (card) {
          const itemCategory = card.getAttribute('data-category');

          if (filterCategory === 'all' || itemCategory === filterCategory) {
            card.classList.remove('hidden');
            visibleItems++;
          } else {
            card.classList.add('hidden');
          }
        });

        // อัปเดตตัวเลขจำนวนผลงาน
        updateVisibleCount(visibleItems);
      });
    });
  }

  /* ==========================================================================
     4. Registration Form (จัดการแบบฟอร์มหน้าสมัครสมาชิก)
     ========================================================================== */
  const registerForm = document.getElementById('registerForm');
  const registerStatus = document.getElementById('registerStatus');
  const birthdateInput = document.getElementById('birthdate');

  if (birthdateInput) {
    birthdateInput.max = new Date().toISOString().split('T')[0];
  }

  if (registerForm && registerStatus) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const formData = new FormData(registerForm);
      const hobbies = formData.getAll('hobbies');

      // สร้างข้อความสรุปผลด้วย textContent เพื่อความปลอดภัย (ป้องกัน XSS)
      registerStatus.replaceChildren();

      const heading = document.createElement('h2');
      heading.textContent = 'สมัครสมาชิกสำเร็จ!';

      const summary = [
        `ชื่อ-นามสกุล: ${formData.get('fullName') || '-'}`,
        `อีเมล: ${formData.get('email') || '-'}`,
        `เบอร์โทรศัพท์: ${formData.get('phone') || '-'}`,
        `วันเดือนปีเกิด: ${formData.get('birthdate') || '-'}`,
        `เพศ: ${formData.get('gender') || '-'}`,
        `งานอดิเรก: ${hobbies.length > 0 ? hobbies.join(', ') : 'ไม่ได้ระบุ'}`,
        `ระดับการศึกษา: ${formData.get('education') || '-'}`
      ];

      registerStatus.appendChild(heading);
      summary.forEach(function (line) {
        const p = document.createElement('p');
        p.textContent = line;
        registerStatus.appendChild(p);
      });

      registerStatus.hidden = false;
      registerStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    registerForm.addEventListener('reset', function () {
      registerStatus.hidden = true;
      registerStatus.replaceChildren();
    });
  }
});
