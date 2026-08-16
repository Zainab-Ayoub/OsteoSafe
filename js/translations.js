// OsteoSafe translations
const I18N = {
  en: { clf_h1:"Check a move before you do it.", clf_lede:"Paste a YouTube link, upload a PDF, or describe the exercise in your own words. We'll check it against osteoporosis exercise guidelines and give you a clear verdict." },
  es: { clf_h1:"Revisa un movimiento antes de hacerlo.", clf_lede:"Pega un enlace de YouTube, sube un PDF, o describe el ejercicio con tus propias palabras. Lo verificaremos con las guías de ejercicio para osteoporosis." },
  ur: { clf_h1:"حرکت کرنے سے پہلے اسے جانچ لیں۔", clf_lede:"یوٹیوب لنک، پی ڈی ایف، یا اپنے الفاظ میں ورزش کی وضاحت درج کریں۔ ہم اسے آسٹیوپوروسس کی ہدایات کے مطابق جانچیں گے۔" }
};

export function initTranslations() {
  const select = document.getElementById('langSelect');
  select.addEventListener('change', e => {
    const d = I18N[e.target.value] || I18N.en;
    document.body.dir = e.target.value === 'ur' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (d[key]) el.textContent = d[key];
    });
  });
}
