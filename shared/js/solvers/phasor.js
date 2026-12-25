/**
 * Lõi 2: Toán học số phức / Phasor 3 pha (thuần logic, KHÔNG phụ thuộc DOM).
 * Dùng classic script gắn namespace toàn cục window.SimPhasor để chạy cả file:// offline
 * và GitHub Pages; cấu trúc hàm tách sạch để dễ chuyển đổi sang TypeScript (phasorSolver.ts).
 */
(function (global) {
  'use strict';

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const EPS = 1e-6;

  // ---------- Phép toán số phức cơ bản ----------

  function rect(re, im) {
    return { re: Number(re) || 0, im: Number(im) || 0 };
  }

  function polar(mag, degMath) {
    const r = Number(mag) || 0;
    const rad = (Number(degMath) || 0) * DEG2RAD;
    return { re: r * Math.cos(rad), im: r * Math.sin(rad) };
  }

  function add(a, b) {
    return { re: a.re + b.re, im: a.im + b.im };
  }

  function sub(a, b) {
    return { re: a.re - b.re, im: a.im - b.im };
  }

  function mul(a, b) {
    return {
      re: a.re * b.re - a.im * b.im,
      im: a.re * b.im + a.im * b.re
    };
  }

  function div(a, b) {
    const denom = b.re * b.re + b.im * b.im;
    if (denom < EPS) return { re: 0, im: 0 };
    return {
      re: (a.re * b.re + a.im * b.im) / denom,
      im: (a.im * b.re - a.re * b.im) / denom
    };
  }

  function conj(a) {
    return { re: a.re, im: -a.im };
  }

  function mag(a) {
    return Math.hypot(a.re, a.im);
  }

  function degMath(a) {
    if (mag(a) < EPS) return 0;
    return Math.atan2(a.im, a.re) * RAD2DEG;
  }

  function normDeg360(deg) {
    const d = deg % 360;
    return d < 0 ? d + 360 : d;
  }

  function normDeg180(deg) {
    let d = normDeg360(deg);
    if (d > 180) d -= 360;
    return d;
  }

  /**
   * Đổi góc mặt phẳng phức chuẩn (CCW từ trục +X) sang góc hiển thị công tơ điện:
   * gốc 0° ở đỉnh 12 giờ, chiều dương (góc trễ) thuận chiều kim đồng hồ.
   * Thuận pha ABC có U_A = 0°, U_B = 120°, U_C = 240°.
   */
  function mathToMeterDeg(angleMath) {
    return normDeg360(90 - angleMath);
  }

  function meterToMathDeg(angleMeter) {
    return normDeg180(90 - angleMeter);
  }

  function roundVal(val, decimals = 2) {
    const f = Math.pow(10, decimals);
    const r = Math.round(val * f) / f;
    return Object.is(r, -0) ? 0 : r;
  }

  /**
   * Nhận diện thứ tự pha của bộ 3 vector [A, B, C] (theo chiều CCW chuẩn).
   * @param {Array<{re:number, im:number}>} vectors
   * @param {number} minMag Ngưỡng biên độ tối thiểu để coi là có vector
   * @returns {'POSITIVE'|'NEGATIVE'|'MISSING'|'DUPLICATE'|'UNBALANCED'}
   */
  function detectSequence(vectors, minMag = 0.05) {
    if (!vectors || vectors.length !== 3) return 'MISSING';
    const mags = vectors.map(mag);
    if (mags.some(m => m < minMag)) return 'MISSING';

    const a = degMath(vectors[0]);
    const b = degMath(vectors[1]);
    const c = degMath(vectors[2]);

    // Khoảng lệch góc trễ (theo chiều kim đồng hồ trên biểu đồ vector)
    const ab = normDeg360(a - b);
    const bc = normDeg360(b - c);
    const ca = normDeg360(c - a);

    // Nếu 2 vector gần trùng nhau (< 20° hoặc > 340°)
    if (ab < 20 || ab > 340 || bc < 20 || bc > 340 || ca < 20 || ca > 340) {
      return 'DUPLICATE';
    }

    const closeTo = (x, target) => Math.abs(normDeg180(x - target)) <= 35;

    // Thứ tự thuận A-B-C: B trễ A 120°, C trễ B 120°, A trễ C 120°
    if (closeTo(ab, 120) && closeTo(bc, 120) && closeTo(ca, 120)) {
      return 'POSITIVE';
    }
    // Thứ tự nghịch A-C-B: B vượt A 120° (tức trễ 240°)
    if (closeTo(ab, 240) && closeTo(bc, 240) && closeTo(ca, 240)) {
      return 'NEGATIVE';
    }
    return 'UNBALANCED';
  }

  function sequenceLabel(code) {
    switch (code) {
      case 'POSITIVE': return 'Thuận (A-B-C)';
      case 'NEGATIVE': return 'Nghịch (A-C-B)';
      case 'MISSING': return 'Thiếu pha';
      case 'DUPLICATE': return 'Trùng pha';
      default: return 'Lệch góc bất thường';
    }
  }

  /**
   * Tính hệ thống 3 pha 4 dây (công tơ 3 phần tử đo).
   *
   * config = {
   *   uBase: 220,              // Điện áp pha hiệu dụng nguồn (V)
   *   iBase: 5,                // Dòng điện pha hiệu dụng tải (A)
   *   phiDeg: 30,              // Góc lệch pha tải (độ): >0 cảm kháng (trễ), =0 thuần trở, <0 dung kháng (sớm)
   *   sourceSequence: 'ABC',   // 'ABC' (thuận) hoặc 'ACB' (nghịch)
   *   voltageMap: { A: 'A', B: 'B', C: 'C' },           // Nguồn áp cấp vào cực U_A, U_B, U_C ('A'|'B'|'C'|'0')
   *   currentMap: { A: 'A', B: 'B', C: 'C' },           // Nguồn dòng cấp vào phần tử I_A, I_B, I_C ('A'|'B'|'C'|'0')
   *   currentPolarity: { A: 1, B: 1, C: 1 },            // Cực tính TI: +1 thuận (S1->S2), -1 đảo ngược (S2->S1)
   *   referenceMode: 'source'  // 'source': giữ gốc U_A nguồn ở 0° | 'meterA': xoay để U_A công tơ về 0°
   * }
   */
  function solveMeter3P4W(config) {
    const phases = ['A', 'B', 'C'];
    const uBase = typeof config.uBase === 'number' ? config.uBase : 220;
    const iBase = typeof config.iBase === 'number' ? config.iBase : 5;
    const phiDeg = typeof config.phiDeg === 'number' ? config.phiDeg : 30;
    const sourceSeq = config.sourceSequence === 'ACB' ? 'ACB' : 'ABC';

    const vMap = config.voltageMap || { A: 'A', B: 'B', C: 'C' };
    const iMap = config.currentMap || { A: 'A', B: 'B', C: 'C' };
    const iPol = config.currentPolarity || { A: 1, B: 1, C: 1 };
    const referenceMode = config.referenceMode === 'meterA' ? 'meterA' : 'source';

    // Điện áp nguồn đối xứng (U_A nguồn ở +90° math = 0° đỉnh 12 giờ)
    const srcUAngles = sourceSeq === 'ABC'
      ? { A: 90, B: -30, C: -150 }
      : { A: 90, B: -150, C: -30 };

    const srcU = {
      A: polar(uBase, srcUAngles.A),
      B: polar(uBase, srcUAngles.B),
      C: polar(uBase, srcUAngles.C),
      '0': rect(0, 0)
    };

    const srcI = {
      A: polar(iBase, srcUAngles.A - phiDeg),
      B: polar(iBase, srcUAngles.B - phiDeg),
      C: polar(iBase, srcUAngles.C - phiDeg),
      '0': rect(0, 0)
    };

    // Công suất thực tế của tải (giả thiết cân bằng 3 pha)
    const pTrue = 3 * uBase * iBase * Math.cos(phiDeg * DEG2RAD);
    const qTrue = 3 * uBase * iBase * Math.sin(phiDeg * DEG2RAD);
    const sTrue = 3 * uBase * iBase;

    // Vector đo được tại các cực công tơ trước khi xoay góc tham chiếu
    const rawU = {};
    const rawI = {};
    for (const ph of phases) {
      const uKey = vMap[ph] in srcU ? vMap[ph] : '0';
      const iKey = iMap[ph] in srcI ? iMap[ph] : '0';
      const pol = iPol[ph] === -1 ? -1 : 1;
      rawU[ph] = srcU[uKey];
      rawI[ph] = { re: srcI[iKey].re * pol, im: srcI[iKey].im * pol };
    }

    // Xác định góc xoay tham chiếu (nếu chọn 'meterA', xoay để U_A công tơ nằm đúng 0° đỉnh 12 giờ)
    let rotDeg = 0;
    let referenceNote = 'Gốc chuẩn: Áp nguồn pha A ở 0° (đỉnh 12 giờ).';
    if (referenceMode === 'meterA') {
      if (mag(rawU.A) > EPS) {
        rotDeg = 90 - degMath(rawU.A);
        referenceNote = 'Gốc công tơ: Xoay theo cực áp U_A đo được = 0° (giống màn hình máy đo thực tế).';
      } else {
        rotDeg = 0;
        referenceNote = 'Cực U_A mất áp (0V), tự giữ gốc nguồn để tránh mất phương hướng.';
      }
    }

    const rotator = polar(1, rotDeg);

    let totalP = 0;
    let totalQ = 0;
    const perPhase = {};
    const uVecs = [];
    const iVecs = [];

    for (const ph of phases) {
      const uVec = mul(rawU[ph], rotator);
      const iVec = mul(rawI[ph], rotator);
      const uMag = mag(uVec);
      const iMag = mag(iVec);

      // S = U * conj(I) => P = Re(S), Q = Im(S)
      const sComplex = mul(uVec, conj(iVec));
      const p = sComplex.re;
      const q = sComplex.im;
      const s = Math.hypot(p, q);
      const hasBoth = uMag > EPS && iMag > EPS;
      const phasePhi = hasBoth ? normDeg180(degMath(uVec) - degMath(iVec)) : null;
      const cosPhi = hasBoth ? (p / s) : null;

      totalP += p;
      totalQ += q;
      uVecs.push(uVec);
      iVecs.push(iVec);

      perPhase[ph] = {
        phase: ph,
        uSource: vMap[ph],
        iSource: iMap[ph],
        polarity: iPol[ph] === -1 ? -1 : 1,
        u: uVec,
        i: iVec,
        uMag,
        iMag,
        uDegMath: uMag > EPS ? degMath(uVec) : null,
        iDegMath: iMag > EPS ? degMath(iVec) : null,
        uDegMeter: uMag > EPS ? mathToMeterDeg(degMath(uVec)) : null,
        iDegMeter: iMag > EPS ? mathToMeterDeg(degMath(iVec)) : null,
        phiDeg: phasePhi,
        p,
        q,
        s,
        cosPhi
      };
    }

    const totalS = Math.hypot(totalP, totalQ);
    const totalCosPhi = totalS > EPS ? totalP / totalS : 0;
    const totalPhiDeg = totalS > EPS ? normDeg180(Math.atan2(totalQ, totalP) * RAD2DEG) : null;

    // Sai số đo đếm (%): (P_đo - P_thực) / |P_thực| * 100
    let errorPct = 0;
    let captureRatio = 0;
    if (Math.abs(pTrue) > EPS) {
      errorPct = ((totalP - pTrue) / pTrue) * 100;
      captureRatio = totalP / pTrue;
    } else {
      errorPct = Math.abs(totalP) > EPS ? 100 : 0;
      captureRatio = Math.abs(totalP) < EPS ? 1 : 0;
    }

    const uSeq = detectSequence(uVecs, uBase * 0.1);
    const iSeq = detectSequence(iVecs, iBase * 0.1);

    const diagnostics = diagnoseMeterState({
      perPhase,
      uSeq,
      iSeq,
      totalP,
      totalQ,
      pTrue,
      errorPct,
      phiDeg,
      vMap,
      iMap,
      iPol,
      sourceSeq
    });

    return {
      phases: perPhase,
      totals: {
        p: totalP,
        q: totalQ,
        s: totalS,
        cosPhi: totalCosPhi,
        phiDeg: totalPhiDeg,
        pTrue,
        qTrue,
        sTrue,
        errorPct,
        captureRatio
      },
      sequences: {
        voltage: uSeq,
        voltageLabel: sequenceLabel(uSeq),
        current: iSeq,
        currentLabel: sequenceLabel(iSeq)
      },
      rotationAppliedDeg: rotDeg,
      referenceNote,
      diagnostics
    };
  }

  /**
   * Phân tích và sinh chẩn đoán tiếng Việt từ kết quả giải phasor.
   */
  function diagnoseMeterState(ctx) {
    const { perPhase, uSeq, iSeq, totalP, pTrue, errorPct, phiDeg, vMap, iMap, iPol } = ctx;
    const issues = [];
    const phases = ['A', 'B', 'C'];

    const missingU = phases.filter(ph => vMap[ph] === '0');
    const missingI = phases.filter(ph => iMap[ph] === '0');
    const reversedTI = phases.filter(ph => iMap[ph] !== '0' && iPol[ph] === -1);
    const swappedU = phases.filter(ph => vMap[ph] !== '0' && vMap[ph] !== ph);
    const swappedI = phases.filter(ph => iMap[ph] !== '0' && iMap[ph] !== ph);

    if (missingU.length > 0) {
      issues.push(`Mất điện áp pha ${missingU.join(', ')} (đứt cầu chì TU / hở mạch áp).`);
    }
    if (missingI.length > 0) {
      issues.push(`Mất dòng điện pha ${missingI.join(', ')} (hở mạch dòng / nối tắt thứ cấp TI).`);
    }
    if (reversedTI.length > 0) {
      if (reversedTI.length === 3) {
        issues.push('Đảo cực tính cả 3 TI (hoặc công suất truyền ngược chiều 180°).');
      } else {
        issues.push(`Đảo cực tính TI pha ${reversedTI.join(', ')} (nhầm S1–S2, vector dòng ngược 180°).`);
      }
    }
    if (uSeq === 'NEGATIVE' && iSeq === 'NEGATIVE' && swappedU.length === 0 && swappedI.length === 0) {
      issues.push('Ngược thứ tự pha lưới nguồn (A-C-B trên cả mạch áp và mạch dòng).');
    } else {
      if (swappedU.length > 0) {
        issues.push(`Đấu sai thứ tự / hoán đổi dây áp (${swappedU.map(p => `U_${p}←${vMap[p]}`).join(', ')}).`);
      }
      if (swappedI.length > 0) {
        issues.push(`Chéo mạch dòng sang sai phần tử (${swappedI.map(p => `I_${p}←${iMap[p]}`).join(', ')}).`);
      }
    }
    if (uSeq === 'DUPLICATE') {
      issues.push('Có ít nhất hai cực áp đang nối trùng cùng một pha nguồn.');
    }
    if (iSeq === 'DUPLICATE') {
      issues.push('Có ít nhất hai phần tử dòng đang nhận cùng một pha dòng.');
    }

    // Xác định mức độ và tiêu đề chẩn đoán
    let severity = 'ok'; // 'ok' | 'info' | 'warning' | 'danger'
    let title = 'Đấu nối đúng chuẩn 3 pha 4 dây';
    let summary = '';

    const loadType = Math.abs(phiDeg) < 3
      ? 'thuần trở (φ ≈ 0°)'
      : (phiDeg > 0 ? `cảm kháng (I trễ U ${roundVal(phiDeg, 0)}°)` : `dung kháng (I vượt trước U ${roundVal(Math.abs(phiDeg), 0)}°)`);

    if (issues.length === 0) {
      if (phiDeg < -5) {
        severity = 'info';
        title = 'Đúng đấu nối — Tải dung kháng (phát Q)';
        summary = `Ba pha cân bằng thuận A-B-C, tải ${loadType}. Công suất phản kháng Q âm (thường gặp khi bù dư tụ bù).`;
      } else {
        severity = 'ok';
        title = 'Đúng đấu nối — Thứ tự pha thuận A-B-C';
        summary = `Ba cặp U–I đồng pha chuẩn, tải ${loadType}. Công tơ đo đủ 100% công suất thực tế.`;
      }
    } else if (uSeq === 'NEGATIVE' && iSeq === 'NEGATIVE' && reversedTI.length === 0 && missingU.length === 0 && missingI.length === 0 && swappedU.length === 0 && swappedI.length === 0) {
      severity = 'warning';
      title = 'Ngược thứ tự pha (A-C-B)';
      summary = 'Cả mạch áp và dòng đều quay ngược thứ tự nhưng từng cặp U–I vẫn khớp pha nên P đo ≈ P thực. Cần đảo lại 2 pha nguồn để tránh quay ngược động cơ 3 pha.';
    } else if (totalP < -EPS) {
      severity = 'danger';
      title = 'Cảnh báo nghiêm trọng: Công suất tổng âm (P < 0)';
      summary = `Tổng công suất đo được ngược chiều thực tế (${roundVal(totalP, 0)} W so với ${roundVal(pTrue, 0)} W, sai số ${roundVal(errorPct, 1)}%). ${issues.join(' ')}`;
    } else if (Math.abs(totalP) < Math.abs(pTrue) * 0.08 && Math.abs(pTrue) > EPS) {
      severity = 'danger';
      title = 'Mất gần như toàn bộ công suất đo (P ≈ 0)';
      summary = `Các phần tử đo triệt tiêu nhau (sai số ${roundVal(errorPct, 1)}%). ${issues.join(' ')}`;
    } else if (errorPct < -1) {
      severity = 'danger';
      title = `Đo thiếu sản lượng (sai số ${roundVal(errorPct, 1)}%)`;
      const lossPct = roundVal(Math.abs(errorPct), 1);
      summary = `Công tơ chỉ ghi nhận ${roundVal((totalP / pTrue) * 100, 1)}% công suất thực tế (thất thoát ${lossPct}%). ${issues.join(' ')}`;
    } else {
      severity = 'warning';
      title = 'Phát hiện bất thường đấu nối';
      summary = issues.join(' ');
    }

    const negPhases = phases.filter(ph => perPhase[ph].p < -EPS);
    if (negPhases.length > 0 && issues.length === 0) {
      severity = 'danger';
      title = `Công suất âm tại pha ${negPhases.join(', ')}`;
    }

    return { severity, title, summary, issues, loadType };
  }

  global.SimPhasor = {
    rect,
    polar,
    add,
    sub,
    mul,
    div,
    conj,
    mag,
    degMath,
    normDeg360,
    normDeg180,
    mathToMeterDeg,
    meterToMathDeg,
    roundVal,
    detectSequence,
    sequenceLabel,
    solveMeter3P4W
  };
})(window);
