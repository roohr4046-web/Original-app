import React from "react";
import { Shield, Lock, Eye, FileText, CheckCircle } from "lucide-react";

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12 transition-colors" style={{ direction: "rtl" }}>
      {/* Hero Header */}
      <div className="text-center mb-10">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 mb-4 border border-blue-100 dark:border-blue-900/30 shadow-xs">
          <Shield className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">سياسة الخصوصية</h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
          نحن نقدر خصوصيتك ونهتم بحماية بياناتك الشخصية. هذه الصفحة توضح بالتفصيل كيف نجمع ونستخدم ونحمي معلوماتك وفقاً لمعايير Google AdSense الدولية.
        </p>
      </div>

      {/* Main Content */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base transition-colors">
        
        {/* Section 1 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <Eye className="w-5.5 h-5.5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold">1. جمع المعلومات واستخدامها</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-justify">
            نحن لا نطلب منك أي معلومات شخصية لزيارة موقعنا وتصفح مراجعات التطبيقات. جميع الخدمات والمراجعات متاحة للجميع مجاناً دون الحاجة للتسجيل أو الإفصاح عن هويتك. وفي حال تواصلت معنا عبر البريد الإلكتروني، فلن يتم استخدام عنوان بريدك إلا للرد على استفسارك فقط ولن يتم بيعه أو مشاركته مع أي طرف ثالث تحت أي ظرف.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <Lock className="w-5.5 h-5.5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold">2. ملفات تعريف الارتباط (Cookies) وبيانات التصفح</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-justify">
            يستخدم موقعنا ملفات تعريف الارتباط (Cookies) لتحسين تجربة تصفحك وتحليل حركة المرور على الموقع. ملفات تعريف الارتباط هي ملفات نصية صغيرة يتم تخزينها على جهازك وتساعدنا في معرفة الصفحات الأكثر زيارة والخدمات الأكثر طلباً، مما يمكننا من تحسين جودة المحتوى باستمرار. يمكنك دائماً تعطيل الكوكيز من إعدادات متصفحك الخاص إن أردت ذلك.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <FileText className="w-5.5 h-5.5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold">3. إعلانات Google AdSense وملف تعريف الارتباط DART</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-justify">
            تستخدم شركة Google (بصفتها طرفاً ثالثاً) ملفات تعريف الارتباط لخدمة الإعلانات على موقعنا. وبفضل ملف تعريف الارتباط DART، تتمكن Google من عرض إعلانات مخصصة للمستخدمين بناءً على زياراتهم لموقعنا ومواقع أخرى على الإنترنت.
          </p>
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 mt-3 space-y-2">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">تنبيهات هامة مطابقة لشروط قبول Google AdSense:</p>
            <ul className="list-disc pr-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <li>يستخدم موردو الطرف الثالث، بما فيهم Google، ملفات تعريف ارتباط لتوليد وعرض الإعلانات بناءً على زيارات المستخدم السابقة لموقعنا.</li>
              <li>باستخدام ملف تعريف الارتباط DART، تتمكن Google وشركاؤها من عرض الإعلانات للمستخدمين بناءً على زيارتهم لموقعنا و/أو مواقع أخرى عبر الإنترنت.</li>
              <li>يمكن للمستخدمين إلغاء استخدام ملف تعريف الارتباط DART من خلال زيارة <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 underline">سياسة الخصوصية الخاصة بإعلانات Google وشبكة المحتوى</a>.</li>
            </ul>
          </div>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <CheckCircle className="w-5.5 h-5.5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold">4. روابط الجهات الخارجية والشركاء</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-justify">
            يحتوي موقعنا على روابط خارجية توجهك إلى متاجر التطبيقات الرسمية (مثل Google Play Store و Apple App Store). يرجى العلم بأننا لا نملك أي سلطة أو سيطرة على سياسات الخصوصية الخاصة بهذه المواقع الخارجية أو المتاجر الرسمية، وننصحك دائماً بقراءة سياسة الخصوصية الخاصة بكل موقع تزوره بمجرد مغادرتك لمدونتنا.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
            <Shield className="w-5.5 h-5.5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold">5. حقوق المستخدم والموافقة</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-justify">
            باستخدامك لموقعنا وتصفحك للمراجعات، فإنك تبدي موافقتك الصريحة على بنود سياسة الخصوصية الموضحة في هذه الصفحة. نحن نحتفظ بالحق في تحديث هذه السياسة في أي وقت، وسيتم إدراج أي تغييرات فوراً هنا.
          </p>
        </section>

        {/* Footer Contact */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 text-center text-xs sm:text-sm text-slate-400 dark:text-slate-500 font-medium">
          تم تحديث سياسة الخصوصية هذه آخر مرة بتاريخ: 6 يوليو 2026.
          <br />
          إذا كان لديك أي سؤال أو استفسار، يسعدنا تواصلك معنا عبر البريد المعتمد: <span className="text-blue-600 dark:text-blue-400 font-semibold underline select-all">rooh1dodo@gmail.com</span>
        </div>

      </div>
    </div>
  );
};
