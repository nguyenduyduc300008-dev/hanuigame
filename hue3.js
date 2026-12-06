/* =========================================================
   BẢO NGUYÊN XANH HOMESTAY — INTERACTIVE BOOKING ENGINE
   ========================================================= */

(() => {
  'use strict';

  const ROOM_DATA = {
    'pine-loft': {
      name: 'Nhà Gỗ Thông Mây',
      weekdayPrice: 950000,
      weekendPrice: 1150000,
      standardGuests: 2,
      maxGuests: 3,
      extraGuestFee: 150000,
      gallery: [
        'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80'
      ]
    },
    'tea-bungalow': {
      name: 'Bungalow Vườn Trà Xanh',
      weekdayPrice: 1450000,
      weekendPrice: 1750000,
      standardGuests: 2,
      maxGuests: 4,
      extraGuestFee: 150000,
      gallery: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80'
      ]
    },
    'grand-villa': {
      name: 'Villa Nguyên Căn Đại Ngàn',
      weekdayPrice: 3200000,
      weekendPrice: 3800000,
      standardGuests: 6,
      maxGuests: 10,
      extraGuestFee: 200000,
      gallery: [
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80'
      ]
    }
  };

  const VALID_PROMO_CODE = 'BAONGUYEN10';
  const PROMO_RATE = 0.1;

  const formatVND = (amount) =>
    new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + 'đ';

  const toISODate = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  /* ---------------------------------------------------------
     1. PRELOADER (1% -> 100%)
     --------------------------------------------------------- */
  const initPreloader = () => {
    const preloader = document.getElementById('preloader');
    const percentEl = document.getElementById('preloader-percent');
    const fillEl = document.getElementById('preloader-fill');
    const statusEl = document.getElementById('preloader-status');
    const skipBtn = document.getElementById('preloader-skip');

    if (!preloader || !percentEl || !fillEl) return;

    document.body.classList.add('is-loading');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const totalDuration = prefersReducedMotion ? 450 : 2100;
    const startTime = performance.now();
    let finished = false;
    let rafId = null;

    const getStatusMessage = (pct) => {
      if (pct < 35) return 'Đang chuẩn bị khu vườn xanh cho bạn...';
      if (pct < 70) return 'Đang đồng bộ lịch phòng trống & bảng giá...';
      if (pct < 100) return 'Đang hoàn tất không gian Bảo Nguyên Xanh...';
      return 'Chào mừng bạn đến với Bảo Nguyên Xanh!';
    };

    const finishPreloader = () => {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);

      percentEl.textContent = '100%';
      fillEl.style.width = '100%';
      if (statusEl) statusEl.textContent = getStatusMessage(100);

      setTimeout(() => {
        preloader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        revealVisibleElements();
      }, prefersReducedMotion ? 80 : 320);
    };

    const tick = (now) => {
      if (finished) return;
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / totalDuration);
      // Smooth ease-out progression from 1 to 100
      const eased = 1 - Math.pow(1 - linear, 2.2);
      const currentPct = Math.max(1, Math.min(100, Math.round(1 + eased * 99)));

      percentEl.textContent = `${currentPct}%`;
      fillEl.style.width = `${currentPct}%`;
      if (statusEl) statusEl.textContent = getStatusMessage(currentPct);

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishPreloader();
      }
    };

    if (skipBtn) {
      skipBtn.addEventListener('click', finishPreloader);
    }

    rafId = requestAnimationFrame(tick);
  };

  /* ---------------------------------------------------------
     2. SCROLL REVEAL & MOBILE MENU
     --------------------------------------------------------- */
  let revealObserver = null;
  const revealVisibleElements = () => {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  };

  const initMobileMenu = () => {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    const toggle = (forceState) => {
      const isOpen = forceState !== undefined ? forceState : drawer.hidden;
      drawer.hidden = !isOpen;
      btn.setAttribute('aria-expanded', String(isOpen));
    };

    btn.addEventListener('click', () => toggle());
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggle(false));
    });
  };

  /* ---------------------------------------------------------
     3. ROOM FILTER & GALLERY MODAL
     --------------------------------------------------------- */
  const initRoomsAndGallery = (onSelectRoom) => {
    const filterButtons = document.querySelectorAll('.filter-pill');
    const roomCards = document.querySelectorAll('.room-card');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const filter = btn.dataset.filter;

        roomCards.forEach((card) => {
          const categories = (card.dataset.category || '').split(' ');
          card.hidden = filter !== 'all' && !categories.includes(filter);
        });
      });
    });

    document.querySelectorAll('.select-room-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const roomId = btn.dataset.selectRoom;
        onSelectRoom(roomId);
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Gallery Modal
    const galleryModal = document.getElementById('gallery-modal');
    const galleryTitle = document.getElementById('gallery-title');
    const galleryGrid = document.getElementById('gallery-grid');
    const closeGalleryBtn = document.getElementById('close-gallery-modal');
    let lastTrigger = null;

    const closeGallery = () => {
      if (!galleryModal) return;
      galleryModal.hidden = true;
      lastTrigger?.focus();
    };

    document.querySelectorAll('.gallery-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const roomId = btn.dataset.gallery;
        const room = ROOM_DATA[roomId];
        if (!room || !galleryModal || !galleryGrid || !galleryTitle) return;

        lastTrigger = btn;
        galleryTitle.textContent = `Hình ảnh thực tế — ${room.name}`;
        galleryGrid.innerHTML = room.gallery
          .map(
            (src, idx) =>
              `<img src="${src}" alt="${room.name} - Góc chụp ${idx + 1}" loading="lazy" />`
          )
          .join('');
        galleryModal.hidden = false;
        closeGalleryBtn?.focus();
      });
    });

    closeGalleryBtn?.addEventListener('click', closeGallery);
    galleryModal?.addEventListener('click', (e) => {
      if (e.target === galleryModal) closeGallery();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && galleryModal && !galleryModal.hidden) closeGallery();
    });
  };

  /* ---------------------------------------------------------
     4. BOOKING CALCULATOR, QUICK SEARCH & FORM SUBMISSION
     --------------------------------------------------------- */
  const initBookingSystem = () => {
    const qsForm = document.getElementById('quick-search-form');
    const qsCheckin = document.getElementById('qs-checkin');
    const qsCheckout = document.getElementById('qs-checkout');
    const qsGuests = document.getElementById('qs-guests');
    const qsRoom = document.getElementById('qs-room');
    const searchFeedback = document.getElementById('search-feedback');

    const bkForm = document.getElementById('booking-form');
    const bkRoom = document.getElementById('bk-room');
    const bkGuests = document.getElementById('bk-guests');
    const bkGuestHint = document.getElementById('bk-guest-hint');
    const bkCheckin = document.getElementById('bk-checkin');
    const bkCheckout = document.getElementById('bk-checkout');
    const bkPromo = document.getElementById('bk-promo');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const promoStatus = document.getElementById('promo-status');
    const addonCheckboxes = document.querySelectorAll('input[name="addon"]');
    const submitBtn = document.getElementById('submit-booking-btn');

    // Summary elements
    const sumRoomName = document.getElementById('sum-room-name');
    const sumDates = document.getElementById('sum-dates');
    const sumNightlyLabel = document.getElementById('sum-nightly-label');
    const sumNightlyVal = document.getElementById('sum-nightly-val');
    const rowExtraGuest = document.getElementById('row-extra-guest');
    const sumExtraLabel = document.getElementById('sum-extra-label');
    const sumExtraVal = document.getElementById('sum-extra-val');
    const rowAddons = document.getElementById('row-addons');
    const sumAddonsVal = document.getElementById('sum-addons-val');
    const rowDiscount = document.getElementById('row-discount');
    const sumDiscountVal = document.getElementById('sum-discount-val');
    const sumTotal = document.getElementById('sum-total');
    const sumDeposit = document.getElementById('sum-deposit');
    const sumRemaining = document.getElementById('sum-remaining');

    // Initialize default dates (tomorrow -> +2 days)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const afterTomorrow = new Date(today);
    afterTomorrow.setDate(today.getDate() + 3);

    const minISO = toISODate(today);
    const defaultInISO = toISODate(tomorrow);
    const defaultOutISO = toISODate(afterTomorrow);

    [qsCheckin, bkCheckin].forEach((el) => {
      if (!el) return;
      el.min = minISO;
      el.value = defaultInISO;
    });
    [qsCheckout, bkCheckout].forEach((el) => {
      if (!el) return;
      el.min = defaultInISO;
      el.value = defaultOutISO;
    });

    let promoApplied = false;
    let latestCalculation = { total: 0, deposit: 0, nights: 2 };

    const countNightsAndBreakdown = (inStr, outStr, room) => {
      const start = new Date(`${inStr}T00:00:00`);
      const end = new Date(`${outStr}T00:00:00`);
      const diffMs = end - start;
      const nights = Math.max(0, Math.round(diffMs / 86400000));
      if (nights <= 0) return { nights: 0, roomSubtotal: 0, weekendNights: 0 };

      let roomSubtotal = 0;
      let weekendNights = 0;
      for (let i = 0; i < nights; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const day = d.getDay(); // 5=Fri, 6=Sat, 0=Sun
        const isWeekend = day === 5 || day === 6 || day === 0;
        if (isWeekend) weekendNights++;
        roomSubtotal += isWeekend ? room.weekendPrice : room.weekdayPrice;
      }
      return { nights, roomSubtotal, weekendNights };
    };

    const highlightSelectedCard = (roomId) => {
      document.querySelectorAll('.room-card').forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.roomId === roomId);
      });
    };

    const updateSummary = () => {
      const roomId = bkRoom.value;
      const room = ROOM_DATA[roomId];
      if (!room) return;

      highlightSelectedCard(roomId);
      bkGuests.max = String(room.maxGuests);
      const guestCount = Math.max(1, parseInt(bkGuests.value || '1', 10));

      if (bkGuestHint) {
        bkGuestHint.textContent = `Tiêu chuẩn ${room.standardGuests} khách, tối đa ${room.maxGuests} khách. Phụ thu thêm người ${formatVND(room.extraGuestFee)}/khách/đêm.`;
      }

      const { nights, roomSubtotal, weekendNights } = countNightsAndBreakdown(
        bkCheckin.value,
        bkCheckout.value,
        room
      );
      const effectiveNights = Math.max(1, nights);

      const extraGuests = Math.max(0, Math.min(guestCount, room.maxGuests) - room.standardGuests);
      const extraGuestTotal = extraGuests * room.extraGuestFee * effectiveNights;

      let addonsTotal = 0;
      addonCheckboxes.forEach((cb) => {
        if (cb.checked) addonsTotal += parseInt(cb.dataset.price || '0', 10);
      });

      const subtotalBeforeDiscount = roomSubtotal + extraGuestTotal + addonsTotal;
      const discountAmount = promoApplied ? Math.round(roomSubtotal * PROMO_RATE) : 0;
      const total = Math.max(0, subtotalBeforeDiscount - discountAmount);
      const deposit = Math.round(total * 0.3);
      const remaining = total - deposit;

      latestCalculation = { total, deposit, nights: effectiveNights, roomName: room.name, guestCount };

      sumRoomName.textContent = room.name;
      sumDates.textContent =
        nights > 0
          ? `${nights} đêm (${weekendNights} đêm cuối tuần) · ${guestCount} khách`
          : 'Vui lòng chọn ngày trả phòng sau ngày nhận phòng';

      sumNightlyLabel.textContent = `Tiền phòng (${effectiveNights} đêm)`;
      sumNightlyVal.textContent = formatVND(roomSubtotal || room.weekdayPrice);

      rowExtraGuest.hidden = extraGuestTotal <= 0;
      if (extraGuestTotal > 0) {
        sumExtraLabel.textContent = `Phụ thu ${extraGuests} khách × ${effectiveNights} đêm`;
        sumExtraVal.textContent = formatVND(extraGuestTotal);
      }

      rowAddons.hidden = addonsTotal <= 0;
      if (addonsTotal > 0) sumAddonsVal.textContent = formatVND(addonsTotal);

      rowDiscount.hidden = discountAmount <= 0;
      if (discountAmount > 0) sumDiscountVal.textContent = `-${formatVND(discountAmount)}`;

      sumTotal.textContent = formatVND(total);
      sumDeposit.textContent = formatVND(deposit);
      sumRemaining.textContent = formatVND(remaining);
    };

    // Quick search sync
    qsForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (qsCheckin.value && qsCheckout.value && qsCheckout.value <= qsCheckin.value) {
        searchFeedback.textContent = 'Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.';
        return;
      }

      bkCheckin.value = qsCheckin.value;
      bkCheckout.value = qsCheckout.value;
      const chosenGuests = parseInt(qsGuests.value, 10);
      bkGuests.value = String(chosenGuests);

      if (qsRoom.value !== 'all') {
        bkRoom.value = qsRoom.value;
        searchFeedback.textContent = `Đã tìm thấy lịch trống cho ${ROOM_DATA[qsRoom.value].name} (${chosenGuests} khách). Giá bên dưới đã được cập nhật!`;
        updateSummary();
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        // Suggest suitable room based on guest count
        if (chosenGuests > 4) bkRoom.value = 'grand-villa';
        searchFeedback.textContent = `Có hạng phòng phù hợp cho ${chosenGuests} khách trong ngày bạn chọn. Mời chọn căn bên dưới.`;
        updateSummary();
        document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Promo code
    applyPromoBtn?.addEventListener('click', () => {
      const code = (bkPromo.value || '').trim().toUpperCase();
      if (code === VALID_PROMO_CODE) {
        promoApplied = true;
        promoStatus.textContent = 'Đã áp dụng mã giảm 10% tiền phòng đặt trực tiếp!';
        promoStatus.style.color = '#15803D';
      } else if (!code) {
        promoApplied = false;
        promoStatus.textContent = 'Gợi ý: Nhập BAONGUYEN10 để nhận ưu đãi 10%.';
        promoStatus.style.color = '';
      } else {
        promoApplied = false;
        promoStatus.textContent = 'Mã ưu đãi chưa hợp lệ (Thử mã BAONGUYEN10).';
        promoStatus.style.color = '#B91C1C';
      }
      updateSummary();
    });

    [bkRoom, bkGuests, bkCheckin, bkCheckout].forEach((el) => {
      el?.addEventListener('change', () => {
        if (el === bkCheckin && bkCheckout.value <= bkCheckin.value) {
          const nextDay = new Date(`${bkCheckin.value}T00:00:00`);
          nextDay.setDate(nextDay.getDate() + 1);
          bkCheckout.value = toISODate(nextDay);
        }
        updateSummary();
      });
    });

    addonCheckboxes.forEach((cb) => cb.addEventListener('change', updateSummary));

    // Form validation & Modal
    const confirmModal = document.getElementById('confirm-modal');
    const closeConfirmBtn = document.getElementById('close-confirm-modal');
    const modalCode = document.getElementById('modal-booking-code');
    const modalSummaryText = document.getElementById('modal-summary-text');
    const modalDeposit = document.getElementById('modal-deposit-amount');
    const modalTransferNote = document.getElementById('modal-transfer-note');
    const copyTransferBtn = document.getElementById('copy-transfer-btn');

    const setFieldError = (id, msg) => {
      const el = document.getElementById(id);
      if (el) el.textContent = msg;
    };

    bkForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      setFieldError('err-checkin', '');
      setFieldError('err-checkout', '');
      setFieldError('err-name', '');
      setFieldError('err-phone', '');
      setFieldError('err-email', '');
      setFieldError('err-agree', '');

      if (!bkCheckin.value) {
        setFieldError('err-checkin', 'Vui lòng chọn ngày nhận phòng.');
        valid = false;
      }
      if (!bkCheckout.value || bkCheckout.value <= bkCheckin.value) {
        setFieldError('err-checkout', 'Ngày trả phòng phải sau ngày nhận phòng.');
        valid = false;
      }

      const guestName = document.getElementById('bk-name').value.trim();
      const guestPhone = document.getElementById('bk-phone').value.trim();
      const guestEmail = document.getElementById('bk-email').value.trim();
      const agreed = document.getElementById('bk-agree').checked;

      if (guestName.length < 2) {
        setFieldError('err-name', 'Vui lòng nhập họ tên đầy đủ.');
        valid = false;
      }
      if (!/^[0-9+\s.-]{9,15}$/.test(guestPhone)) {
        setFieldError('err-phone', 'Số điện thoại/Zalo chưa đúng định dạng.');
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
        setFieldError('err-email', 'Email chưa hợp lệ.');
        valid = false;
      }
      if (!agreed) {
        setFieldError('err-agree', 'Vui lòng xác nhận đồng ý chính sách cọc và hoàn hủy.');
        valid = false;
      }

      if (!valid) return;

      // Loading button state to prevent duplicate submissions
      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Đang tạo mã giữ phòng...';

      setTimeout(() => {
        const randomCode = `BNX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        modalCode.textContent = randomCode;
        modalDeposit.textContent = formatVND(latestCalculation.deposit);
        modalTransferNote.textContent = `${randomCode} ${guestPhone.replace(/\s+/g, '')}`;
        modalSummaryText.innerHTML = `
          <div><strong>Khách hàng:</strong> ${guestName} (${guestPhone})</div>
          <div><strong>Hạng phòng:</strong> ${latestCalculation.roomName} · ${latestCalculation.guestCount} khách</div>
          <div><strong>Thời gian:</strong> ${bkCheckin.value} → ${bkCheckout.value} (${latestCalculation.nights} đêm)</div>
          <div><strong>Tổng chi phí:</strong> ${formatVND(latestCalculation.total)}</div>
        `;

        confirmModal.hidden = false;
        closeConfirmBtn?.focus();
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }, 450);
    });

    const closeConfirmModal = () => {
      if (!confirmModal) return;
      confirmModal.hidden = true;
      submitBtn?.focus();
    };

    closeConfirmBtn?.addEventListener('click', closeConfirmModal);
    confirmModal?.addEventListener('click', (e) => {
      if (e.target === confirmModal) closeConfirmModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && confirmModal && !confirmModal.hidden) closeConfirmModal();
    });

    copyTransferBtn?.addEventListener('click', async () => {
      const note = modalTransferNote?.textContent || '';
      try {
        await navigator.clipboard.writeText(note);
        copyTransferBtn.textContent = 'Đã sao chép!';
        setTimeout(() => {
          copyTransferBtn.textContent = 'Sao chép nội dung CK';
        }, 1800);
      } catch {
        copyTransferBtn.textContent = note;
      }
    });

    updateSummary();

    return {
      selectRoom: (roomId) => {
        if (ROOM_DATA[roomId]) {
          bkRoom.value = roomId;
          updateSummary();
        }
      }
    };
  };

  /* ---------------------------------------------------------
     5. FAQ ACCORDION
     --------------------------------------------------------- */
  const initFAQ = () => {
    const questions = document.querySelectorAll('.faq-question');
    questions.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const answer = btn.nextElementSibling;
        btn.setAttribute('aria-expanded', String(!expanded));
        if (answer) answer.hidden = expanded;
      });
    });
  };

  /* ---------------------------------------------------------
     BOOTSTRAP
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initMobileMenu();
    const bookingApi = initBookingSystem();
    initRoomsAndGallery((roomId) => bookingApi.selectRoom(roomId));
    initFAQ();
  });
})();
