/* :::::::::::::::::::::::::: I18N CORE :::::::::::::::::::::::::: */

const SUPPORTED_LANGS = ["fa", "en", "ar", "tr", "de", "it"];
const DEFAULT_LANG = "fa";
const LANG_FOLDERS = ["/en/", "/ar/", "/tr/", "/de/", "/it/"];


/* :::::::::::::::::::::::::: LANGUAGE DETECTION :::::::::::::::::::::::::: */

function detectLang() {
    let path = window.location.pathname;

    const localRepoName = "/arminsilatani.github.io";

    if (path.startsWith(localRepoName)) {
        path = path.slice(localRepoName.length);
    }

    for (const folder of LANG_FOLDERS) {
        if (path.startsWith(folder)) {
            return folder.replace(/\//g, "");
        }
    }

    return DEFAULT_LANG;
}


function getPagePath() {
    let path = window.location.pathname;

    const localRepoName = "/arminsilatani.github.io";

    if (path.startsWith(localRepoName)) {
        path = path.slice(localRepoName.length);
    }

    for (const folder of LANG_FOLDERS) {
        if (path.startsWith(folder)) {
            path = path.slice(folder.length - 1);
            break;
        }
    }

    if (path.startsWith("/")) {
        path = path.slice(1);
    }

    return path;
}


function getLangUrl(langCode) {
    if (!SUPPORTED_LANGS.includes(langCode)) {
        langCode = DEFAULT_LANG;
    }

    if (langCode === DEFAULT_LANG) return "/";

    return "/" + langCode + "/";
}


/* :::::::::::::::::::::::::: TRANSLATIONS :::::::::::::::::::::::::: */

const TRANSLATIONS = {

    /* ------------------------------ FA ------------------------------ */

    fa: {
        code: "fa",
        dir: "rtl",
        name: "فارسی",
        langDisplay: "| فارسی",

        categories: {
            seo: "سئو",
            "web-design": "طراحی سایت",
            ecommerce: "فروشگاه اینترنتی",
            "google-ads": "گوگل ادز",
            graphic: "گرافیک",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "صفحه اصلی",
            services: "خدمات",
            about: "درباره من",
            contact: "تماس با من",
            tariff: "تعرفه‌ها",
            portfolio: "نمونه کارها",
        },

        footer: {
            currencyTitle: "انتخاب ارز",
            usefulLinks: "لینک‌های مفید",
            links: {
                login: "ورود",
                blog: "وبلاگ",
                tools: "ابزارها",
                sitemap: "نقشه سایت",
                downloadCV: "دانلود رزومه",
            },
            contactTitle: "ارتباط با من",
            copyright: "© تمام حقوق محفوظ است.. ولی حال پیگیری ندارم، لطفاً خودتون رعایت کنید.",
            backToTop: "بازگشت به بالا",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSlogan.webp",
            centerImgAlt: "نوشته گرافیکی «آن‌ها که انتخابم کردند» با طراحی دست‌نویس",
        },

        blog: {
            popularHeading: "پربازدیدترین مطالب {category}",
            latestHeading: "آخرین مطالب منتشر شده — {category}",
            comingSoon: "این مطلب در حال آماده‌سازی است",
            comingSoonExcerpt: "محتوای این مقاله در حال نگارش است.",
            comingSoonLabel: "در حال آماده‌سازی",
            prevPage: "صفحه قبل",
            nextPage: "صفحه بعد",
            pagesLabel: "صفحه‌های اسلایدر",
            views: "بازدید",
            readMore: "مطالعه مطلب",
            loading: "در حال بارگذاری...",
            retry: "تلاش دوباره",
            loadMore: "بیشتر",
            emptyLanguage: "هنوز مقاله‌ای در این زبان منتشر نشده.",
            noCategory: "بدون دسته",
            noPublishedPosts: "هنوز مطلبی منتشر نشده",
            sliderPage: "صفحه {page}",

            related: {
                incomplete: "اطلاعات مقاله ناقص است.",
                empty: "هنوز مطلب مرتبطی منتشر نشده است.",
                emptyLanguage: "هنوز مقاله مرتبطی در این زبان منتشر نشده.",
                error: "بارگذاری مقالات مرتبط با خطا مواجه شد.",
                label: "مرتبط",
            },
        },

        comments: {
            eyebrow: "نظرات شما، بخشی از این مطلب است",
            heading: "کامنت‌ها",
            nameLabel: "نام و نام خانوادگی :",
            loginQuestion: "اکانت دارید؟",
            login: "وارد شوید",
            commentLabel: "اینجا بنویسید :",
            submit: "ارسال",
            reply: "پاسخ",
            cancelReply: "لغو پاسخ",
            cancel: "لغو",
            author: "نویسنده",
            count: "{count} نظر",
            emptyCount: "نظرات شما، بخشی از این مطلب است",
            submitError: "خطا در ارسال. لطفاً دوباره تلاش کنید.",
        },

        auth: {
            close: "بستن",
            subtitle: "ورود به حساب کاربری",
            email: "ایمیل",
            password: "رمز عبور",
            continue: "ادامه",
            loginWith: "ورود با",
            registerWith: "ثبت‌نام با",
            firstName: "نام",
            lastName: "نام خانوادگی",
            confirmPassword: "تأیید رمز",
            back: "بازگشت",
            login: "ورود",
            register: "ثبت‌نام",
            forgotPassword: "رمز را فراموش کرده‌اید؟",
            forgotTitle: "بازیابی رمز عبور",
            forgotDescription: "ایمیل خود را وارد کنید تا لینک بازیابی ارسال شود.",
            sendLink: "ارسال لینک",
            resetTitle: "تعیین رمز جدید",
            resetDescription: "رمز عبور جدید خود را وارد کنید.",
            newPassword: "رمز جدید",
            confirmNewPassword: "تأیید رمز جدید",
            updatePassword: "به‌روزرسانی رمز",
            loading: "لطفاً صبر کنید...",
            enterEmail: "ایمیل را وارد کنید.",
            invalidEmail: "فرمت ایمیل صحیح نیست.",
            enterPassword: "رمز عبور را وارد کنید.",
            invalidCredentials: "ایمیل یا رمز عبور اشتباه است.",
            enterFirstName: "نام را وارد کنید.",
            enterLastName: "نام خانوادگی را وارد کنید.",
            shortPassword: "رمز عبور باید حداقل ۶ کاراکتر باشد.",
            passwordMismatch: "رمزها یکسان نیستند.",
            registerError: "خطا در ثبت‌نام: {error}",
            registerSuccess: "ثبت‌نام موفق. لطفاً ایمیل خود را تأیید کنید.",
            resetSent: "لینک بازیابی ارسال شد. ایمیل خود را بررسی کنید.",
            resetError: "خطا: {error}",
            updateError: "خطا: {error}",
            passwordUpdated: "رمز عبور با موفقیت به‌روزرسانی شد.",
        },

        meta: {
            author: "نویسنده",
            published: "تاریخ انتشار",
            updated: "آخرین به‌روزرسانی",
            readingTime: "زمان مطالعه",
            category: "دسته‌بندی",
            authorName: "آرمین سیلاطانی",
            minutes: "دقیقه",
        },

equivalents: {
    youtubeAd_one: "معادل یک تبلیغ یوتیوب",
    youtubeAd: "معادل {x} تا تبلیغ یوتیوب",
    kettle_one: "معادل جوش آمدن یک کتری آب",
    kettle: "معادل جوش آمدن {x} کتری آب",
    redLight_one: "معادل یک چراغ قرمز",
    redLight: "معادل {x} تا چراغ قرمز",
    pageLoad_one: "معادل لود شدن یک صفحه وب",
    pageLoad: "معادل لود شدن {x} صفحه وب",
    story_one: "معادل دیدن یک استوری اینستاگرام",
    story: "معادل دیدن {x} استوری اینستاگرام",
    reels_one: "معادل دیدن یک ریلز اینستاگرام",
    reels: "معادل دیدن {x} ریلز اینستاگرام",
    captcha_one: "معادل حل کردن یک کپچای گوگل",
    captcha: "معادل حل کردن {x} کپچای گوگل",
    phoneRestart_one: "معادل یک ری‌استارت گوشی",
    phoneRestart: "معادل {x} تا ری‌استارت گوشی",
    earphoneKnot_one: "معادل باز کردن یک گره هندزفری",
    earphoneKnot: "معادل باز کردن {x} تا گره هندزفری",
    microwave_one: "معادل گرم کردن یک بشقاب تو ماکروویو",
    microwave: "معادل گرم کردن {x} بشقاب تو ماکروویو",
    appUpdate_one: "معادل آپدیت یک اپ گوشی",
    appUpdate: "معادل آپدیت {x} اپ گوشی",
    spotifyAd_one: "معادل یک تبلیغ اسپاتیفای",
    spotifyAd: "معادل {x} تبلیغ اسپاتیفای",
    potatoPeel_one: "معادل پوست کندن یک دونه سیب‌زمینی",
    potatoPeel: "معادل پوست کندن {x} دونه سیب‌زمینی",
    glueCap_one: "معادل یک بار پیدا کردن سر چسب",
    glueCap: "معادل {x} بار پیدا کردن سر چسب",
    elevator_one: "معادل یک بار انتظار آسانسور",
    elevator: "معادل {x} بار انتظار آسانسور",
    shoelace_one: "معادل بستن یک جفت بند کفش",
    shoelace: "معادل بستن {x} جفت بند کفش",
    sockPair_one: "معادل مرتب کردن یک لنگه جوراب",
    sockPair: "معادل مرتب کردن {x} لنگه جوراب",
    teaGlass_one: "معادل شستن یک استکان",
    teaGlass: "معادل شستن {x} تا استکان",
    pomegranate_one: "معادل پوست کندن یک دونه انار",
    pomegranate: "معادل پوست کندن {x} دونه انار",
    sunflowerSeed_one: "معادل شکستن یک دونه تخمه",
    sunflowerSeed: "معادل شکستن {x} دونه تخمه",
    bedsheet_one: "معادل یک بار تا کردن ملافه",
    bedsheet: "معادل {x} بار تا کردن ملافه",
    parallelPark_one: "معادل یک بار پارک دوبل",
    parallelPark: "معادل {x} بار پارک دوبل",
    spamEmail_one: "معادل پاک کردن یک ایمیل اسپم",
    spamEmail: "معادل پاک کردن {x} تا ایمیل اسپم",
    phoneCharge_one: "معادل یک درصد شارژ شدن گوشی",
    phoneCharge: "معادل {x} درصد شارژ شدن گوشی",
},
    },


    /* ------------------------------ EN ------------------------------ */

    en: {
        code: "en",
        dir: "ltr",
        name: "English",
        langDisplay: "| English",

        categories: {
            seo: "SEO",
            "web-design": "Web Design",
            ecommerce: "E-commerce",
            "google-ads": "Google Ads",
            graphic: "Graphic Design",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "Home",
            services: "Services",
            about: "About Me",
            contact: "Contact Me",
            tariff: "Pricing",
            portfolio: "Portfolio",
        },

        footer: {
            currencyTitle: "Select Currency",
            usefulLinks: "Useful Links",
            links: {
                login: "Login",
                blog: "Blog",
                tools: "Tools",
                sitemap: "Sitemap",
                downloadCV: "Download CV",
            },
            contactTitle: "Contact Me",
            copyright: "© All rights reserved... though honestly, I won't chase you. Kindly respect it.",
            backToTop: "Back to top",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSloganEN.webp",
            centerImgAlt: "Those who chose me",
        },

        blog: {
            popularHeading: "Most viewed {category} articles",
            latestHeading: "Latest published articles — {category}",
            comingSoon: "This article is being prepared",
            comingSoonExcerpt: "Content for this article is being written.",
            comingSoonLabel: "Coming soon",
            prevPage: "Previous page",
            nextPage: "Next page",
            pagesLabel: "Slider pages",
            views: "views",
            readMore: "Read article",
            loading: "Loading...",
            retry: "Try again",
            loadMore: "Load more",
            emptyLanguage: "No articles have been published in this language yet.",
            noCategory: "Uncategorized",
            noPublishedPosts: "No posts have been published yet",
            sliderPage: "Page {page}",

            related: {
                incomplete: "Article information is incomplete.",
                empty: "No related posts have been published yet.",
                emptyLanguage: "No related articles have been published in this language yet.",
                error: "An error occurred while loading related articles.",
                label: "Related",
            },
        },

        comments: {
            eyebrow: "Your thoughts are part of this conversation",
            heading: "Comments",
            nameLabel: "Full name:",
            loginQuestion: "Already have an account?",
            login: "Log in",
            commentLabel: "Write your comment:",
            submit: "Submit",
            reply: "Reply",
            cancelReply: "Cancel reply",
            cancel: "Cancel",
            author: "Author",
            count: "{count} comments",
            emptyCount: "Be the first to share your thoughts",
            submitError: "Failed to submit your comment. Please try again.",
        },

        auth: {
            close: "Close",
            subtitle: "Sign in to your account",
            email: "Email",
            password: "Password",
            continue: "Continue",
            loginWith: "Sign in with",
            registerWith: "Sign up with",
            firstName: "First name",
            lastName: "Last name",
            confirmPassword: "Confirm password",
            back: "Back",
            login: "Sign in",
            register: "Sign up",
            forgotPassword: "Forgot your password?",
            forgotTitle: "Reset Password",
            forgotDescription: "Enter your email address to receive a password reset link.",
            sendLink: "Send link",
            resetTitle: "Set a New Password",
            resetDescription: "Enter your new password.",
            newPassword: "New password",
            confirmNewPassword: "Confirm new password",
            updatePassword: "Update password",
            loading: "Please wait...",
            enterEmail: "Please enter your email address.",
            invalidEmail: "Please enter a valid email address.",
            enterPassword: "Please enter your password.",
            invalidCredentials: "Incorrect email or password.",
            enterFirstName: "Please enter your first name.",
            enterLastName: "Please enter your last name.",
            shortPassword: "Password must be at least 6 characters long.",
            passwordMismatch: "Passwords do not match.",
            registerError: "Sign-up failed: {error}",
            registerSuccess: "Registration successful. Please verify your email address.",
            resetSent: "Password reset link sent. Please check your email.",
            resetError: "Error: {error}",
            updateError: "Error: {error}",
            passwordUpdated: "Your password has been updated successfully.",
        },

        meta: {
            author: "Author",
            published: "Published",
            updated: "Last updated",
            readingTime: "Reading time",
            category: "Category",
            authorName: "Armin Silatani",
            minutes: "min",
        },

equivalents: {
    youtubeAd_one: "equivalent to 1 YouTube ad",
    youtubeAd: "equivalent to {x} YouTube ads",
    kettle_one: "equivalent to boiling 1 kettle of water",
    kettle: "equivalent to boiling {x} kettles of water",
    redLight_one: "equivalent to 1 red light",
    redLight: "equivalent to {x} red lights",
    pageLoad_one: "equivalent to loading 1 web page",
    pageLoad: "equivalent to loading {x} web pages",
    story_one: "equivalent to watching 1 Instagram story",
    story: "equivalent to watching {x} Instagram stories",
    reels_one: "equivalent to watching 1 Instagram reel",
    reels: "equivalent to watching {x} Instagram reels",
    captcha_one: "equivalent to solving 1 Google captcha",
    captcha: "equivalent to solving {x} Google captchas",
    phoneRestart_one: "equivalent to 1 phone restart",
    phoneRestart: "equivalent to {x} phone restarts",
    earphoneKnot_one: "equivalent to untangling 1 earphone knot",
    earphoneKnot: "equivalent to untangling {x} earphone knots",
    microwave_one: "equivalent to heating 1 plate in the microwave",
    microwave: "equivalent to heating {x} plates in the microwave",
    appUpdate_one: "equivalent to updating 1 phone app",
    appUpdate: "equivalent to updating {x} phone apps",
    spotifyAd_one: "equivalent to 1 Spotify ad",
    spotifyAd: "equivalent to {x} Spotify ads",
    potatoPeel_one: "equivalent to peeling 1 potato",
    potatoPeel: "equivalent to peeling {x} potatoes",
    glueCap_one: "equivalent to finding the glue cap once",
    glueCap: "equivalent to finding {x} glue caps",
    elevator_one: "equivalent to waiting for the elevator once",
    elevator: "equivalent to waiting for the elevator {x} times",
    shoelace_one: "equivalent to tying 1 pair of shoelaces",
    shoelace: "equivalent to tying {x} pairs of shoelaces",
    sockPair_one: "equivalent to pairing 1 sock",
    sockPair: "equivalent to pairing {x} socks",
    teaGlass_one: "equivalent to washing 1 tea glass",
    teaGlass: "equivalent to washing {x} tea glasses",
    pomegranate_one: "equivalent to peeling 1 pomegranate",
    pomegranate: "equivalent to peeling {x} pomegranates",
    sunflowerSeed_one: "equivalent to cracking 1 sunflower seed",
    sunflowerSeed: "equivalent to cracking {x} sunflower seeds",
    bedsheet_one: "equivalent to folding 1 bedsheet",
    bedsheet: "equivalent to folding {x} bedsheets",
    parallelPark_one: "equivalent to parallel parking once",
    parallelPark: "equivalent to parallel parking {x} times",
    spamEmail_one: "equivalent to deleting 1 spam email",
    spamEmail: "equivalent to deleting {x} spam emails",
    phoneCharge_one: "equivalent to charging your phone to 1%",
    phoneCharge: "equivalent to charging your phone to {x}%",
},
    },


    /* ------------------------------ AR ------------------------------ */

    ar: {
        code: "ar",
        dir: "rtl",
        name: "العربية",
        langDisplay: "| العربية",

        categories: {
            seo: "تحسين محركات البحث",
            "web-design": "تصميم المواقع",
            ecommerce: "التجارة الإلكترونية",
            "google-ads": "إعلانات جوجل",
            graphic: "التصميم الجرافيكي",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "الرئيسية",
            services: "الخدمات",
            about: "من أنا",
            contact: "تواصل معي",
            tariff: "الأسعار",
            portfolio: "أعمالي",
        },

        footer: {
            currencyTitle: "اختيار العملة",
            usefulLinks: "روابط مفيدة",
            links: {
                login: "تسجيل الدخول",
                blog: "المدونة",
                tools: "الأدوات",
                sitemap: "خريطة الموقع",
                downloadCV: "تحميل السيرة الذاتية",
            },
            contactTitle: "اتصل بي",
            copyright: "© الحقوق كلها لي... بس أنا كسول وما بطارد، لو سمحتوا خليكم بأخلاقكم.",
            backToTop: "العودة إلى الأعلى",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSloganAR.webp",
            centerImgAlt: "نص جرافيكي عملاء وثقوا بي بتصميم بخط اليد",
        },

        blog: {
            popularHeading: "أكثر مقالات {category} قراءةً",
            latestHeading: "أحدث المقالات المنشورة — {category}",
            comingSoon: "هذا المقال قيد الإعداد",
            comingSoonExcerpt: "محتوى هذا المقال قيد الكتابة.",
            comingSoonLabel: "قيد الإعداد",
            prevPage: "الصفحة السابقة",
            nextPage: "الصفحة التالية",
            pagesLabel: "صفحات العرض",
            views: "مشاهدة",
            readMore: "اقرأ المقال",
            loading: "جارٍ التحميل...",
            retry: "حاول مرة أخرى",
            loadMore: "عرض المزيد",
            emptyLanguage: "لم يتم نشر أي مقالات بهذه اللغة بعد.",
            noCategory: "بدون تصنيف",
            noPublishedPosts: "لم يتم نشر أي مقالات بعد",
            sliderPage: "الصفحة {page}",

            related: {
                incomplete: "معلومات المقال غير مكتملة.",
                empty: "لم يتم نشر أي مقالات ذات صلة بعد.",
                emptyLanguage: "لم يتم نشر مقالات ذات صلة بهذه اللغة بعد.",
                error: "حدث خطأ أثناء تحميل المقالات ذات الصلة.",
                label: "ذو صلة",
            },
        },

        comments: {
            eyebrow: "آراؤكم جزء من هذا المقال",
            heading: "التعليقات",
            nameLabel: "الاسم الكامل:",
            loginQuestion: "لديك حساب؟",
            login: "تسجيل الدخول",
            commentLabel: "اكتب تعليقك:",
            submit: "إرسال",
            reply: "رد",
            cancelReply: "إلغاء الرد",
            cancel: "إلغاء",
            author: "الكاتب",
            count: "{count} تعليق",
            emptyCount: "شاركنا رأيك في هذا المقال",
            submitError: "تعذر إرسال التعليق. يرجى المحاولة مرة أخرى.",
        },

        auth: {
            close: "إغلاق",
            subtitle: "تسجيل الدخول إلى حسابك",
            email: "البريد الإلكتروني",
            password: "كلمة المرور",
            continue: "متابعة",
            loginWith: "تسجيل الدخول باستخدام",
            registerWith: "إنشاء حساب باستخدام",
            firstName: "الاسم",
            lastName: "اسم العائلة",
            confirmPassword: "تأكيد كلمة المرور",
            back: "رجوع",
            login: "تسجيل الدخول",
            register: "إنشاء حساب",
            forgotPassword: "هل نسيت كلمة المرور؟",
            forgotTitle: "استعادة كلمة المرور",
            forgotDescription: "أدخل بريدك الإلكتروني لإرسال رابط استعادة كلمة المرور.",
            sendLink: "إرسال الرابط",
            resetTitle: "تعيين كلمة مرور جديدة",
            resetDescription: "أدخل كلمة المرور الجديدة.",
            newPassword: "كلمة المرور الجديدة",
            confirmNewPassword: "تأكيد كلمة المرور الجديدة",
            updatePassword: "تحديث كلمة المرور",
            loading: "يرجى الانتظار...",
            enterEmail: "يرجى إدخال بريدك الإلكتروني.",
            invalidEmail: "صيغة البريد الإلكتروني غير صحيحة.",
            enterPassword: "يرجى إدخال كلمة المرور.",
            invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            enterFirstName: "يرجى إدخال الاسم.",
            enterLastName: "يرجى إدخال اسم العائلة.",
            shortPassword: "يجب ألا تقل كلمة المرور عن 6 أحرف.",
            passwordMismatch: "كلمتا المرور غير متطابقتين.",
            registerError: "تعذر إنشاء الحساب: {error}",
            registerSuccess: "تم إنشاء الحساب بنجاح. يرجى تأكيد بريدك الإلكتروني.",
            resetSent: "تم إرسال رابط الاستعادة. يرجى التحقق من بريدك الإلكتروني.",
            resetError: "خطأ: {error}",
            updateError: "خطأ: {error}",
            passwordUpdated: "تم تحديث كلمة المرور بنجاح.",
        },

        meta: {
            author: "الكاتب",
            published: "تاريخ النشر",
            updated: "آخر تحديث",
            readingTime: "وقت القراءة",
            category: "التصنيف",
            authorName: "آرمين سيلاطاني",
            minutes: "دقيقة",
        },

equivalents: {
    youtubeAd_one: "ما يعادل إعلان يوتيوب واحد",
    youtubeAd: "ما يعادل {x} إعلان يوتيوب",
    kettle_one: "ما يعادل غليان غلاية ماء واحدة",
    kettle: "ما يعادل غليان {x} غلاية ماء",
    redLight_one: "ما يعادل إشارة مرور حمراء واحدة",
    redLight: "ما يعادل {x} إشارة مرور حمراء",
    pageLoad_one: "ما يعادل تحميل صفحة ويب واحدة",
    pageLoad: "ما يعادل تحميل {x} صفحة ويب",
    story_one: "ما يعادل مشاهدة ستوري إنستغرام واحدة",
    story: "ما يعادل مشاهدة {x} ستوري إنستغرام",
    reels_one: "ما يعادل مشاهدة ريلز إنستغرام واحد",
    reels: "ما يعادل مشاهدة {x} ريلز إنستغرام",
    captcha_one: "ما يعادل حل كابتشا جوجل واحدة",
    captcha: "ما يعادل حل {x} كابتشا جوجل",
    phoneRestart_one: "ما يعادل إعادة تشغيل واحدة للهاتف",
    phoneRestart: "ما يعادل {x} إعادة تشغيل للهاتف",
    earphoneKnot_one: "ما يعادل فك عقدة سماعات واحدة",
    earphoneKnot: "ما يعادل فك {x} عقدة سماعات",
    microwave_one: "ما يعادل تسخين طبق واحد في الميكروويف",
    microwave: "ما يعادل تسخين {x} طبق في الميكروويف",
    appUpdate_one: "ما يعادل تحديث تطبيق واحد على الهاتف",
    appUpdate: "ما يعادل تحديث {x} تطبيق على الهاتف",
    spotifyAd_one: "ما يعادل إعلان سبوتيفاي واحد",
    spotifyAd: "ما يعادل {x} إعلان سبوتيفاي",
    potatoPeel_one: "ما يعادل تقشير حبة بطاطس واحدة",
    potatoPeel: "ما يعادل تقشير {x} حبة بطاطس",
    glueCap_one: "ما يعادل إيجاد غطاء الصمغ مرة واحدة",
    glueCap: "ما يعادل إيجاد غطاء الصمغ {x} مرة",
    elevator_one: "ما يعادل انتظار المصعد مرة واحدة",
    elevator: "ما يعادل انتظار المصعد {x} مرة",
    shoelace_one: "ما يعادل ربط زوج واحد من الأحذية",
    shoelace: "ما يعادل ربط {x} زوج من الأحذية",
    sockPair_one: "ما يعادل ترتيب جورب واحد",
    sockPair: "ما يعادل ترتيب {x} جورب",
    teaGlass_one: "ما يعادل غسل كوب شاي واحد",
    teaGlass: "ما يعادل غسل {x} كوب شاي",
    pomegranate_one: "ما يعادل تقشير رمانة واحدة",
    pomegranate: "ما يعادل تقشير {x} رمانة",
    sunflowerSeed_one: "ما يعادل كسر حبة لب واحدة",
    sunflowerSeed: "ما يعادل كسر {x} حبة لب",
    bedsheet_one: "ما يعادل طي ملاءة سرير واحدة",
    bedsheet: "ما يعادل طي {x} ملاءة سرير",
    parallelPark_one: "ما يعادل ركن السيارة مرة واحدة",
    parallelPark: "ما يعادل ركن السيارة {x} مرة",
    spamEmail_one: "ما يعادل حذف بريد مزعج واحد",
    spamEmail: "ما يعادل حذف {x} بريد مزعج",
    phoneCharge_one: "ما يعادل شحن الهاتف إلى 1%",
    phoneCharge: "ما يعادل شحن الهاتف إلى {x}%",
},
    },


    /* ------------------------------ TR ------------------------------ */

    tr: {
        code: "tr",
        dir: "ltr",
        name: "Türkçe",
        langDisplay: "| Türkçe",

        categories: {
            seo: "SEO",
            "web-design": "Web Tasarımı",
            ecommerce: "E-Ticaret",
            "google-ads": "Google Ads",
            graphic: "Grafik Tasarım",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "Ana Sayfa",
            services: "Hizmetler",
            about: "Hakkımda",
            contact: "İletişim",
            tariff: "Fiyatlar",
            portfolio: "Portfolyo",
        },

        footer: {
            currencyTitle: "Para Birimi Seç",
            usefulLinks: "Faydalı Linkler",
            links: {
                login: "Giriş",
                blog: "Blog",
                tools: "Araçlar",
                sitemap: "Site Haritası",
                downloadCV: "CV İndir",
            },
            contactTitle: "İletişim",
            copyright: "© Tüm hakları saklıdır... peşine düşecek hal bırakmadılar, rica etsem siz riayet edin.",
            backToTop: "Başa dön",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSloganTR.webp",
            centerImgAlt: "El yazısı ile Beni seçenler",
        },

        blog: {
            popularHeading: "En çok okunan {category} yazıları",
            latestHeading: "Son yayınlanan yazılar — {category}",
            comingSoon: "Bu makale hazırlanıyor",
            comingSoonExcerpt: "Bu makalenin içeriği yazılıyor.",
            comingSoonLabel: "Hazırlanıyor",
            prevPage: "Önceki sayfa",
            nextPage: "Sonraki sayfa",
            pagesLabel: "Slayt sayfaları",
            views: "görüntülenme",
            readMore: "Makaleyi oku",
            loading: "Yükleniyor...",
            retry: "Tekrar dene",
            loadMore: "Daha fazla göster",
            emptyLanguage: "Bu dilde henüz makale yayımlanmadı.",
            noCategory: "Kategorisiz",
            noPublishedPosts: "Henüz bir yazı yayımlanmadı",
            sliderPage: "{page}. sayfa",

            related: {
                incomplete: "Makale bilgileri eksik.",
                empty: "Henüz ilgili bir yazı yayımlanmadı.",
                emptyLanguage: "Bu dilde henüz ilgili bir makale yayımlanmadı.",
                error: "İlgili makaleler yüklenirken bir hata oluştu.",
                label: "İlgili",
            },
        },

        comments: {
            eyebrow: "Görüşleriniz bu yazının bir parçası",
            heading: "Yorumlar",
            nameLabel: "Ad Soyad:",
            loginQuestion: "Hesabınız var mı?",
            login: "Giriş yapın",
            commentLabel: "Yorumunuzu yazın:",
            submit: "Gönder",
            reply: "Yanıtla",
            cancelReply: "Yanıtı iptal et",
            cancel: "İptal",
            author: "Yazar",
            count: "{count} yorum",
            emptyCount: "Bu yazı hakkındaki görüşlerinizi paylaşın",
            submitError: "Yorum gönderilemedi. Lütfen tekrar deneyin.",
        },

        auth: {
            close: "Kapat",
            subtitle: "Hesabınıza giriş yapın",
            email: "E-posta",
            password: "Şifre",
            continue: "Devam et",
            loginWith: "Giriş yap",
            registerWith: "Kayıt ol",
            firstName: "Ad",
            lastName: "Soyad",
            confirmPassword: "Şifreyi doğrula",
            back: "Geri",
            login: "Giriş yap",
            register: "Kayıt ol",
            forgotPassword: "Şifrenizi mi unuttunuz?",
            forgotTitle: "Şifre Sıfırlama",
            forgotDescription: "Şifre sıfırlama bağlantısı almak için e-posta adresinizi girin.",
            sendLink: "Bağlantıyı gönder",
            resetTitle: "Yeni Şifre Belirle",
            resetDescription: "Yeni şifrenizi girin.",
            newPassword: "Yeni şifre",
            confirmNewPassword: "Yeni şifreyi doğrula",
            updatePassword: "Şifreyi güncelle",
            loading: "Lütfen bekleyin...",
            enterEmail: "Lütfen e-posta adresinizi girin.",
            invalidEmail: "Geçerli bir e-posta adresi girin.",
            enterPassword: "Lütfen şifrenizi girin.",
            invalidCredentials: "E-posta veya şifre hatalı.",
            enterFirstName: "Lütfen adınızı girin.",
            enterLastName: "Lütfen soyadınızı girin.",
            shortPassword: "Şifre en az 6 karakter olmalıdır.",
            passwordMismatch: "Şifreler eşleşmiyor.",
            registerError: "Kayıt başarısız: {error}",
            registerSuccess: "Kayıt başarılı. Lütfen e-posta adresinizi doğrulayın.",
            resetSent: "Şifre sıfırlama bağlantısı gönderildi. E-postanızı kontrol edin.",
            resetError: "Hata: {error}",
            updateError: "Hata: {error}",
            passwordUpdated: "Şifreniz başarıyla güncellendi.",
        },

        meta: {
            author: "Yazar",
            published: "Yayın tarihi",
            updated: "Son güncelleme",
            readingTime: "Okuma süresi",
            category: "Kategori",
            authorName: "Armin Silatani",
            minutes: "dk",
        },

equivalents: {
    youtubeAd_one: "1 YouTube reklamına eşdeğer",
    youtubeAd: "{x} YouTube reklamına eşdeğer",
    kettle_one: "1 su ısıtıcısının kaynamasına eşdeğer",
    kettle: "{x} su ısıtıcısının kaynamasına eşdeğer",
    redLight_one: "1 kırmızı ışığa eşdeğer",
    redLight: "{x} kırmızı ışığa eşdeğer",
    pageLoad_one: "1 web sayfasının yüklenmesine eşdeğer",
    pageLoad: "{x} web sayfasının yüklenmesine eşdeğer",
    story_one: "1 Instagram hikayesi izlemeye eşdeğer",
    story: "{x} Instagram hikayesi izlemeye eşdeğer",
    reels_one: "1 Instagram reels izlemeye eşdeğer",
    reels: "{x} Instagram reels izlemeye eşdeğer",
    captcha_one: "1 Google captcha çözmeye eşdeğer",
    captcha: "{x} Google captcha çözmeye eşdeğer",
    phoneRestart_one: "1 telefon yeniden başlatmaya eşdeğer",
    phoneRestart: "{x} telefon yeniden başlatmaya eşdeğer",
    earphoneKnot_one: "1 kulaklık düğümü açmaya eşdeğer",
    earphoneKnot: "{x} kulaklık düğümü açmaya eşdeğer",
    microwave_one: "mikrodalgada 1 tabak ısıtmaya eşdeğer",
    microwave: "mikrodalgada {x} tabak ısıtmaya eşdeğer",
    appUpdate_one: "1 telefon uygulaması güncellemeye eşdeğer",
    appUpdate: "{x} telefon uygulaması güncellemeye eşdeğer",
    spotifyAd_one: "1 Spotify reklamına eşdeğer",
    spotifyAd: "{x} Spotify reklamına eşdeğer",
    potatoPeel_one: "1 patates soymaya eşdeğer",
    potatoPeel: "{x} patates soymaya eşdeğer",
    glueCap_one: "1 kez yapıştırıcı kapağı bulmaya eşdeğer",
    glueCap: "{x} kez yapıştırıcı kapağı bulmaya eşdeğer",
    elevator_one: "1 kez asansör beklemeye eşdeğer",
    elevator: "{x} kez asansör beklemeye eşdeğer",
    shoelace_one: "1 çift ayakkabı bağcığı bağlamaya eşdeğer",
    shoelace: "{x} çift ayakkabı bağcığı bağlamaya eşdeğer",
    sockPair_one: "1 çorap eşleştirmeye eşdeğer",
    sockPair: "{x} çorap eşleştirmeye eşdeğer",
    teaGlass_one: "1 çay bardağı yıkamaya eşdeğer",
    teaGlass: "{x} çay bardağı yıkamaya eşdeğer",
    pomegranate_one: "1 nar soymaya eşdeğer",
    pomegranate: "{x} nar soymaya eşdeğer",
    sunflowerSeed_one: "1 ayçekirdeği kırmaya eşdeğer",
    sunflowerSeed: "{x} ayçekirdeği kırmaya eşdeğer",
    bedsheet_one: "1 çarşaf katlamaya eşdeğer",
    bedsheet: "{x} çarşaf katlamaya eşdeğer",
    parallelPark_one: "1 kez paralel park etmeye eşdeğer",
    parallelPark: "{x} kez paralel park etmeye eşdeğer",
    spamEmail_one: "1 spam e-posta silmeye eşdeğer",
    spamEmail: "{x} spam e-posta silmeye eşdeğer",
    phoneCharge_one: "telefonu %1 şarj etmeye eşdeğer",
    phoneCharge: "telefonu %{x} şarj etmeye eşdeğer",
},
    },


    /* ------------------------------ DE ------------------------------ */

    de: {
        code: "de",
        dir: "ltr",
        name: "Deutsch",
        langDisplay: "| Deutsch",

        categories: {
            seo: "SEO",
            "web-design": "Webdesign",
            ecommerce: "E-Commerce",
            "google-ads": "Google Ads",
            graphic: "Grafikdesign",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "Startseite",
            services: "Leistungen",
            about: "Über Mich",
            contact: "Kontakt",
            tariff: "Preise",
            portfolio: "Referenzen",
        },

        footer: {
            currencyTitle: "Währung wählen",
            usefulLinks: "Nützliche Links",
            links: {
                login: "Anmelden",
                blog: "Blog",
                tools: "Tools",
                sitemap: "Sitemap",
                downloadCV: "Lebenslauf herunterladen",
            },
            contactTitle: "Kontakt",
            copyright: "© Alle Rechte vorbehalten … aber ich habe ehrlich gesagt keine Lust, das zu verfolgen. Bitte seid einfach fair.",
            backToTop: "Nach oben",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSloganDE.webp",
            centerImgAlt: "Handgezeichneter Text: Die mich gewählt haben",
        },

        blog: {
            popularHeading: "Meistgelesene {category}-Artikel",
            latestHeading: "Zuletzt veröffentlichte Artikel — {category}",
            comingSoon: "Dieser Artikel wird vorbereitet",
            comingSoonExcerpt: "Der Inhalt dieses Artikels wird gerade geschrieben.",
            comingSoonLabel: "In Vorbereitung",
            prevPage: "Vorherige Seite",
            nextPage: "Nächste Seite",
            pagesLabel: "Slider-Seiten",
            views: "Aufrufe",
            readMore: "Artikel lesen",
            loading: "Wird geladen...",
            retry: "Erneut versuchen",
            loadMore: "Mehr anzeigen",
            emptyLanguage: "In dieser Sprache wurden noch keine Artikel veröffentlicht.",
            noCategory: "Ohne Kategorie",
            noPublishedPosts: "Es wurden noch keine Beiträge veröffentlicht",
            sliderPage: "Seite {page}",

            related: {
                incomplete: "Die Artikelinformationen sind unvollständig.",
                empty: "Es wurden noch keine verwandten Beiträge veröffentlicht.",
                emptyLanguage: "In dieser Sprache wurden noch keine verwandten Artikel veröffentlicht.",
                error: "Beim Laden der verwandten Artikel ist ein Fehler aufgetreten.",
                label: "Verwandt",
            },
        },

        comments: {
            eyebrow: "Ihre Meinung ist Teil dieses Beitrags",
            heading: "Kommentare",
            nameLabel: "Vor- und Nachname:",
            loginQuestion: "Haben Sie bereits ein Konto?",
            login: "Anmelden",
            commentLabel: "Schreiben Sie Ihren Kommentar:",
            submit: "Senden",
            reply: "Antworten",
            cancelReply: "Antwort abbrechen",
            cancel: "Abbrechen",
            author: "Autor",
            count: "{count} Kommentare",
            emptyCount: "Teilen Sie Ihre Meinung zu diesem Beitrag",
            submitError: "Kommentar konnte nicht gesendet werden. Bitte versuchen Sie es erneut.",
        },

        auth: {
            close: "Schließen",
            subtitle: "Bei Ihrem Konto anmelden",
            email: "E-Mail",
            password: "Passwort",
            continue: "Weiter",
            loginWith: "Anmelden mit",
            registerWith: "Registrieren mit",
            firstName: "Vorname",
            lastName: "Nachname",
            confirmPassword: "Passwort bestätigen",
            back: "Zurück",
            login: "Anmelden",
            register: "Registrieren",
            forgotPassword: "Passwort vergessen?",
            forgotTitle: "Passwort zurücksetzen",
            forgotDescription: "Geben Sie Ihre E-Mail-Adresse ein, um einen Link zum Zurücksetzen Ihres Passworts zu erhalten.",
            sendLink: "Link senden",
            resetTitle: "Neues Passwort festlegen",
            resetDescription: "Geben Sie Ihr neues Passwort ein.",
            newPassword: "Neues Passwort",
            confirmNewPassword: "Neues Passwort bestätigen",
            updatePassword: "Passwort aktualisieren",
            loading: "Bitte warten...",
            enterEmail: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
            invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
            enterPassword: "Bitte geben Sie Ihr Passwort ein.",
            invalidCredentials: "E-Mail-Adresse oder Passwort ist falsch.",
            enterFirstName: "Bitte geben Sie Ihren Vornamen ein.",
            enterLastName: "Bitte geben Sie Ihren Nachnamen ein.",
            shortPassword: "Das Passwort muss mindestens 6 Zeichen lang sein.",
            passwordMismatch: "Die Passwörter stimmen nicht überein.",
            registerError: "Registrierung fehlgeschlagen: {error}",
            registerSuccess: "Registrierung erfolgreich. Bitte bestätigen Sie Ihre E-Mail-Adresse.",
            resetSent: "Der Link zum Zurücksetzen wurde gesendet. Bitte überprüfen Sie Ihre E-Mails.",
            resetError: "Fehler: {error}",
            updateError: "Fehler: {error}",
            passwordUpdated: "Ihr Passwort wurde erfolgreich aktualisiert.",
        },

        meta: {
            author: "Autor",
            published: "Veröffentlicht",
            updated: "Zuletzt aktualisiert",
            readingTime: "Lesezeit",
            category: "Kategorie",
            authorName: "Armin Silatani",
            minutes: "Min.",
        },

equivalents: {
    youtubeAd_one: "entspricht 1 YouTube-Werbung",
    youtubeAd: "entspricht {x} YouTube-Werbungen",
    kettle_one: "entspricht 1 Wasserkocher zum Kochen bringen",
    kettle: "entspricht {x} Wasserkocher zum Kochen bringen",
    redLight_one: "entspricht 1 roten Ampel",
    redLight: "entspricht {x} roten Ampeln",
    pageLoad_one: "entspricht 1 Webseite laden",
    pageLoad: "entspricht {x} Webseiten laden",
    story_one: "entspricht 1 Instagram-Story ansehen",
    story: "entspricht {x} Instagram-Storys ansehen",
    reels_one: "entspricht 1 Instagram-Reel ansehen",
    reels: "entspricht {x} Instagram-Reels ansehen",
    captcha_one: "entspricht 1 Google-Captcha lösen",
    captcha: "entspricht {x} Google-Captchas lösen",
    phoneRestart_one: "entspricht 1 Handy-Neustart",
    phoneRestart: "entspricht {x} Handy-Neustarts",
    earphoneKnot_one: "entspricht 1 Kopfhörerknoten entwirren",
    earphoneKnot: "entspricht {x} Kopfhörerknoten entwirren",
    microwave_one: "entspricht 1 Teller in der Mikrowelle erhitzen",
    microwave: "entspricht {x} Teller in der Mikrowelle erhitzen",
    appUpdate_one: "entspricht 1 Handy-App aktualisieren",
    appUpdate: "entspricht {x} Handy-Apps aktualisieren",
    spotifyAd_one: "entspricht 1 Spotify-Werbung",
    spotifyAd: "entspricht {x} Spotify-Werbungen",
    potatoPeel_one: "entspricht 1 Kartoffel schälen",
    potatoPeel: "entspricht {x} Kartoffeln schälen",
    glueCap_one: "entspricht 1 Mal Kleberkappe finden",
    glueCap: "entspricht {x} Mal Kleberkappe finden",
    elevator_one: "entspricht 1 Mal auf den Aufzug warten",
    elevator: "entspricht {x} Mal auf den Aufzug warten",
    shoelace_one: "entspricht 1 Paar Schnürsenkel binden",
    shoelace: "entspricht {x} Paar Schnürsenkel binden",
    sockPair_one: "entspricht 1 Socke paaren",
    sockPair: "entspricht {x} Socken paaren",
    teaGlass_one: "entspricht 1 Teeglas spülen",
    teaGlass: "entspricht {x} Teegläser spülen",
    pomegranate_one: "entspricht 1 Granatapfel schälen",
    pomegranate: "entspricht {x} Granatäpfel schälen",
    sunflowerSeed_one: "entspricht 1 Sonnenblumenkern knacken",
    sunflowerSeed: "entspricht {x} Sonnenblumenkerne knacken",
    bedsheet_one: "entspricht 1 Bettlaken falten",
    bedsheet: "entspricht {x} Bettlaken falten",
    parallelPark_one: "entspricht 1 Mal parallel einparken",
    parallelPark: "entspricht {x} Mal parallel einparken",
    spamEmail_one: "entspricht 1 Spam-E-Mail löschen",
    spamEmail: "entspricht {x} Spam-E-Mails löschen",
    phoneCharge_one: "entspricht Handy auf 1% aufladen",
    phoneCharge: "entspricht Handy auf {x}% aufladen",
},
    },


    /* ------------------------------ IT ------------------------------ */

    it: {
        code: "it",
        dir: "ltr",
        name: "Italiano",
        langDisplay: "| Italiano",

        categories: {
            seo: "SEO",
            "web-design": "Web Design",
            ecommerce: "E-commerce",
            "google-ads": "Google Ads",
            graphic: "Graphic Design",
            "ui-ux": "UI/UX",
        },

        menu: {
            home: "Home",
            services: "Servizi",
            about: "Chi Sono",
            contact: "Contattami",
            tariff: "Prezzi",
            portfolio: "Portfolio",
        },

        footer: {
            currencyTitle: "Scegli Valuta",
            usefulLinks: "Link utili",
            links: {
                login: "Accedi",
                blog: "Blog",
                tools: "Strumenti",
                sitemap: "Mappa del sito",
                downloadCV: "Scarica il CV",
            },
            contactTitle: "Contattami",
            copyright: "© Tutti i diritti riservati... ma non ho sbatta di far causa, quindi fate i bravi.",
            backToTop: "Torna su",
        },

        partners: {
            centerImg: "/assets/images/logo-component/LogoComponentSloganIT.webp",
            centerImgAlt: "Scritta grafica Si sono fidati di me con calligrafia manuale",
        },

        blog: {
            popularHeading: "Articoli {category} più letti",
            latestHeading: "Ultimi articoli pubblicati — {category}",
            comingSoon: "Questo articolo è in preparazione",
            comingSoonExcerpt: "Il contenuto di questo articolo è in fase di scrittura.",
            comingSoonLabel: "In preparazione",
            prevPage: "Pagina precedente",
            nextPage: "Pagina successiva",
            pagesLabel: "Pagine dello slider",
            views: "visualizzazioni",
            readMore: "Leggi l’articolo",
            loading: "Caricamento in corso...",
            retry: "Riprova",
            loadMore: "Mostra altri",
            emptyLanguage: "Non sono ancora stati pubblicati articoli in questa lingua.",
            noCategory: "Senza categoria",
            noPublishedPosts: "Non è ancora stato pubblicato alcun articolo",
            sliderPage: "Pagina {page}",

            related: {
                incomplete: "Le informazioni sull’articolo sono incomplete.",
                empty: "Non sono ancora stati pubblicati articoli correlati.",
                emptyLanguage: "Non sono ancora stati pubblicati articoli correlati in questa lingua.",
                error: "Si è verificato un errore durante il caricamento degli articoli correlati.",
                label: "Correlato",
            },
        },

        comments: {
            eyebrow: "Le vostre opinioni arricchiscono questo articolo",
            heading: "Commenti",
            nameLabel: "Nome e cognome:",
            loginQuestion: "Hai già un account?",
            login: "Accedi",
            commentLabel: "Scrivi il tuo commento:",
            submit: "Invia",
            reply: "Rispondi",
            cancelReply: "Annulla risposta",
            cancel: "Annulla",
            author: "Autore",
            count: "{count} commenti",
            emptyCount: "Condividi la tua opinione su questo articolo",
            submitError: "Impossibile inviare il commento. Riprova.",
        },

        auth: {
            close: "Chiudi",
            subtitle: "Accedi al tuo account",
            email: "Email",
            password: "Password",
            continue: "Continua",
            loginWith: "Accedi con",
            registerWith: "Registrati con",
            firstName: "Nome",
            lastName: "Cognome",
            confirmPassword: "Conferma password",
            back: "Indietro",
            login: "Accedi",
            register: "Registrati",
            forgotPassword: "Hai dimenticato la password?",
            forgotTitle: "Recupero password",
            forgotDescription: "Inserisci il tuo indirizzo email per ricevere il link di recupero.",
            sendLink: "Invia link",
            resetTitle: "Imposta una nuova password",
            resetDescription: "Inserisci la tua nuova password.",
            newPassword: "Nuova password",
            confirmNewPassword: "Conferma nuova password",
            updatePassword: "Aggiorna password",
            loading: "Attendere prego...",
            enterEmail: "Inserisci il tuo indirizzo email.",
            invalidEmail: "Inserisci un indirizzo email valido.",
            enterPassword: "Inserisci la tua password.",
            invalidCredentials: "Email o password non corrette.",
            enterFirstName: "Inserisci il tuo nome.",
            enterLastName: "Inserisci il tuo cognome.",
            shortPassword: "La password deve contenere almeno 6 caratteri.",
            passwordMismatch: "Le password non coincidono.",
            registerError: "Registrazione non riuscita: {error}",
            registerSuccess: "Registrazione completata. Verifica il tuo indirizzo email.",
            resetSent: "Link di recupero inviato. Controlla la tua email.",
            resetError: "Errore: {error}",
            updateError: "Errore: {error}",
            passwordUpdated: "La password è stata aggiornata correttamente.",
        },

        meta: {
            author: "Autore",
            published: "Pubblicato",
            updated: "Ultimo aggiornamento",
            readingTime: "Tempo di lettura",
            category: "Categoria",
            authorName: "Armin Silatani",
            minutes: "min",
        },

equivalents: {
    youtubeAd_one: "equivale a 1 annuncio YouTube",
    youtubeAd: "equivale a {x} annunci YouTube",
    kettle_one: "equivale a far bollire 1 bollitore d'acqua",
    kettle: "equivale a far bollire {x} bollitori d'acqua",
    redLight_one: "equivale a 1 semaforo rosso",
    redLight: "equivale a {x} semafori rossi",
    pageLoad_one: "equivale a caricare 1 pagina web",
    pageLoad: "equivale a caricare {x} pagine web",
    story_one: "equivale a guardare 1 storia di Instagram",
    story: "equivale a guardare {x} storie di Instagram",
    reels_one: "equivale a guardare 1 reel di Instagram",
    reels: "equivale a guardare {x} reel di Instagram",
    captcha_one: "equivale a risolvere 1 captcha di Google",
    captcha: "equivale a risolvere {x} captcha di Google",
    phoneRestart_one: "equivale a 1 riavvio del telefono",
    phoneRestart: "equivale a {x} riavvii del telefono",
    earphoneKnot_one: "equivale a sciogliere 1 nodo delle cuffie",
    earphoneKnot: "equivale a sciogliere {x} nodi delle cuffie",
    microwave_one: "equivale a riscaldare 1 piatto nel microonde",
    microwave: "equivale a riscaldare {x} piatti nel microonde",
    appUpdate_one: "equivale a aggiornare 1 app del telefono",
    appUpdate: "equivale a aggiornare {x} app del telefono",
    spotifyAd_one: "equivale a 1 annuncio Spotify",
    spotifyAd: "equivale a {x} annunci Spotify",
    potatoPeel_one: "equivale a pelare 1 patata",
    potatoPeel: "equivale a pelare {x} patate",
    glueCap_one: "equivale a trovare il tappo della colla 1 volta",
    glueCap: "equivale a trovare il tappo della colla {x} volte",
    elevator_one: "equivale a aspettare l'ascensore 1 volta",
    elevator: "equivale a aspettare l'ascensore {x} volte",
    shoelace_one: "equivale a allacciare 1 paio di scarpe",
    shoelace: "equivale a allacciare {x} paia di scarpe",
    sockPair_one: "equivale a abbinare 1 calzino",
    sockPair: "equivale a abbinare {x} calzini",
    teaGlass_one: "equivale a lavare 1 bicchiere da tè",
    teaGlass: "equivale a lavare {x} bicchieri da tè",
    pomegranate_one: "equivale a sbucciare 1 melograno",
    pomegranate: "equivale a sbucciare {x} melograni",
    sunflowerSeed_one: "equivale a schiacciare 1 seme di girasole",
    sunflowerSeed: "equivale a schiacciare {x} semi di girasole",
    bedsheet_one: "equivale a piegare 1 lenzuolo",
    bedsheet: "equivale a piegare {x} lenzuola",
    parallelPark_one: "equivale a parcheggiare in parallelo 1 volta",
    parallelPark: "equivale a parcheggiare in parallelo {x} volte",
    spamEmail_one: "equivale a eliminare 1 email spam",
    spamEmail: "equivale a eliminare {x} email spam",
    phoneCharge_one: "equivale a caricare il telefono all'1%",
    phoneCharge: "equivale a caricare il telefono al {x}%",
},
    },
};


/* :::::::::::::::::::::::::: NUMBER FORMATTING :::::::::::::::::::::::::: */

const NUMBER_LOCALES = {
    fa: "fa-IR",
    ar: "ar-EG",
    tr: "tr-TR",
    en: "en-US",
    de: "de-DE",
    it: "it-IT",
};


/**
 * عدد را با ارقام محلی زبان فعلی برمی‌گرداند.
 *
 * @param {number|string} value
 * @param {{minDigits?: number, useGrouping?: boolean}} options
 */

function formatNumber(value, options = {}) {
    const lang = detectLang();
    const locale = NUMBER_LOCALES[lang] || "en-US";

    const num = typeof value === "number" ? value : Number(value);

    if (!Number.isFinite(num)) {
        return String(value);
    }

    return new Intl.NumberFormat(locale, {
        minimumIntegerDigits: options.minDigits || 1,
        useGrouping: options.useGrouping ?? false,
    }).format(num);
}


/* :::::::::::::::::::::::::: MENU :::::::::::::::::::::::::: */

const MENU_PATHS = {
    home: "",
    services: "services/",
    about: "about/",
    contact: "contact/",
    tariff: "tariff/",
    portfolio: "portfolio/",
};


/* :::::::::::::::::::::::::: TRANSLATE FUNCTION :::::::::::::::::::::::::: */

function t(path, vars = {}) {
    if (typeof path !== "string" || !path) {
        return "";
    }

    const lang = detectLang();
    const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];

    let str = path
        .split(".")
        .reduce((acc, key) => acc?.[key], dict);

    if (typeof str !== "string") {
        str = path;
    }

    return str.replace(/\{(\w+)\}/g, (_, key) => {
        return vars[key] ?? "";
    });
}


