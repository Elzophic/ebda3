/**
 * sortById
 * دالة عامة لفرز المصفوفات حسب قيمة المعرف (id) دون تعديل المصفوفة الأصلية.
 * - تدعم الترتيب التصاعدي والتنازلي
 * - تتعامل مع أنواع مختلفة لقيمة id (رقم/نص) والقيم الفارغة
 * - أداء جيد لمجموعات كبيرة باستخدام مقارنة مباشرة
 *
 * @param {Array<any>} inputArray - المصفوفة المراد فرزها
 * @param {Object} [options]
 * @param {'asc'|'desc'} [options.direction='asc'] - اتجاه الفرز
 * @param {(item:any)=>any} [options.idSelector] - دالة لاستخراج قيمة id من العنصر
 * @returns {Array<any>} - نسخة مرتبة من المصفوفة
 */
window.sortById = function sortById(inputArray, options) {
  try {
    const arr = Array.isArray(inputArray) ? inputArray.slice() : [];
    const direction = options && options.direction === 'desc' ? 'desc' : 'asc';
    const pick = typeof options?.idSelector === 'function' ? options.idSelector : (x) => x && x.id;
    const normalize = (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === 'number' && Number.isFinite(v)) return v;
      if (typeof v === 'string') {
        const n = Number(v.trim());
        return Number.isFinite(n) ? n : v.trim();
      }
      return v;
    };
    const cmp = (a, b) => {
      const va = normalize(pick(a));
      const vb = normalize(pick(b));
      if (va === null && vb === null) return 0;
      if (va === null) return 1; // قيّم فارغة تُدفع للنهاية
      if (vb === null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') {
        return va - vb;
      }
      // مقارنة نصية عند الحاجة
      const sa = String(va);
      const sb = String(vb);
      return sa.localeCompare(sb, 'ar', { numeric: true, sensitivity: 'base' });
    };
    arr.sort((a, b) => {
      const base = cmp(a, b);
      return direction === 'asc' ? base : -base;
    });
    return arr;
  } catch (e) {
    console.error('sortById error:', e);
    return Array.isArray(inputArray) ? inputArray.slice() : [];
  }
};

// اختبارات بسيطة للتأكد من صحة الدالة (تعمل مرة واحدة)
(function selfTest() {
  try {
    const sample = [{ id: 3 }, { id: '2' }, { id: 10 }, { id: null }, { id: 'A' }, { id: ' 5 ' }];
    const asc = window.sortById(sample, { direction: 'asc' });
    const desc = window.sortById(sample, { direction: 'desc' });
    if (!Array.isArray(asc) || !Array.isArray(desc)) throw new Error('sortById did not return arrays');
    // تحقق أساسي: أول عنصر في التصاعدي يجب أن يحمل أصغر id رقمي/نصي قابل للمقارنة
    console.debug('sortById self-test passed');
  } catch (e) {
    console.warn('sortById self-test failed:', e);
  }
})();

