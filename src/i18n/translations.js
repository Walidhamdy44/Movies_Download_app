/**
 * Translations for English and Arabic
 */

export const translations = {
  en: {
    // Common
    appName: "AnyMovie",
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    search: "Search",
    close: "Close",
    back: "Back",
    yes: "Yes",
    no: "No",

    // Navigation
    nav: {
      home: "Home",
      dashboard: "Dashboard",
      admin: "Admin",
      login: "Login",
      logout: "Logout",
      register: "Register",
      skipToContent: "Skip to main content",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
    },

    // Home page
    home: {
      welcome: "Stream & Download",
      subtitle:
        "Unlimited movies at your fingertips. Watch online or download for free.",
      searchPlaceholder: "Search movies...",
      allMovies: "All Movies",
      searchResults: "Search Results",
      noResults: "No movies match your search.",
      clearSearch: "Clear search",
      movie: "movie",
      movies: "movies",
    },

    // Pagination
    pagination: {
      previous: "Previous",
      next: "Next",
      page: "Page",
      of: "of",
      ariaLabel: "Pagination",
    },

    // Movie
    movie: {
      watchNow: "Watch Now",
      download: "Download",
      directDownload: "Direct Download",
      downloadLinks: "Download Links",
      noDownloadLinks: "No download links available yet.",
      extractLinks: "Extract Download Links",
      extracting: "Extracting links...",
      refreshLink: "Refresh Link",
      refreshing: "Refreshing...",
      copiedLink: "Link copied to clipboard",
      downloadAvailable: "Download available",
      playTrailer: "Play Trailer / Stream",
      sourceUrl: "Original Website",
      overview: "Overview",
      quality: "Quality",
      year: "Year",
      rating: "Rating",
      duration: "Duration",
      genres: "Genres",
      views: "Views",
      addedOn: "Added",
      source: "Source",
      notFound: "Movie Not Found",
      notFoundDesc: "The movie you're looking for doesn't exist.",
      backToHome: "Back to Home",
      cannotEmbed:
        "This video cannot be embedded. Click the button below to watch it on the original website.",
      videoBlocked: "Video blocked by CDN",
      useDirectLink: "Use the direct download link below",
    },

    // Auth
    auth: {
      loginTitle: "Welcome Back",
      loginSubtitle: "Sign in to access your dashboard",
      registerTitle: "Create Account",
      registerSubtitle: "Join AnyMovie today",
      email: "Email",
      password: "Password",
      username: "Username",
      signIn: "Sign In",
      signUp: "Sign Up",
      signingIn: "Signing in...",
      signingUp: "Signing up...",
      noAccount: "Don't have an account?",
      hasAccount: "Already have an account?",
      invalidCredentials: "Invalid email or password",
      emailExists: "Email already registered",
    },

    // Dashboard
    dashboard: {
      title: "Dashboard",
      subtitle: "Manage your movie collection",
      addMovie: "Add Movie",
      allMovies: "All Movies",
      totalMovies: "Total Movies",
      thisMonth: "This Month",
      status: "Status",
      role: "Role",
      active: "Active",
      admin: "Admin",
      noMovies: "No movies yet",
      addFirstMovie: "Add your first movie",
      movieAdded: "Movie added successfully!",
      movieUpdated: "Movie updated successfully!",
      movieDeleted: "Movie deleted successfully!",
      linksExtracted: "Download links extracted!",
      deleteConfirm: "Delete Movie?",
      deleteMessage:
        'Are you sure you want to delete "{name}"? This action cannot be undone.',
    },

    // Movie form
    form: {
      addTitle: "Add New Movie",
      editTitle: "Edit Movie",
      name: "Movie Name (English)",
      nameAr: "Movie Name (Arabic)",
      posterUrl: "Poster URL",
      movieUrl: "Movie/Stream URL",
      year: "Year",
      quality: "Quality",
      rating: "Rating",
      duration: "Duration",
      genres: "Genres (comma separated)",
      description: "Description (English)",
      descriptionAr: "Description (Arabic)",
      required: "Required",
    },

    // Download
    download: {
      direct: "Direct Link",
      notDirect: "Page Link",
      copyLink: "Copy Link",
      copied: "Copied!",
      openInNewTab: "Open in New Tab",
    },

    // Errors
    error: {
      generic: "Something went wrong",
      network: "Network error. Please check your connection.",
      notFound: "Not found",
      unauthorized: "Please login to continue",
      forbidden: "Access denied",
    },

    // System States
    offline: {
      title: "You're Offline",
      desc: "It looks like you've lost your internet connection. Some content may not be available until you reconnect.",
      tryAgain: "Try Again",
      goHome: "Go to Home",
    },
    notFound: {
      title: "Page Not Found",
      desc: "The page you're looking for doesn't exist, has been removed, or is temporarily unavailable.",
      backHome: "Back to Home",
    },

    // Language
    language: {
      en: "English",
      ar: "العربية",
      switchTo: "Switch to",
      switchToAr: "Switch language to Arabic",
      switchToEn: "Switch language to English",
    },

    // PWA
    pwa: {
      title: "Install AnyMovie",
      desc: "Install the app for faster access and offline playback support.",
      install: "Install App",
      dismiss: "Dismiss",
      iosTitle: "Install AnyMovie on iOS",
      iosStep1: "Tap the Share button at the bottom of the screen.",
      iosStep2: "Scroll down and select 'Add to Home Screen'.",
      iosStep3: "Tap 'Add' in the top-right corner to confirm.",
      iosGotIt: "Got it",
    },

    // Footer
    footer: {
      rights: "All rights reserved",
      disclaimer: "For educational purposes only",
    },
  },

  ar: {
    // Common
    appName: "أني موفي",
    loading: "جاري التحميل...",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    add: "إضافة",
    search: "بحث",
    close: "إغلاق",
    back: "رجوع",
    yes: "نعم",
    no: "لا",

    // Navigation
    nav: {
      home: "الرئيسية",
      dashboard: "لوحة التحكم",
      admin: "المدير",
      login: "تسجيل الدخول",
      logout: "تسجيل الخروج",
      register: "إنشاء حساب",
      skipToContent: "الانتقال إلى المحتوى الرئيسي",
      openMenu: "فتح قائمة التنقل",
      closeMenu: "إغلاق قائمة التنقل",
    },

    // Home page
    home: {
      welcome: "شاهد وحمّل",
      subtitle: "أفلام بلا حدود في متناول يدك. شاهد أونلاين أو حمّل مجاناً.",
      searchPlaceholder: "ابحث عن فيلم...",
      allMovies: "جميع الأفلام",
      searchResults: "نتائج البحث",
      noResults: "لا توجد أفلام تطابق بحثك.",
      clearSearch: "مسح البحث",
      movie: "فيلم",
      movies: "أفلام",
    },

    // Pagination
    pagination: {
      previous: "السابق",
      next: "التالي",
      page: "صفحة",
      of: "من",
      ariaLabel: "التنقل بين الصفحات",
    },

    // Movie
    movie: {
      watchNow: "شاهد الآن",
      download: "تحميل",
      directDownload: "تحميل مباشر",
      downloadLinks: "روابط التحميل",
      noDownloadLinks: "لا توجد روابط تحميل متاحة حتى الآن.",
      extractLinks: "استخراج روابط التحميل",
      extracting: "جاري الاستخراج...",
      refreshLink: "تحديث الرابط",
      refreshing: "جاري التحديث...",
      copiedLink: "تم نسخ الرابط إلى الحافظة",
      downloadAvailable: "التحميل متاح",
      playTrailer: "مشاهدة العرض / البث",
      sourceUrl: "الموقع الأصلي",
      overview: "نبذة عن الفيلم",
      quality: "الجودة",
      year: "السنة",
      rating: "التقييم",
      duration: "المدة",
      genres: "التصنيفات",
      views: "المشاهدات",
      addedOn: "تاريخ الإضافة",
      source: "المصدر",
      notFound: "الفيلم غير موجود",
      notFoundDesc: "الفيلم الذي تبحث عنه غير موجود.",
      backToHome: "العودة للرئيسية",
      cannotEmbed:
        "لا يمكن تضمين هذا الفيديو. اضغط على الزر أدناه لمشاهدته في الموقع الأصلي.",
      videoBlocked: "الفيديو محجوب من السيرفر",
      useDirectLink: "استخدم رابط التحميل المباشر أدناه",
    },

    // Auth
    auth: {
      loginTitle: "مرحباً بعودتك",
      loginSubtitle: "سجل دخولك للوصول إلى لوحة التحكم",
      registerTitle: "إنشاء حساب",
      registerSubtitle: "انضم إلى أني موفي اليوم",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      username: "اسم المستخدم",
      signIn: "تسجيل الدخول",
      signUp: "إنشاء حساب",
      signingIn: "جاري تسجيل الدخول...",
      signingUp: "جاري إنشاء الحساب...",
      noAccount: "ليس لديك حساب؟",
      hasAccount: "لديك حساب بالفعل؟",
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      emailExists: "البريد الإلكتروني مسجل مسبقاً",
    },

    // Dashboard
    dashboard: {
      title: "لوحة التحكم",
      subtitle: "إدارة مجموعة الأفلام",
      addMovie: "إضافة فيلم",
      allMovies: "جميع الأفلام",
      totalMovies: "إجمالي الأفلام",
      thisMonth: "هذا الشهر",
      status: "الحالة",
      role: "الدور",
      active: "نشط",
      admin: "مدير",
      noMovies: "لا توجد أفلام",
      addFirstMovie: "أضف أول فيلم",
      movieAdded: "تمت إضافة الفيلم بنجاح!",
      movieUpdated: "تم تحديث الفيلم بنجاح!",
      movieDeleted: "تم حذف الفيلم بنجاح!",
      linksExtracted: "تم استخراج روابط التحميل!",
      deleteConfirm: "حذف الفيلم؟",
      deleteMessage:
        'هل أنت متأكد من حذف "{name}"؟ لا يمكن التراجع عن هذا الإجراء.',
    },

    // Movie form
    form: {
      addTitle: "إضافة فيلم جديد",
      editTitle: "تعديل الفيلم",
      name: "اسم الفيلم (بالإنجليزية)",
      nameAr: "اسم الفيلم (بالعربية)",
      posterUrl: "رابط الصورة",
      movieUrl: "رابط الفيلم/البث",
      year: "السنة",
      quality: "الجودة",
      rating: "التقييم",
      duration: "المدة",
      genres: "التصنيفات (مفصولة بفاصلة)",
      description: "الوصف (بالإنجليزية)",
      descriptionAr: "الوصف (بالعربية)",
      required: "مطلوب",
    },

    // Download
    download: {
      direct: "رابط مباشر",
      notDirect: "رابط الصفحة",
      copyLink: "نسخ الرابط",
      copied: "تم النسخ!",
      openInNewTab: "فتح في صفحة جديدة",
    },

    // Errors
    error: {
      generic: "حدث خطأ ما",
      network: "خطأ في الاتصال. يرجى التحقق من اتصالك.",
      notFound: "غير موجود",
      unauthorized: "يرجى تسجيل الدخول للمتابعة",
      forbidden: "الوصول مرفوض",
    },

    // System States
    offline: {
      title: "أنت غير متصل بالإنترنت",
      desc: "يبدو أنك فقدت الاتصال بالإنترنت. قد لا يتوفر بعض المحتوى حتى تستعيد الاتصال.",
      tryAgain: "إعادة المحاولة",
      goHome: "العودة للرئيسية",
    },
    notFound: {
      title: "الصفحة غير موجودة",
      desc: "الصفحة التي تبحث عنها غير موجودة، تم حذفها، أو غير متاحة حالياً.",
      backHome: "العودة إلى الرئيسية",
    },

    // Language
    language: {
      en: "English",
      ar: "العربية",
      switchTo: "تبديل إلى",
      switchToAr: "تبديل اللغة إلى العربية",
      switchToEn: "تبديل اللغة إلى الإنجليزية",
    },

    // PWA
    pwa: {
      title: "تثبيت AnyMovie",
      desc: "ثبّت التطبيق لتشغيل أسرع ودعم المشاهدة بدون إنترنت.",
      install: "تثبيت التطبيق",
      dismiss: "تجاهل",
      iosTitle: "تثبيت AnyMovie على iOS",
      iosStep1: "اضغط على زر المشاركة في أسفل الشاشة.",
      iosStep2: "مرر للأسفل واختر 'إضافة إلى الشاشة الرئيسية'.",
      iosStep3: "اضغط 'إضافة' في الزاوية العلوية للتأكيد.",
      iosGotIt: "فهمت",
    },

    // Footer
    footer: {
      rights: "جميع الحقوق محفوظة",
      disclaimer: "للأغراض التعليمية فقط",
    },
  },
};

export default translations;