/* :::::::::::::::::::::::::: CATEGORY LABEL :::::::::::::::::::::::::: */

/**
 * دریافت نام ترجمه‌شده دسته‌بندی بر اساس slug واقعی دیتابیس.
 *
 * @param {string} slug
 * @param {string} fallback
 * @returns {string}
 */

function getCategoryLabel(slug, fallback = "") {

    if (typeof slug !== "string" || !slug.trim()) {
        return fallback || "";
    }

    const normalizedSlug = slug.trim().toLowerCase();

    const lang = detectLang();

    const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];

    const translatedCategory = dict.categories?.[normalizedSlug];

    if (translatedCategory) {
        return translatedCategory;
    }

    // در صورت نبود ترجمه، نام اصلی دسته‌بندی نمایش داده می‌شود.
    return fallback || normalizedSlug;
}


/* :::::::::::::::::::::::::: MENU ITEMS :::::::::::::::::::::::::: */

function getMenuItems() {
    const lang = detectLang();
    const baseUrl = getLangUrl(lang);

    const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];

    return Object.keys(MENU_PATHS).map((key) => ({
        key,
        label: dict.menu[key],
        href: baseUrl + MENU_PATHS[key],
    }));
}


/* :::::::::::::::::::::::::: DOCUMENT LANG :::::::::::::::::::::::::: */

function applyDocumentLang() {
    const lang = detectLang();

    const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];

    document.documentElement.setAttribute("dir", dict.dir);
    document.documentElement.setAttribute("lang", lang);
}

applyDocumentLang();


/* :::::::::::::::::::::::::: EXPORT :::::::::::::::::::::::::: */

window.i18n = {
    detectLang,
    getPagePath,
    getLangUrl,
    getMenuItems,
    applyDocumentLang,
    t,
    getCategoryLabel,
    formatNumber,
    TRANSLATIONS,
    SUPPORTED_LANGS,
    DEFAULT_LANG,
    LANG_FOLDERS,
};