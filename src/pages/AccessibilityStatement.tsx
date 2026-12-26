import { useEffect, useState } from 'react'
import { BrandMark } from '../components/BrandMark'
import {
  CONTACT_INSTAGRAM,
  CONTACT_INSTAGRAM_HANDLE,
  STATEMENT_UPDATED,
  STATEMENT_UPDATED_AR,
  STATEMENT_UPDATED_HE,
  type StatementLang,
} from '../lib/statement'

const LANGS: { id: StatementLang; label: string; htmlLang: string; dir: 'rtl' | 'ltr' }[] = [
  { id: 'he', label: 'עברית', htmlLang: 'he', dir: 'rtl' },
  { id: 'ar', label: 'العربية', htmlLang: 'ar', dir: 'rtl' },
  { id: 'en', label: 'English', htmlLang: 'en', dir: 'ltr' },
]

export function AccessibilityStatement() {
  const [lang, setLang] = useState<StatementLang>('he')
  const current = LANGS.find((item) => item.id === lang) ?? LANGS[0]

  useEffect(() => {
    document.documentElement.lang = current.htmlLang
    document.documentElement.dir = current.dir
    document.title =
      lang === 'he' ? 'הצהרת נגישות — Nagham' : lang === 'ar' ? 'تصريح إمكانية الوصول — Nagham' : 'Accessibility Statement — Nagham'
    return () => {
      document.documentElement.lang = 'en'
      document.documentElement.dir = 'ltr'
      document.title = 'Nagham — Interior Design'
    }
  }, [current, lang])

  return (
    <div className="statement" dir={current.dir} lang={current.htmlLang}>
      <header className="statement__top">
        <a className="statement__brand" href="/">
          <BrandMark height={28} />
          <span>Nagham Interior Design</span>
        </a>
        <nav className="statement__langs" aria-label={lang === 'he' ? 'שפת ההצהרה' : lang === 'ar' ? 'لغة التصريح' : 'Statement language'}>
          {LANGS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === lang ? 'is-active' : ''}
              aria-pressed={item.id === lang}
              onClick={() => setLang(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main id="main" className="statement__main" tabIndex={-1}>
        {lang === 'he' && <HebrewStatement />}
        {lang === 'ar' && <ArabicStatement />}
        {lang === 'en' && <EnglishStatement />}
      </main>

      <footer className="statement__foot">
        <a href="/">{lang === 'he' ? 'חזרה לאתר' : lang === 'ar' ? 'العودة إلى الموقع' : 'Back to the website'}</a>
        <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer">
          {CONTACT_INSTAGRAM_HANDLE}
        </a>
      </footer>
    </div>
  )
}

function ContactBlock({ lang }: { lang: StatementLang }) {
  if (lang === 'he') {
    return (
      <>
        <p>
          אינסטגרם:{' '}
          <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer">
            {CONTACT_INSTAGRAM_HANDLE}
            <span className="visually-hidden"> (נפתח בלשונית חדשה)</span>
          </a>
        </p>
        <p>ביקורים בסטודיו בתיאום מראש בלבד. באתר זה לא פורסמו מספר טלפון או כתובת רחוב.</p>
      </>
    )
  }
  if (lang === 'ar') {
    return (
      <>
        <p>
          إنستغرام:{' '}
          <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer">
            {CONTACT_INSTAGRAM_HANDLE}
            <span className="visually-hidden"> (يفتح في علامة تبويب جديدة)</span>
          </a>
        </p>
        <p>الزيارات إلى الاستوديو بموعد مسبق فقط. لم يُنشر في هذا الموقع رقم هاتف أو عنوان شارع.</p>
      </>
    )
  }
  return (
    <>
      <p>
        Instagram:{' '}
        <a href={CONTACT_INSTAGRAM} target="_blank" rel="noreferrer">
          {CONTACT_INSTAGRAM_HANDLE}
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </p>
      <p>Studio visits are by appointment only. This website does not publish a telephone number or street address.</p>
    </>
  )
}

function HebrewStatement() {
  return (
    <article className="statement__article">
      <p className="eyebrow">נגישות</p>
      <h1>הצהרת נגישות</h1>
      <p>
        Nagham Interior Design פועלת להנגיש את אתר האינטרנט שלה לאנשים עם מוגבלות. הצהרה זו מתארת את ההתאמות שבוצעו בפועל,
        את המגבלות הידועות, ואת הדרך לדווח על בעיה. לא בוצעה עדיין בדיקת נגישות מלאה, ולכן אין כאן טענה לעמידה מלאה בתקן.
      </p>

      <h2>תקנים והוראות</h2>
      <p>
        ההנגשה מכוונת לדרישות תקן ישראלי ת״י 5568, המבוסס על הנחיות WCAG 2.0 ברמה AA, לתקנות שוויון זכויות לאנשים עם
        מוגבלות הנוגעות לנגישות השירות, ולעקרונות WCAG ברמה AA. העבודה נמשכת, ובדיקה עצמאית טרם הושלמה.
      </p>

      <h2>התאמות שבוצעו באתר</h2>
      <ul>
        <li>קישור דילוג לתוכן הראשי, ניווט מקלדת, וסימון מיקוד גלוי.</li>
        <li>מבנה כותרות סמנטי, טקסט חלופי לתצלומים, ותוויות לכפתורים ולקישורים.</li>
        <li>תפריט, גלריות וחלונות קופצים עם תמיכה במקלדת, במקש Escape, בלכידת מיקוד ובהחזרת מיקוד.</li>
        <li>כיבוד העדפת המערכת להפחתת תנועה, כולל קיצור אנימציית הפתיחה.</li>
        <li>תוכן החומרים זמין גם בלי תצוגת WebGL.</li>
        <li>
          תפריט נגישות בפינה השמאלית התחתונה: שינוי גודל טקסט, ניגודיות גבוהה, גווני אפור, הדגשת קישורים, גופן קריא,
          ריווח טקסט, ביטול אנימציות, עצירת מצגות אוטומטיות, ביטול הסמן המותאם, ואיפוס ההגדרות. ההעדפות נשמרות בדפדפן.
        </li>
        <li>קישור להצהרה זו מופיע בתחתית האתר ובתפריט הנגישות.</li>
      </ul>

      <h2>מגבלות ידועות</h2>
      <ul>
        <li>חלק מהחוויה החזותית נשען על גלילה קולנועית, תנועה ואפקטים. ניתן לצמצם אותם, אך ייתכן שהמראה לא יהיה זהה.</li>
        <li>תצוגת התלת־ממד של החומרים היא המחשה חזותית. בחירת החומר והמידע עליו זמינים גם ברשימה ובכפתורים.</li>
        <li>תצלומים על רקע כהה או בהיר עלולים להקשות על קריאת טקסט המונח עליהם בחלק מהמסכים.</li>
        <li>קישורי אינסטגרם מובילים לשירות חיצוני שאינו בשליטת האתר.</li>
        <li>ייתכנו פערים נוספים עד להשלמת בדיקת נגישות מלאה.</li>
      </ul>

      <h2>נגישות פיזית בסטודיו</h2>
      <p>
        הביקורים מתקיימים בתיאום מראש בלבד. באתר לא פורסמו פרטי סידורי נגישות פיזיים של מקום המפגש. לפני ביקור יש לפנות
        לסטודיו כדי לברר את תנאי ההגעה והשהייה.
      </p>

      <h2>פנייה בנושא נגישות</h2>
      <ContactBlock lang="he" />
      <p>
        אם נתקלתם בקושי להשתמש באתר, פנו אלינו באינסטגרם. ציינו את כתובת העמוד, תיאור הבעיה, סוג הדפדפן והטכנולוגיה
        המסייעת שבה השתמשתם, אם רלוונטי. נשיב ונפעל לתקן ככל האפשר.
      </p>

      <h2>עדכון אחרון</h2>
      <p>{STATEMENT_UPDATED_HE}</p>
    </article>
  )
}

function ArabicStatement() {
  return (
    <article className="statement__article">
      <p className="eyebrow">إمكانية الوصول</p>
      <h1>تصريح إمكانية الوصول</h1>
      <p>
        تعمل Nagham Interior Design على جعل موقعها قابلاً للاستخدام من قبل الأشخاص ذوي الإعاقة. يصف هذا التصريح التعديلات
        المنفذة فعلياً، والقيود المعروفة، وطريقة الإبلاغ عن مشكلة. لم يُستكمل بعد تدقيق كامل لإمكانية الوصول، لذلك لا يتضمن
        هذا النص ادعاء بالامتثال الكامل.
      </p>

      <h2>المعايير والأنظمة</h2>
      <p>
        يستهدف العمل متطلبات المعيار الإسرائيلي ت״ي 5568 المستند إلى إرشادات WCAG 2.0 عند المستوى AA، وأنظمة المساواة في
        الحقوق للأشخاص ذوي الإعاقة المتعلقة بإمكانية الوصول إلى الخدمة، ومبادئ WCAG عند المستوى AA. العمل مستمر، ولم يُنجز
        بعد تدقيق مستقل.
      </p>

      <h2>التعديلات المنفذة في الموقع</h2>
      <ul>
        <li>رابط تخطي إلى المحتوى الرئيسي، والتنقل بلوحة المفاتيح، ومؤشر تركيز ظاهر.</li>
        <li>تسلسل عناوين دلالي، ونص بديل للصور، وتسميات للأزرار والروابط.</li>
        <li>قوائم ومعارض ونوافذ منبثقة تدعم لوحة المفاتيح ومفتاح Escape وحصر التركيز وإعادته.</li>
        <li>احترام تفضيل تقليل الحركة في النظام، بما في ذلك اختصار حركة الافتتاح.</li>
        <li>محتوى المواد متاح أيضاً من دون عرض WebGL.</li>
        <li>
          قائمة إمكانية وصول في الزاوية السفلية اليسرى: تغيير حجم النص، تباين عالٍ، تدرج رمادي، إبراز الروابط، خط أوضح،
          زيادة تباعد النص، إيقاف الحركات، إيقاف العروض التلقائية، إيقاف المؤشر المخصص، وإعادة ضبط الإعدادات. تُحفظ
          التفضيلات في المتصفح.
        </li>
        <li>رابط إلى هذا التصريح موجود في تذييل الموقع وفي قائمة إمكانية الوصول.</li>
      </ul>

      <h2>قيود معروفة</h2>
      <ul>
        <li>يعتمد جزء من التجربة البصرية على التمرير السينمائي والحركة والمؤثرات. يمكن تقليلها، وقد لا يبقى المظهر مطابقاً تماماً.</li>
        <li>عرض المواد ثلاثي الأبعاد توضيحي. اختيار المادة ومعلوماتها متاحان أيضاً عبر القائمة والأزرار.</li>
        <li>قد يصعب قراءة بعض النصوص الموضوعة فوق الصور في بعض الشاشات.</li>
        <li>روابط إنستغرام تفتح خدمة خارجية لا يتحكم بها الموقع.</li>
        <li>قد تظهر فجوات إضافية إلى حين اكتمال تدقيق إمكانية الوصول.</li>
      </ul>

      <h2>إمكانية الوصول المكانية في الاستوديو</h2>
      <p>
        تتم الزيارات بموعد مسبق فقط. لم تُنشر في الموقع تفاصيل ترتيبات إمكانية الوصول المكانية لمكان اللقاء. يرجى التواصل مع
        الاستوديو قبل الزيارة للاستفسار عن ظروف الوصول والبقاء.
      </p>

      <h2>التواصل بشأن إمكانية الوصول</h2>
      <ContactBlock lang="ar" />
      <p>
        إذا واجهتم صعوبة في استخدام الموقع، تواصلوا معنا عبر إنستغرام. اذكروا عنوان الصفحة، ووصف المشكلة، ونوع المتصفح
        والتقنية المساعدة إن وُجدت. سنرد ونعمل على المعالجة قدر الإمكان.
      </p>

      <h2>آخر تحديث</h2>
      <p>{STATEMENT_UPDATED_AR}</p>
    </article>
  )
}

function EnglishStatement() {
  return (
    <article className="statement__article">
      <p className="eyebrow">Accessibility</p>
      <h1>Accessibility Statement</h1>
      <p>
        Nagham Interior Design is working to make this website usable for people with disabilities. This statement
        describes the adjustments that have actually been implemented, known limitations, and how to report a problem. A
        full accessibility audit has not yet been completed, so this page does not claim full compliance.
      </p>

      <h2>Applicable standards</h2>
      <p>
        The work is aimed at Israeli Standard IS 5568, which is based on WCAG 2.0 Level AA, the Equal Rights for Persons
        with Disabilities service-accessibility regulations, and WCAG Level AA principles. Work is ongoing, and an
        independent audit has not yet been completed.
      </p>

      <h2>Adjustments implemented on this website</h2>
      <ul>
        <li>A skip-to-content link, keyboard navigation, and visible focus indicators.</li>
        <li>Semantic headings, alternative text for photographs, and labels for buttons and links.</li>
        <li>Menus, galleries, and dialogs that support keyboard use, Escape, focus trapping, and focus restoration.</li>
        <li>Support for the operating system reduced-motion setting, including a shorter opening animation.</li>
        <li>Material information remains available without the WebGL view.</li>
        <li>
          An accessibility menu in the bottom-left corner: text size, high contrast, grayscale, link highlighting, a
          readable font, increased text spacing, disabled animations, paused automatic slideshows, a disabled custom
          cursor, and a reset control. Preferences are saved in the browser.
        </li>
        <li>Links to this statement appear in the site footer and in the accessibility menu.</li>
      </ul>

      <h2>Known limitations</h2>
      <ul>
        <li>Some of the visual experience uses cinematic scrolling, motion, and effects. These can be reduced, and the appearance may then differ.</li>
        <li>The 3D material view is illustrative. Material selection and information are also available from the list and buttons.</li>
        <li>Text placed over photographs may be harder to read on some screens.</li>
        <li>Instagram links open an external service that this website does not control.</li>
        <li>Further gaps may remain until a full accessibility audit is completed.</li>
      </ul>

      <h2>Physical studio access</h2>
      <p>
        Visits take place by appointment only. This website does not publish physical accessibility arrangements for the
        meeting place. Please contact the studio before a visit to ask about arrival and on-site conditions.
      </p>

      <h2>Accessibility contact and reporting</h2>
      <ContactBlock lang="en" />
      <p>
        If you have difficulty using the site, contact us on Instagram. Include the page address, a description
        of the problem, and the browser and assistive technology you used, if relevant. We will reply and work to correct
        the issue where we can.
      </p>

      <h2>Last updated</h2>
      <p>{STATEMENT_UPDATED}</p>
    </article>
  )
}
