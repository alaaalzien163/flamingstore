import { defineLocaleDictionary } from '../types';

const ar = {
  metadata: {
    loginTitle: 'تسجيل دخول الإدارة',
    loginDescription: 'سجّل الدخول إلى لوحة تحكم FlamingStore.',
    mainCategoriesTitle: 'الأقسام الرئيسية',
    mainCategoriesDescription: 'إدارة الأقسام الرئيسية لكتالوج FlamingStore.',
    newMainCategoryTitle: 'قسم رئيسي جديد',
    newMainCategoryDescription: 'إنشاء قسم رئيسي جديد لكتالوج FlamingStore.',
    editMainCategoryTitle: 'تعديل القسم الرئيسي',
    editMainCategoryDescription: 'تعديل قسم رئيسي في كتالوج FlamingStore.',
    subcategoriesTitle: 'الأقسام الفرعية',
    subcategoriesDescription: 'إدارة أقسام الكتالوج الفرعية لواجهة FlamingStore.',
    newSubcategoryTitle: 'قسم فرعي جديد',
    newSubcategoryDescription: 'إنشاء قسم فرعي جديد لكتالوج FlamingStore.',
    editSubcategoryTitle: 'تعديل القسم الفرعي',
    editSubcategoryDescription: 'تعديل قسم فرعي في كتالوج FlamingStore.',
    productsTitle: 'المنتجات',
    productsDescription: 'إدارة منتجات معدات الصيد لواجهة FlamingStore.',
    newProductTitle: 'منتج جديد',
    newProductDescription: 'إنشاء منتج جديد لكتالوج FlamingStore.',
    editProductTitle: 'تعديل المنتج',
    editProductDescription: 'تعديل منتج في كتالوج FlamingStore.',
    storeProfileTitle: 'ملف المتجر',
    storeProfileDescription:
      'إدارة هوية المتجر ومحتوى الواجهة الرئيسية وروابط التواصل والعملة في FlamingStore.',
  },
  shell: {
    adminConsole: 'لوحة التحكم',
    workspace: 'مساحة العمل',
    administrator: 'مسؤول',
    idFallback: 'المعرّف {id}',
    signOut: 'تسجيل الخروج',
    signingOut: 'جارٍ تسجيل الخروج…',
    sectionsAria: 'أقسام الإدارة',
  },
  nav: {
    mainCategories: 'الأقسام الرئيسية',
    subcategories: 'الأقسام الفرعية',
    products: 'المنتجات',
    storeProfile: 'ملف المتجر',
  },
  navDescriptions: {
    mainCategories: 'المجموعات الرئيسية التي تنظّم كتالوج FlamingStore.',
    subcategories: 'تقسيم الأقسام الرئيسية إلى أقسام فرعية مختصة بمعدات الصيد.',
    products: 'منتجات معدات الصيد والأسعار والصور والتوفر.',
    storeProfile: 'هوية المتجر ومحتوى الواجهة وروابط التواصل والعملة.',
  },
  login: {
    sideTitle: 'أدر متجرك من مساحة عمل واحدة مركّزة.',
    sideDescription:
      'أدر بنية الكتالوج والمنتجات وهوية المتجر خلف بوابة إدارة موثّقة من الخادم.',
    featureAdminOnly: 'وصول للمسؤولين فقط يتم التحقق منه عبر جدول admin_users',
    featureSessions: 'يتم التحقق من الجلسات وتحديثها على الخادم',
    featureBuiltFor: 'مصمّم لإدارة الكتالوج والمنتجات وملف المتجر',
    restrictedAccess: 'وصول مقيّد',
    title: 'تسجيل دخول الإدارة',
    subtitle: 'سجّل الدخول باستخدام بريد مسؤول FlamingStore وكلمة المرور.',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: 'أدخل كلمة المرور',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    show: 'إظهار',
    hide: 'إخفاء',
    submit: 'تسجيل الدخول إلى الإدارة',
    submitting: 'جارٍ تسجيل الدخول…',
    footnoteBefore: 'الوصول مقصور على الحسابات المدرجة في ',
    footnoteAfter: '. يتم تسجيل خروج الحسابات غير الإدارية تلقائياً.',
    footer: 'لوحة تحكم FlamingStore · للمسؤولين المعتمدين فقط',
    notices: {
      signedOut: 'تم تسجيل خروجك.',
      notAuthorized:
        'هذا الحساب لا يملك صلاحية الإدارة وتم تسجيل خروجه. استخدم حساب مسؤول للمتابعة.',
      verificationFailed:
        'تعذّر التحقق من صلاحية الإدارة. يرجى تسجيل الدخول مرة أخرى.',
      unavailable:
        'خدمة الإدارة غير متاحة مؤقتاً. يرجى المحاولة بعد قليل.',
    },
  },
  common: {
    catalogEyebrow: 'الكتالوج',
    storefrontEyebrow: 'الواجهة',
    active: 'نشط',
    inactive: 'غير نشط',
    inactiveSuffix: ' (غير نشط)',
    optional: '(اختياري)',
    unknown: 'غير معروف',
    storeCurrency: 'عملة المتجر',
    sortOrder: 'ترتيب العرض',
    image: 'الصورة',
    status: 'الحالة',
    created: 'تاريخ الإنشاء',
    actions: 'الإجراءات',
    edit: 'تعديل',
    updating: 'جارٍ التحديث…',
    deactivate: 'إلغاء التفعيل',
    activate: 'تفعيل',
    deleting: 'جارٍ الحذف…',
    delete: 'حذف',
    confirmDeactivate:
      'إلغاء تفعيل «{name}»؟ سيبقى محفوظاً في قاعدة البيانات لكنه لن يظهر نشطاً.',
    confirmDelete: 'حذف «{name}» نهائياً؟ لا يمكن التراجع عن هذا الإجراء.',
    saveChanges: 'حفظ التغييرات',
    savingChanges: 'جارٍ حفظ التغييرات…',
    cancel: 'إلغاء',
    any: 'الكل',
    reference: 'المرجع:',
    tryAgain: 'حاول مرة أخرى',
    sortOrderHelp: 'عدد صحيح؛ تظهر القيم الأصغر أولاً. القيمة الافتراضية 0.',
    newImagePreview: 'معاينة الصورة الجديدة:',
    keepCurrentImage: 'الإبقاء على الصورة الحالية',
    removeSelection: 'إزالة الاختيار',
    currentImageReplace: 'الصورة الحالية — اختر ملفاً جديداً لاستبدالها.',
    chooseImageFromDevice: 'اختر صورة من جهازك.',
    imageHelp: 'JPEG أو PNG أو WebP فقط. الحد الأقصى للحجم 5 ميغابايت.',
    imageHelpEdit:
      'اتركه فارغاً للإبقاء على الصورة الحالية. اختيار ملف آخر يستبدل اختيارك.',
    imageHelpCreate: 'اختيار ملف آخر يستبدل اختيارك.',
  },
  mainCategories: {
    eyebrow: 'الكتالوج',
    title: 'الأقسام الرئيسية',
    description:
      'أنشئ ونظّم وأدر المجموعات الرئيسية التي تبني كتالوج FlamingStore.',
    newButton: 'قسم رئيسي جديد',
    sectionAria: 'الأقسام الرئيسية',
    searchLabel: 'البحث باسم القسم',
    searchPlaceholder: 'البحث باسم القسم',
    searchButton: 'بحث',
    clear: 'مسح',
    countOne: '{count} قسم',
    countMany: '{count} أقسام',
    matchOne: '{count} نتيجة لـ «{query}»',
    matchMany: '{count} نتائج لـ «{query}»',
    noFoundTitle: 'لم يتم العثور على أقسام رئيسية',
    noFoundDescription:
      'لا توجد أقسام تطابق «{query}». جرّب اسماً مختلفاً أو امسح البحث لعرض كل الأقسام.',
    clearSearch: 'مسح البحث',
    emptyTitle: 'لا توجد أقسام رئيسية بعد',
    emptyDescription:
      'أنشئ أول قسم رئيسي لبدء تنظيم كتالوج FlamingStore. يحتاج كل قسم إلى اسم وصورة.',
    createButton: 'إنشاء قسم رئيسي',
    newPage: {
      back: 'العودة إلى الأقسام الرئيسية',
      eyebrow: 'الكتالوج',
      title: 'قسم رئيسي جديد',
      description:
        'أنشئ قسماً رئيسياً مع صورة تُرفع مباشرة إلى Supabase Storage.',
    },
    editPage: {
      back: 'العودة إلى الأقسام الرئيسية',
      eyebrow: 'الكتالوج',
      title: 'تعديل القسم الرئيسي',
      description: 'تحديث «{name}» أو استبدال صورته.',
    },
    form: {
      detailsEyebrow: 'تفاصيل القسم',
      createDescription: 'أضف قسماً رئيسياً لتنظيم كتالوج FlamingStore.',
      editDescription:
        'حدّث اسم القسم أو ترتيب عرضه أو حالته أو استبدل صورته.',
      nameLabel: 'اسم القسم',
      namePlaceholder: 'مثال: قصبات الصيد',
      imageEyebrow: 'صورة القسم',
      imageCreateTitle: 'رفع صورة',
      imageEditTitle: 'الصورة الحالية أو البديلة',
      imageDescription:
        'تُرفع الصورة مباشرة إلى Supabase Storage. يُحفظ مسار التخزين فقط على القسم.',
      imageLabel: 'صورة القسم',
      previewSelectedAlt: 'معاينة صورة القسم المحددة',
      previewCurrentAlt: 'الصورة الحالية لـ {name}',
      previewCurrentFallbackName: 'القسم',
      noImageStored: 'لا توجد صورة محفوظة لهذا القسم',
      noImageSelected: 'لم يتم اختيار صورة بعد',
      statusHelp:
        'تبقى الأقسام غير النشطة في قاعدة البيانات لكنها تُخفى من الواجهة.',
      createButton: 'إنشاء القسم',
      creatingButton: 'جارٍ إنشاء القسم…',
    },
    list: {
      image: 'الصورة',
      category: 'القسم',
      status: 'الحالة',
      sortOrder: 'ترتيب العرض',
      created: 'تاريخ الإنشاء',
      actions: 'الإجراءات',
      imageAlt: 'صورة قسم {name}',
    },
    notices: {
      created: 'تم إنشاء القسم الرئيسي.',
      updated: 'تم تحديث القسم الرئيسي.',
      updatedImageCleanupWarning:
        'تم تحديث القسم الرئيسي، لكن تعذّر حذف الصورة السابقة من Supabase Storage. قد يظل ملف الصورة القديم موجوداً ويجب تنظيفه يدوياً.',
      activated: 'تم تفعيل القسم الرئيسي.',
      deactivated:
        'تم إلغاء تفعيل القسم الرئيسي. يبقى محفوظاً في قاعدة البيانات.',
      deleted: 'تم حذف القسم الرئيسي.',
      deletedImageCleanupWarning:
        'تم حذف القسم الرئيسي، لكن تعذّر حذف صورته من Supabase Storage. قد يظل ملف الصورة موجوداً ويجب تنظيفه يدوياً.',
    },
  },
  subcategories: {
    eyebrow: 'الكتالوج',
    title: 'الأقسام الفرعية',
    description:
      'أنشئ ونظّم وأدر الأقسام التي تقع داخل كل قسم رئيسي.',
    newButton: 'قسم فرعي جديد',
    sectionAria: 'الأقسام الفرعية',
    searchLabel: 'بحث',
    searchPlaceholder: 'البحث باسم القسم الفرعي',
    mainCategoryFilterLabel: 'القسم الرئيسي',
    allMainCategories: 'كل الأقسام الرئيسية',
    statusLabel: 'الحالة',
    allStatuses: 'كل الحالات',
    sortLabel: 'ترتيب العرض',
    sortAsc: 'من الأقل إلى الأعلى',
    sortDesc: 'من الأعلى إلى الأقل',
    apply: 'تطبيق',
    clearAll: 'مسح الكل',
    clearAllFilters: 'مسح كل عوامل التصفية',
    countOne: '{count} قسم فرعي',
    countMany: '{count} أقسام فرعية',
    resultOne: '{count} نتيجة',
    resultMany: '{count} نتائج',
    sortedAsc: 'مرتّبة حسب ترتيب العرض، من الأقل إلى الأعلى',
    sortedDesc: 'مرتّبة حسب ترتيب العرض، من الأعلى إلى الأقل',
    noFoundTitle: 'لم يتم العثور على أقسام فرعية',
    noFoundDescription:
      'لا توجد أقسام فرعية تطابق البحث وعوامل التصفية الحالية. جرّب تعديلها أو امسح الكل لعرض جميع الأقسام الفرعية.',
    createFirstTitle: 'أنشئ قسماً رئيسياً أولاً',
    createFirstDescription:
      'كل قسم فرعي ينتمي إلى قسم رئيسي. أنشئ أول قسم رئيسي ثم عُد إلى هنا لإضافة أقسام فرعية تحته.',
    createMainCategoryButton: 'إنشاء قسم رئيسي',
    emptyTitle: 'لا توجد أقسام فرعية بعد',
    emptyDescription:
      'أنشئ أول قسم فرعي لتقسيم قسم رئيسي إلى أقسام مختصة بمعدات الصيد. يحتاج كل قسم فرعي إلى قسم رئيسي واسم وصورة.',
    createButton: 'إنشاء قسم فرعي',
    newPage: {
      back: 'العودة إلى الأقسام الفرعية',
      eyebrow: 'الكتالوج',
      title: 'قسم فرعي جديد',
      description:
        'أضف قسماً فرعياً مختصاً تحت قسم رئيسي، مع صورة تُرفع مباشرة إلى Supabase Storage.',
    },
    editPage: {
      back: 'العودة إلى الأقسام الفرعية',
      eyebrow: 'الكتالوج',
      title: 'تعديل القسم الفرعي',
      description: 'تحديث «{name}» أو استبدال صورته.',
    },
    form: {
      detailsEyebrow: 'تفاصيل القسم الفرعي',
      createDescription:
        'أضف قسماً فرعياً تحت قسم رئيسي موجود لتقسيم كتالوج FlamingStore.',
      editDescription:
        'حدّث القسم الرئيسي أو الاسم أو ترتيب العرض أو الحالة أو استبدل الصورة.',
      parentLabel: 'القسم الرئيسي',
      selectParent: 'اختر قسماً رئيسياً',
      parentOption: '{name} ({status})',
      parentHelp:
        'تنتمي الأقسام الفرعية إلى قسم رئيسي واحد. يمكن اختيار الأقسام الرئيسية غير النشطة.',
      parentInactiveNote:
        'هذا القسم الرئيسي غير نشط. لن تظهر الأقسام الفرعية تحته على الواجهة العامة حتى يتم تفعيل القسم الرئيسي.',
      nameLabel: 'اسم القسم الفرعي',
      namePlaceholder: 'مثال: قصبات السبينينغ',
      statusHelp:
        'تبقى الأقسام الفرعية غير النشطة في قاعدة البيانات وتُخفى من الواجهة.',
      imageEyebrow: 'صورة القسم الفرعي',
      imageCreateTitle: 'رفع صورة',
      imageEditTitle: 'الصورة الحالية أو البديلة',
      imageDescription:
        'تُرفع الصورة مباشرة إلى Supabase Storage. يُحفظ مسار التخزين فقط على القسم الفرعي.',
      imageLabel: 'صورة القسم الفرعي',
      previewSelectedAlt: 'معاينة صورة القسم الفرعي المحددة',
      previewCurrentAlt: 'الصورة الحالية لـ {name}',
      previewCurrentFallbackName: 'القسم الفرعي',
      noImageStored: 'لا توجد صورة محفوظة لهذا القسم الفرعي',
      noImageSelected: 'لم يتم اختيار صورة بعد',
      createButton: 'إنشاء القسم الفرعي',
      creatingButton: 'جارٍ إنشاء القسم الفرعي…',
    },
    list: {
      image: 'الصورة',
      subcategory: 'القسم الفرعي',
      mainCategory: 'القسم الرئيسي',
      status: 'الحالة',
      sortOrder: 'ترتيب العرض',
      created: 'تاريخ الإنشاء',
      actions: 'الإجراءات',
      imageAlt: 'صورة القسم الفرعي {name}',
      inactiveParent: 'القسم الرئيسي غير نشط',
      mainCategoryLabel: 'القسم الرئيسي:',
    },
    notices: {
      created: 'تم إنشاء القسم الفرعي.',
      updated: 'تم تحديث القسم الفرعي.',
      updatedImageCleanupWarning:
        'تم تحديث القسم الفرعي، لكن تعذّر حذف الصورة السابقة من Supabase Storage. قد يظل ملف الصورة القديم موجوداً ويجب تنظيفه يدوياً.',
      activated: 'تم تفعيل القسم الفرعي.',
      deactivated:
        'تم إلغاء تفعيل القسم الفرعي. يبقى محفوظاً في قاعدة البيانات.',
      deleted: 'تم حذف القسم الفرعي.',
      deletedImageCleanupWarning:
        'تم حذف القسم الفرعي، لكن تعذّر حذف صورته من Supabase Storage. قد يظل ملف الصورة موجوداً ويجب تنظيفه يدوياً.',
    },
  },
  products: {
    eyebrow: 'الكتالوج',
    title: 'المنتجات',
    description:
      'أنشئ ونظّم وأدر منتجات معدات الصيد مع الأسعار وموقعها في الكتالوج والصور.',
    newButton: 'منتج جديد',
    sectionAria: 'المنتجات',
    countOne: '{count} منتج',
    countMany: '{count} منتجات',
    resultOne: '{count} نتيجة',
    resultMany: '{count} نتائج',
    sortOrderAsc: 'ترتيب العرض: من الأقل إلى الأعلى',
    sortOrderDesc: 'ترتيب العرض: من الأعلى إلى الأقل',
    priceAsc: 'السعر: من الأقل إلى الأعلى',
    priceDesc: 'السعر: من الأعلى إلى الأقل',
    sortedSortAsc: 'مرتّبة حسب ترتيب العرض، من الأقل إلى الأعلى',
    sortedSortDesc: 'مرتّبة حسب ترتيب العرض، من الأعلى إلى الأقل',
    sortedPriceAsc: 'مرتّبة حسب السعر، من الأقل إلى الأعلى',
    sortedPriceDesc: 'مرتّبة حسب السعر، من الأعلى إلى الأقل',
    noFoundTitle: 'لم يتم العثور على منتجات',
    noFoundDescription:
      'لا توجد منتجات تطابق البحث وعوامل التصفية الحالية. جرّب تعديلها أو امسح الكل لعرض جميع المنتجات.',
    clearAllFilters: 'مسح كل عوامل التصفية',
    createMainCategoryTitle: 'أنشئ قسماً رئيسياً أولاً',
    createMainCategoryDescription:
      'تعيش المنتجات داخل أقسام فرعية تنتمي إلى أقسام رئيسية. أنشئ أول قسم رئيسي ثم أضف أقساماً فرعية ومنتجات.',
    createSubcategoryTitle: 'أنشئ قسماً فرعياً أولاً',
    createSubcategoryDescription:
      'كل منتج ينتمي إلى قسم فرعي. أنشئ قسماً فرعياً واحداً على الأقل تحت قسم رئيسي ثم عُد إلى هنا لإضافة المنتجات.',
    createMainCategoryButton: 'إنشاء قسم رئيسي',
    createSubcategoryButton: 'إنشاء قسم فرعي',
    emptyTitle: 'لا توجد منتجات بعد',
    emptyDescription:
      'أنشئ أول منتج لإضافة معدات صيد مع سعر اختياري وموقع في الكتالوج وصورة. يحتاج كل منتج إلى قسم فرعي واسم وصورة؛ اترك السعر فارغاً لعرض «السعر عند الطلب».',
    createButton: 'إنشاء منتج',
    newPage: {
      back: 'العودة إلى المنتجات',
      eyebrow: 'الكتالوج',
      title: 'منتج جديد',
      description:
        'أضف منتج معدات صيد مع سعر اختياري وموقع في الكتالوج وصور تُرفع مباشرة إلى Supabase Storage.',
    },
    editPage: {
      back: 'العودة إلى المنتجات',
      eyebrow: 'الكتالوج',
      title: 'تعديل المنتج',
      description: 'تحديث «{name}» أو صوره.',
    },
    form: {
      detailsEyebrow: 'تفاصيل المنتج',
      createDescription:
        'أضف منتج معدات صيد تحت قسم فرعي لتنمية كتالوج FlamingStore.',
      editDescription:
        'حدّث موقع المنتج في الكتالوج أو الاسم أو الوصف أو السعر أو ترتيب العرض أو الحالة أو صور المنتج.',
      mainCategoryLabel: 'القسم الرئيسي',
      subcategoryLabel: 'القسم الفرعي',
      selectMainCategory: 'اختر قسماً رئيسياً',
      selectMainCategoryFirst: 'اختر قسماً رئيسياً أولاً',
      noSubcategoriesAvailable: 'لا توجد أقسام فرعية متاحة',
      selectSubcategory: 'اختر قسماً فرعياً',
      optionStatus: '{name} ({status})',
      mainCategoryHelpSelected:
        'القسم الرئيسي المحدد: {name} ({status}). اختيار قسم رئيسي مختلف يعيد تعيين اختيار القسم الفرعي.',
      mainCategoryHelpDefault:
        'اختر قسماً رئيسياً لتحميل أقسامه الفرعية. تبقى الأقسام الرئيسية غير النشطة قابلة للاختيار.',
      subcategoryHelpSelectMain:
        'اختر قسماً رئيسياً أولاً لرؤية أقسامه الفرعية.',
      subcategoryHelpNoneBefore: 'لا توجد أقسام فرعية لهذا القسم الرئيسي بعد. ',
      subcategoryHelpNoneLink: 'أنشئ قسماً فرعياً',
      subcategoryHelpNoneAfter: ' قبل إضافة منتج.',
      parentContext:
        'سياق الأصل: {main} ← {sub}. تُعرض فقط الأقسام الفرعية تحت القسم الرئيسي المحدد.',
      subcategoryHelpShowing:
        'عرض الأقسام الفرعية تحت {name}. تبقى الأقسام الفرعية غير النشطة قابلة للاختيار.',
      mainCategoryInactiveWarning:
        'القسم الرئيسي المحدد غير نشط. لن تظهر المنتجات تحته على الواجهة العامة حتى يتم تفعيل القسم الرئيسي.',
      subcategoryInactiveWarning:
        'القسم الفرعي المحدد غير نشط. لن تظهر المنتجات تحته على الواجهة العامة حتى يتم تفعيل القسم الفرعي.',
      nameLabel: 'اسم المنتج',
      namePlaceholder: 'مثال: قصبة سبينينغ كربون 7 أقدام',
      descriptionLabel: 'الوصف',
      descriptionPlaceholder: 'أدخل وصفاً تفصيلياً للمنتج (اختياري)',
      descriptionHelp:
        'اختياري. اترك الوصف فارغاً لحفظه كـ NULL وعدم عرض قسم الوصف في صفحة المنتج.',
      priceLabel: 'السعر',
      pricePlaceholder: 'اتركه فارغاً أو أدخل سعراً',
      priceCurrencySuffix: 'عملة المتجر',
      statusHelp:
        'تبقى المنتجات غير النشطة في قاعدة البيانات وتُخفى من الواجهة.',
      imageEyebrow: 'صور المنتج',
      imageCreateTitle: 'إضافة صور المنتج',
      imageEditTitle: 'إدارة صور المنتج',
      imageLabel: 'صور المنتج',
      previewSelectedAlt: 'معاينة صورة المنتج المحددة',
      previewNewAlt: 'معاينة صورة جديدة رقم {index}',
      previewCurrentAlt: 'الصورة الحالية لـ {name}',
      previewCurrentFallbackName: 'المنتج',
      imageCount: '{count} / {max} صور',
      imageLimitReached: 'تم الوصول إلى الحد الأقصى لعدد الصور.',
      imagesHelp:
        'JPEG أو PNG أو WebP فقط، بحد أقصى 5 ميغابايت لكل صورة وحتى 4 صور. الصورة الرئيسية تظهر في بطاقات المنتجات والسلة وإتمام الطلب.',
      imagesHelpEdit:
        'أضف صوراً جديدة أو أزل الصور الحالية قبل الحفظ. تبقى الصور المحفوظة كما هي إلا إذا أزلتها.',
      chooseImagesFromDevice: 'اختر صورة أو أكثر من جهازك.',
      removeImageAria: 'إزالة الصورة {index}',
      primaryImageBadge: 'الصورة الرئيسية',
      setPrimaryImage: 'تعيين كصورة رئيسية',
      primaryImageAria: 'تعيين الصورة {index} كصورة رئيسية',
      newImageBadge: 'جديدة',
      noImageStored: 'لا توجد صور محفوظة لهذا المنتج',
      noImageSelected: 'لم يتم اختيار صور بعد',
      createButton: 'إنشاء المنتج',
      creatingButton: 'جارٍ إنشاء المنتج…',
    },
    filters: {
      searchLabel: 'بحث',
      searchPlaceholder: 'البحث باسم المنتج',
      mainCategoryLabel: 'القسم الرئيسي',
      allMainCategories: 'كل الأقسام الرئيسية',
      subcategoryLabel: 'القسم الفرعي',
      allSubcategories: 'كل الأقسام الفرعية',
      unknownMainCategory: 'قسم رئيسي غير معروف',
      statusLabel: 'الحالة',
      allStatuses: 'كل الحالات',
      sortLabel: 'الترتيب',
      apply: 'تطبيق',
      clearAll: 'مسح الكل',
    },
    list: {
      image: 'الصورة',
      product: 'المنتج',
      price: 'السعر',
      category: 'القسم',
      status: 'الحالة',
      sortOrder: 'ترتيب العرض',
      created: 'تاريخ الإنشاء',
      actions: 'الإجراءات',
      imageAlt: 'صورة المنتج {name}',
      inCategory: 'ضمن {name}',
      inactiveSubcategory: 'قسم فرعي غير نشط',
      inactiveMainCategory: 'قسم رئيسي غير نشط',
      mainCategoryLabel: 'القسم الرئيسي',
      subcategoryLabel: 'القسم الفرعي',
    },
    notices: {
      created: 'تم إنشاء المنتج.',
      updated: 'تم تحديث المنتج.',
      updatedImageCleanupWarning:
        'تم تحديث المنتج، لكن تعذّر حذف صورة أو أكثر من الصور السابقة من Supabase Storage. قد تظل ملفات الصور القديمة موجودة ويجب تنظيفها يدوياً.',
      activated: 'تم تفعيل المنتج.',
      deactivated:
        'تم إلغاء تفعيل المنتج. يبقى محفوظاً في قاعدة البيانات.',
      deleted: 'تم حذف المنتج.',
      deletedImageCleanupWarning:
        'تم حذف المنتج، لكن تعذّر حذف صورة أو أكثر من صوره من Supabase Storage. قد تظل ملفات الصور موجودة ويجب تنظيفها يدوياً.',
    },
  },
  storeProfile: {
    eyebrow: 'الواجهة',
    title: 'ملف المتجر',
    description:
      'إدارة اسم المتجر والشعار والواجهة الرئيسية وروابط التواصل والعملة المستخدمة في واجهة FlamingStore وطلبات واتساب.',
    viewStorefront: 'عرض الواجهة',
    unavailableTitle: 'ملف المتجر غير متاح',
    unavailableDescription:
      'تعذّر العثور على سجل ملف المتجر أو قراءته. حدّث الصفحة أو استعد السجل الموجود قبل حفظ التغييرات.',
    notices: {
      updated:
        'تم تحديث ملف المتجر. تستخدم هوية الواجهة ومحتوى الرئيسية وروابط التواصل والأسعار وطلبات واتساب أحدث التفاصيل الآن.',
      updatedImageCleanupWarning:
        'تم تحديث ملف المتجر، لكن تعذّر حذف صورة واحدة أو أكثر من الصور السابقة من Supabase Storage. قد يظل ملف الصورة القديم موجوداً ويجب تنظيفه يدوياً. تستخدم الواجهة الملف المحدّث بالفعل.',
    },
    form: {
      selectedPreviewAlt: 'معاينة {label} المحددة',
      currentPreviewAlt: 'معاينة {label} الحالية',
      emptyImage: 'لم يتم رفع {label} بعد',
      newPreview: 'معاينة جديدة:',
      keepCurrentAria: 'الإبقاء على {label} الحالية وتجاهل الاختيار الجديد',
      clearSelectionAria: 'مسح {label} المحددة',
      keepCurrentImage: 'الإبقاء على الصورة الحالية',
      clearSelection: 'مسح الاختيار',
      currentWillBeRemoved: 'ستُزال الصورة الحالية عند الحفظ.',
      currentImageReplace: 'الصورة الحالية — اختر ملفاً جديداً لاستبدالها.',
      undoRemove: 'تراجع عن الإزالة',
      removeCurrent: 'إزالة {label} الحالية',
      noImageStored: 'لم يتم حفظ {label} بعد.',
      identityEyebrow: 'هوية المتجر',
      identityHeading: 'الاسم والشعار',
      identityDescription:
        'حدّد اسم المتجر والشعار الاختياري الظاهرين في الواجهة وفي رسائل طلبات واتساب.',
      storeNameLabel: 'اسم المتجر',
      storeNameHelp:
        'مطلوب، بحد أقصى {max} حرفاً. يُستخدم في رأس الواجهة وتذييلها وفي رسائل طلبات واتساب.',
      logoLabel: 'شعار المتجر',
      logoImageLabel: 'الشعار',
      logoHelp:
        'JPEG أو PNG أو WebP فقط، بحد أقصى 5 ميغابايت. ارفع ملفاً جديداً لمعاينته واستبدال الشعار الحالي، أو أزل الشعار الحالي عند الحفظ. إذا لم يُختر ملف، يبقى الشعار الحالي دون تغيير.',
      heroEyebrow: 'الواجهة الرئيسية',
      heroHeading: 'العنوان والوصف والصورة',
      heroDescription:
        'خصّص اللافتة الرئيسية للواجهة. اترك أي حقل نصي فارغاً للإبقاء على النص الاحتياطي المدمج.',
      heroTitleLabel: 'عنوان الواجهة',
      heroTitlePlaceholder: 'استعد لصيدك القادم',
      heroTitleHelp:
        'اختياري، بحد أقصى {max} حرفاً. اتركه فارغاً لاستخدام عنوان الواجهة الافتراضي.',
      heroDescriptionLabel: 'وصف الواجهة',
      heroDescriptionPlaceholder:
        'اكتشف بنادق الصيد، والذخائر، وأدوات الصيد، والمعدات الأساسية لكل رحلة. اعثر على التجهيزات المناسبة لرميتك القادمة.',
      heroDescriptionHelp:
        'اختياري، بحد أقصى {max} حرفاً. اتركه فارغاً لاستخدام وصف الواجهة الافتراضي.',
      heroImageLabel: 'صورة الواجهة',
      heroImageAltLabel: 'صورة الواجهة',
      heroImageHelp:
        'JPEG أو PNG أو WebP فقط، بحد أقصى 5 ميغابايت. ارفع ملفاً جديداً لمعاينته واستبدال صورة الواجهة الحالية، أو أزلها عند الحفظ. إذا لم يُختر ملف، تبقى صورة الواجهة الحالية دون تغيير.',
      contactEyebrow: 'التواصل والطلب',
      contactHeading: 'واتساب وروابط التواصل الاجتماعي',
      contactDescription:
        'تظهر هذه التفاصيل في تذييل الواجهة وتحدد وجهة إرسال طلبات واتساب.',
      whatsappLabel: 'رقم واتساب',
      whatsappPlaceholder: '+49 151 23456789',
      whatsappNoticeTitle: 'مطلوب لإتمام الطلب عبر واتساب',
      whatsappNoticeBody:
        'يستخدم رابط واتساب في التذييل وتسليم طلب واتساب هذا الرقم. أدخل الرقم الدولي الكامل مع رمز الدولة. تُقبل المسافات وعلامة + والأقواس والشرطات والنقاط وتُزال قبل الحفظ؛ يجب أن يكون مجموع الأرقام من 7 إلى 15. لا نختلق أو نستبدل أي رقم. احفظه فارغاً لإخفاء رابط التذييل؛ سيبلغ إتمام الطلب حينها أن الطلب عبر واتساب غير متاح.',
      whatsappHelp:
        'تظهر الأرقام المحفوظة في النموذج بالتنسيق الدولي مع علامة + في البداية.',
      instagramLabel: 'رابط إنستغرام',
      instagramPlaceholder: 'https://instagram.com/your-store',
      instagramHelp:
        'رابط HTTPS مطلق وكامل فقط. اتركه فارغاً لإخفاء إنستغرام من التذييل.',
      facebookLabel: 'رابط فيسبوك',
      facebookPlaceholder: 'https://facebook.com/your-store',
      facebookHelp:
        'رابط HTTPS مطلق وكامل فقط. اتركه فارغاً لإخفاء فيسبوك من التذييل.',
      currencyEyebrow: 'العملة',
      currencyHeading: 'عملة المتجر',
      currencyDescription:
        'تُستخدم لأسعار المنتجات وإجماليات السلة وإتمام الطلب ورسائل طلبات واتساب. الافتراضية هي EUR.',
      currencyLabel: 'العملة',
      currencyHelp:
        'اختر رمز عملة مدعوماً وفق معيار ISO 4217. تغيير العملة يغيّر طريقة عرض الأسعار فقط؛ ولا يحوّل مبالغ الأسعار المخزنة.',
      footerNote: 'تُطبَّق التغييرات على الواجهة فور الحفظ.',
      saveButton: 'حفظ التغييرات',
      savingButton: 'جارٍ حفظ التغييرات…',
    },
  },
  errors: {
    catalogEyebrow: 'الكتالوج',
    mainCategoriesTitle: 'الأقسام الرئيسية',
    mainCategoriesHeading: 'تعذّر تحميل بيانات الأقسام',
    mainCategoriesDescription:
      'تعذّر تحميل صفحة الأقسام حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    subcategoriesTitle: 'الأقسام الفرعية',
    subcategoriesHeading: 'تعذّر تحميل بيانات الأقسام الفرعية',
    subcategoriesDescription:
      'تعذّر تحميل صفحة الأقسام الفرعية حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    productsTitle: 'المنتجات',
    productsHeading: 'تعذّر تحميل بيانات المنتجات',
    productsDescription:
      'تعذّر تحميل صفحة المنتجات حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    productsNetworkDescription:
      'تعذّر الاتصال بخدمة FlamingStore. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.',
    productsAuthDescription:
      'انتهت صلاحية جلسة المسؤول أو تعذّر التحقق منها. يرجى تسجيل الدخول مرة أخرى ثم المحاولة.',
    productsDatabaseDescription:
      'تعذّر قراءة بيانات المنتجات من قاعدة البيانات. يرجى المحاولة مرة أخرى، وإذا استمرت المشكلة فتحقق من صلاحيات حساب المسؤول.',
  },
  loading: {
    mainCategories: 'جارٍ تحميل الأقسام الرئيسية…',
    subcategories: 'جارٍ تحميل الأقسام الفرعية…',
    products: 'جارٍ تحميل المنتجات…',
  },
} as const;

const en = {
  metadata: {
    loginTitle: 'Admin sign in',
    loginDescription: 'Sign in to the FlamingStore admin console.',
    mainCategoriesTitle: 'Main Categories',
    mainCategoriesDescription: 'Manage top-level categories for the FlamingStore catalog.',
    newMainCategoryTitle: 'New main category',
    newMainCategoryDescription: 'Create a new main category for the FlamingStore catalog.',
    editMainCategoryTitle: 'Edit main category',
    editMainCategoryDescription: 'Edit a main category in the FlamingStore catalog.',
    subcategoriesTitle: 'Subcategories',
    subcategoriesDescription: 'Manage catalog subcategories for the FlamingStore storefront.',
    newSubcategoryTitle: 'New subcategory',
    newSubcategoryDescription: 'Create a new subcategory for the FlamingStore catalog.',
    editSubcategoryTitle: 'Edit subcategory',
    editSubcategoryDescription: 'Edit a subcategory in the FlamingStore catalog.',
    productsTitle: 'Products',
    productsDescription: 'Manage fishing gear products for the FlamingStore storefront.',
    newProductTitle: 'New product',
    newProductDescription: 'Create a new product for the FlamingStore catalog.',
    editProductTitle: 'Edit product',
    editProductDescription: 'Edit a product in the FlamingStore catalog.',
    storeProfileTitle: 'Store Profile',
    storeProfileDescription:
      'Manage store identity, homepage hero content, contact links, and currency for FlamingStore.',
  },
  shell: {
    adminConsole: 'Admin Console',
    workspace: 'Workspace',
    administrator: 'Administrator',
    idFallback: 'ID {id}',
    signOut: 'Sign out',
    signingOut: 'Signing out…',
    sectionsAria: 'Admin sections',
  },
  nav: {
    mainCategories: 'Main Categories',
    subcategories: 'Subcategories',
    products: 'Products',
    storeProfile: 'Store Profile',
  },
  navDescriptions: {
    mainCategories: 'Top-level groups that organize the FlamingStore catalog.',
    subcategories:
      'Refine main categories into focused fishing gear sections.',
    products: 'Fishing gear items, pricing, images, and availability.',
    storeProfile: 'Store identity, hero content, contact links, and currency.',
  },
  login: {
    sideTitle: 'Run your store from one focused workspace.',
    sideDescription:
      'Manage the catalog structure, products, and store identity behind a server-verified admin gate.',
    featureAdminOnly: 'Admin-only access checked against the admin_users table',
    featureSessions: 'Sessions verified and refreshed on the server',
    featureBuiltFor: 'Built for catalog, product, and store profile management',
    restrictedAccess: 'Restricted access',
    title: 'Admin sign in',
    subtitle:
      'Sign in with your FlamingStore administrator email and password.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    show: 'Show',
    hide: 'Hide',
    submit: 'Sign in to admin',
    submitting: 'Signing in…',
    footnoteBefore: 'Access is limited to accounts listed in ',
    footnoteAfter: '. Non-admin accounts are signed out automatically.',
    footer: 'FlamingStore admin console · Authorized administrators only',
    notices: {
      signedOut: 'You have been signed out.',
      notAuthorized:
        'That account does not have admin access, so it was signed out. Use an administrator account to continue.',
      verificationFailed:
        'We could not verify your admin access. Please sign in again.',
      unavailable:
        'The admin service is temporarily unavailable. Please try again shortly.',
    },
  },
  common: {
    catalogEyebrow: 'Catalog',
    storefrontEyebrow: 'Storefront',
    active: 'Active',
    inactive: 'Inactive',
    inactiveSuffix: ' (inactive)',
    optional: '(optional)',
    unknown: 'Unknown',
    storeCurrency: 'store currency',
    sortOrder: 'Sort order',
    image: 'Image',
    status: 'Status',
    created: 'Created',
    actions: 'Actions',
    edit: 'Edit',
    updating: 'Updating…',
    deactivate: 'Deactivate',
    activate: 'Activate',
    deleting: 'Deleting…',
    delete: 'Delete',
    confirmDeactivate:
      'Deactivate “{name}”? It will remain in the database but will no longer be marked active.',
    confirmDelete:
      'Delete “{name}” permanently? This cannot be undone.',
    saveChanges: 'Save changes',
    savingChanges: 'Saving changes…',
    cancel: 'Cancel',
    any: 'All',
    reference: 'Reference:',
    tryAgain: 'Try again',
    sortOrderHelp:
      'Whole number; lower values appear first. Defaults to 0.',
    newImagePreview: 'New image preview:',
    keepCurrentImage: 'Keep current image',
    removeSelection: 'Remove selection',
    currentImageReplace: 'Current image — choose a new file to replace it.',
    chooseImageFromDevice: 'Choose an image from your device.',
    imageHelp: 'JPEG, PNG, or WebP only. Maximum size 5 MB.',
    imageHelpEdit:
      'Leave empty to keep the current image. Selecting another file replaces your selection.',
    imageHelpCreate: 'Selecting another file replaces your selection.',
  },
  mainCategories: {
    eyebrow: 'Catalog',
    title: 'Main Categories',
    description:
      'Create, organize, and manage the top-level groups that structure the FlamingStore catalog.',
    newButton: 'New main category',
    sectionAria: 'Main categories',
    searchLabel: 'Search by category name',
    searchPlaceholder: 'Search by category name',
    searchButton: 'Search',
    clear: 'Clear',
    countOne: '{count} category',
    countMany: '{count} categories',
    matchOne: '{count} match for “{query}”',
    matchMany: '{count} matches for “{query}”',
    noFoundTitle: 'No main categories found',
    noFoundDescription:
      'No categories match “{query}”. Try a different name or clear the search to see every category.',
    clearSearch: 'Clear search',
    emptyTitle: 'No main categories yet',
    emptyDescription:
      'Create your first main category to start organizing the FlamingStore catalog. Each category needs a name and an image.',
    createButton: 'Create main category',
    newPage: {
      back: 'Back to main categories',
      eyebrow: 'Catalog',
      title: 'New main category',
      description:
        'Create a top-level category with an image uploaded directly to Supabase Storage.',
    },
    editPage: {
      back: 'Back to main categories',
      eyebrow: 'Catalog',
      title: 'Edit main category',
      description: 'Update “{name}” or replace its image.',
    },
    form: {
      detailsEyebrow: 'Category details',
      createDescription:
        'Add a main category to organize the FlamingStore catalog.',
      editDescription:
        'Update the category name, display order, status, or replace its image.',
      nameLabel: 'Category name',
      namePlaceholder: 'e.g. Fishing Rods',
      imageEyebrow: 'Category image',
      imageCreateTitle: 'Upload an image',
      imageEditTitle: 'Current or replacement image',
      imageDescription:
        'The image is uploaded directly to Supabase Storage. Only its Storage path is saved on the category.',
      imageLabel: 'Category image',
      previewSelectedAlt: 'Selected category image preview',
      previewCurrentAlt: 'Current image for {name}',
      previewCurrentFallbackName: 'category',
      noImageStored: 'No image stored for this category',
      noImageSelected: 'No image selected yet',
      statusHelp:
        'Inactive categories remain in the database but are hidden from the storefront.',
      createButton: 'Create category',
      creatingButton: 'Creating category…',
    },
    list: {
      image: 'Image',
      category: 'Category',
      status: 'Status',
      sortOrder: 'Sort order',
      created: 'Created',
      actions: 'Actions',
      imageAlt: '{name} category image',
    },
    notices: {
      created: 'Main category created.',
      updated: 'Main category updated.',
      updatedImageCleanupWarning:
        'Main category updated, but the previous image could not be removed from Supabase Storage. The old image file may still exist and should be cleaned up manually.',
      activated: 'Main category activated.',
      deactivated:
        'Main category deactivated. It remains saved in the database.',
      deleted: 'Main category deleted.',
      deletedImageCleanupWarning:
        'Main category deleted, but its image could not be removed from Supabase Storage. The image file may still exist and should be cleaned up manually.',
    },
  },
  subcategories: {
    eyebrow: 'Catalog',
    title: 'Subcategories',
    description:
      'Create, organize, and manage the sections that sit inside each main category.',
    newButton: 'New subcategory',
    sectionAria: 'Subcategories',
    searchLabel: 'Search',
    searchPlaceholder: 'Search by subcategory name',
    mainCategoryFilterLabel: 'Main category',
    allMainCategories: 'All main categories',
    statusLabel: 'Status',
    allStatuses: 'All statuses',
    sortLabel: 'Sort order',
    sortAsc: 'Low to high',
    sortDesc: 'High to low',
    apply: 'Apply',
    clearAll: 'Clear all',
    clearAllFilters: 'Clear all filters',
    countOne: '{count} subcategory',
    countMany: '{count} subcategories',
    resultOne: '{count} result',
    resultMany: '{count} results',
    sortedAsc: 'Sorted by sort order, low to high',
    sortedDesc: 'Sorted by sort order, high to low',
    noFoundTitle: 'No subcategories found',
    noFoundDescription:
      'No subcategories match the current search and filters. Try adjusting them or clear everything to see all subcategories.',
    createFirstTitle: 'Create a main category first',
    createFirstDescription:
      'Every subcategory belongs to a main category. Create your first main category, then come back here to add subcategories under it.',
    createMainCategoryButton: 'Create main category',
    emptyTitle: 'No subcategories yet',
    emptyDescription:
      'Create your first subcategory to refine a main category into focused fishing gear sections. Each subcategory needs a parent, a name, and an image.',
    createButton: 'Create subcategory',
    newPage: {
      back: 'Back to subcategories',
      eyebrow: 'Catalog',
      title: 'New subcategory',
      description:
        'Add a focused section under a main category, with an image uploaded directly to Supabase Storage.',
    },
    editPage: {
      back: 'Back to subcategories',
      eyebrow: 'Catalog',
      title: 'Edit subcategory',
      description: 'Update “{name}” or replace its image.',
    },
    form: {
      detailsEyebrow: 'Subcategory details',
      createDescription:
        'Add a subcategory under an existing main category to refine the FlamingStore catalog.',
      editDescription:
        'Update the parent category, name, display order, status, or replace its image.',
      parentLabel: 'Main category',
      selectParent: 'Select a main category',
      parentOption: '{name} ({status})',
      parentHelp:
        'Subcategories belong to one main category. Inactive main categories can be selected.',
      parentInactiveNote:
        'This main category is inactive. Subcategories under it will not be visible on the public storefront until the main category is activated.',
      nameLabel: 'Subcategory name',
      namePlaceholder: 'e.g. Spinning Rods',
      statusHelp:
        'Inactive subcategories remain in the database and are hidden from the storefront.',
      imageEyebrow: 'Subcategory image',
      imageCreateTitle: 'Upload an image',
      imageEditTitle: 'Current or replacement image',
      imageDescription:
        'The image is uploaded directly to Supabase Storage. Only its Storage path is saved on the subcategory.',
      imageLabel: 'Subcategory image',
      previewSelectedAlt: 'Selected subcategory image preview',
      previewCurrentAlt: 'Current image for {name}',
      previewCurrentFallbackName: 'subcategory',
      noImageStored: 'No image stored for this subcategory',
      noImageSelected: 'No image selected yet',
      createButton: 'Create subcategory',
      creatingButton: 'Creating subcategory…',
    },
    list: {
      image: 'Image',
      subcategory: 'Subcategory',
      mainCategory: 'Main category',
      status: 'Status',
      sortOrder: 'Sort order',
      created: 'Created',
      actions: 'Actions',
      imageAlt: '{name} subcategory image',
      inactiveParent: 'Inactive parent',
      mainCategoryLabel: 'Main category:',
    },
    notices: {
      created: 'Subcategory created.',
      updated: 'Subcategory updated.',
      updatedImageCleanupWarning:
        'Subcategory updated, but the previous image could not be removed from Supabase Storage. The old image file may still exist and should be cleaned up manually.',
      activated: 'Subcategory activated.',
      deactivated:
        'Subcategory deactivated. It remains saved in the database.',
      deleted: 'Subcategory deleted.',
      deletedImageCleanupWarning:
        'Subcategory deleted, but its image could not be removed from Supabase Storage. The image file may still exist and should be cleaned up manually.',
    },
  },
  products: {
    eyebrow: 'Catalog',
    title: 'Products',
    description:
      'Create, organize, and manage fishing gear products with pricing, catalog placement, and images.',
    newButton: 'New product',
    sectionAria: 'Products',
    countOne: '{count} product',
    countMany: '{count} products',
    resultOne: '{count} result',
    resultMany: '{count} results',
    sortOrderAsc: 'Sort order: low to high',
    sortOrderDesc: 'Sort order: high to low',
    priceAsc: 'Price: low to high',
    priceDesc: 'Price: high to low',
    sortedSortAsc: 'Sorted by sort order, low to high',
    sortedSortDesc: 'Sorted by sort order, high to low',
    sortedPriceAsc: 'Sorted by price, low to high',
    sortedPriceDesc: 'Sorted by price, high to low',
    noFoundTitle: 'No products found',
    noFoundDescription:
      'No products match the current search and filters. Try adjusting them or clear everything to see all products.',
    clearAllFilters: 'Clear all filters',
    createMainCategoryTitle: 'Create a main category first',
    createMainCategoryDescription:
      'Products live inside subcategories, which belong to main categories. Create your first main category, then add subcategories and products.',
    createSubcategoryTitle: 'Create a subcategory first',
    createSubcategoryDescription:
      'Every product belongs to a subcategory. Create at least one subcategory under a main category, then come back here to add products.',
    createMainCategoryButton: 'Create main category',
    createSubcategoryButton: 'Create subcategory',
    emptyTitle: 'No products yet',
    emptyDescription:
      'Create your first product to add fishing gear with an optional price, catalog placement, and image. Each product needs a subcategory, a name, and an image; leave the price empty to show “Price on request”.',
    createButton: 'Create product',
    newPage: {
      back: 'Back to products',
      eyebrow: 'Catalog',
      title: 'New product',
      description:
        'Add a fishing gear product with optional pricing, catalog placement, and images uploaded directly to Supabase Storage.',
    },
    editPage: {
      back: 'Back to products',
      eyebrow: 'Catalog',
      title: 'Edit product',
      description: 'Update “{name}” or its images.',
    },
    form: {
      detailsEyebrow: 'Product details',
      createDescription:
        'Add a fishing gear product under a subcategory to grow the FlamingStore catalog.',
      editDescription:
        'Update the catalog placement, name, description, price, display order, status, or product images.',
      mainCategoryLabel: 'Main category',
      subcategoryLabel: 'Subcategory',
      selectMainCategory: 'Select a main category',
      selectMainCategoryFirst: 'Select a main category first',
      noSubcategoriesAvailable: 'No subcategories available',
      selectSubcategory: 'Select a subcategory',
      optionStatus: '{name} ({status})',
      mainCategoryHelpSelected:
        'Selected main category: {name} ({status}). Choosing a different main category resets the subcategory selection.',
      mainCategoryHelpDefault:
        'Choose a main category to load its subcategories. Inactive main categories remain selectable.',
      subcategoryHelpSelectMain:
        'Select a main category first to see its subcategories.',
      subcategoryHelpNoneBefore:
        'This main category has no subcategories yet. ',
      subcategoryHelpNoneLink: 'Create a subcategory',
      subcategoryHelpNoneAfter: ' before adding a product.',
      parentContext:
        'Parent context: {main} → {sub}. Only subcategories under the selected main category are shown.',
      subcategoryHelpShowing:
        'Showing subcategories under {name}. Inactive subcategories remain selectable.',
      mainCategoryInactiveWarning:
        'The selected main category is inactive. Products under it will not be visible on the public storefront until the main category is activated.',
      subcategoryInactiveWarning:
        'The selected subcategory is inactive. Products under it will not be visible on the public storefront until the subcategory is activated.',
      nameLabel: 'Product name',
      namePlaceholder: 'e.g. Carbon Spinning Rod 7ft',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Enter a detailed product description (optional)',
      descriptionHelp:
        'Optional. Leave the description empty to store SQL NULL and omit the description section on the product page.',
      priceLabel: 'Price',
      pricePlaceholder: 'Leave empty or enter an amount',
      priceCurrencySuffix: 'Store currency',
      statusHelp:
        'Inactive products remain in the database and are hidden from the storefront.',
      imageEyebrow: 'Product images',
      imageCreateTitle: 'Add product images',
      imageEditTitle: 'Manage product images',
      imageLabel: 'Product images',
      previewSelectedAlt: 'Selected product image preview',
      previewNewAlt: 'New image preview {index}',
      previewCurrentAlt: 'Current image for {name}',
      previewCurrentFallbackName: 'product',
      imageCount: '{count} / {max} images',
      imageLimitReached: 'Maximum number of images reached.',
      imagesHelp:
        'JPEG, PNG, or WebP only, up to 5 MB each and up to 4 images. The primary image appears on product cards, cart, and checkout.',
      imagesHelpEdit:
        'Add new images or remove current ones before saving. Saved images stay unchanged unless you remove them.',
      chooseImagesFromDevice: 'Choose one or more images from your device.',
      removeImageAria: 'Remove image {index}',
      primaryImageBadge: 'Primary image',
      setPrimaryImage: 'Set as primary',
      primaryImageAria: 'Set image {index} as primary image',
      newImageBadge: 'New',
      noImageStored: 'No images stored for this product',
      noImageSelected: 'No images selected yet',
      createButton: 'Create product',
      creatingButton: 'Creating product…',
    },
    filters: {
      searchLabel: 'Search',
      searchPlaceholder: 'Search by product name',
      mainCategoryLabel: 'Main category',
      allMainCategories: 'All main categories',
      subcategoryLabel: 'Subcategory',
      allSubcategories: 'All subcategories',
      unknownMainCategory: 'Unknown main category',
      statusLabel: 'Status',
      allStatuses: 'All statuses',
      sortLabel: 'Sort',
      apply: 'Apply',
      clearAll: 'Clear all',
    },
    list: {
      image: 'Image',
      product: 'Product',
      price: 'Price',
      category: 'Category',
      status: 'Status',
      sortOrder: 'Sort order',
      created: 'Created',
      actions: 'Actions',
      imageAlt: '{name} product image',
      inCategory: 'in {name}',
      inactiveSubcategory: 'Inactive subcategory',
      inactiveMainCategory: 'Inactive main category',
      mainCategoryLabel: 'Main category',
      subcategoryLabel: 'Subcategory',
    },
    notices: {
      created: 'Product created.',
      updated: 'Product updated.',
      updatedImageCleanupWarning:
        'Product updated, but one or more previous images could not be removed from Supabase Storage. The old image files may still exist and should be cleaned up manually.',
      activated: 'Product activated.',
      deactivated: 'Product deactivated. It remains saved in the database.',
      deleted: 'Product deleted.',
      deletedImageCleanupWarning:
        'Product deleted, but one or more of its images could not be removed from Supabase Storage. The image files may still exist and should be cleaned up manually.',
    },
  },
  storeProfile: {
    eyebrow: 'Storefront',
    title: 'Store Profile',
    description:
      'Manage the store name, logo, homepage hero, contact links, and currency used across the FlamingStore storefront and WhatsApp orders.',
    viewStorefront: 'View storefront',
    unavailableTitle: 'Store profile unavailable',
    unavailableDescription:
      'The singleton store profile record could not be found or read. Refresh the page or restore the existing record before saving changes.',
    notices: {
      updated:
        'Store profile updated. Storefront branding, hero content, contact links, prices, and WhatsApp orders now use the latest details.',
      updatedImageCleanupWarning:
        'Store profile updated, but one or more previous images could not be removed from Supabase Storage. The old image file may still exist and should be cleaned up manually. The storefront is already using the updated profile.',
    },
    form: {
      selectedPreviewAlt: 'Selected {label} preview',
      currentPreviewAlt: 'Current {label} preview',
      emptyImage: 'No {label} uploaded yet',
      newPreview: 'New preview:',
      keepCurrentAria: 'Keep current {label} and discard the new selection',
      clearSelectionAria: 'Clear selected {label}',
      keepCurrentImage: 'Keep current image',
      clearSelection: 'Clear selection',
      currentWillBeRemoved: 'Current image will be removed when you save.',
      currentImageReplace: 'Current image — choose a new file to replace it.',
      undoRemove: 'Undo remove',
      removeCurrent: 'Remove current {label}',
      noImageStored: 'No {label} stored yet.',
      identityEyebrow: 'Store identity',
      identityHeading: 'Name and logo',
      identityDescription:
        'Set the store name and optional logo shown across the storefront and in WhatsApp order messages.',
      storeNameLabel: 'Store name',
      storeNameHelp:
        'Required, up to {max} characters. Used in the storefront header and footer and in WhatsApp order messages.',
      logoLabel: 'Store logo',
      logoImageLabel: 'logo',
      logoHelp:
        'JPEG, PNG, or WebP only, up to 5 MB. Upload a new file to preview and replace the current logo, or remove the current logo when saving. If no file is chosen, the current logo stays unchanged.',
      heroEyebrow: 'Homepage hero',
      heroHeading: 'Headline, description, and image',
      heroDescription:
        'Customize the main storefront banner. Leave either text field empty to keep the built-in storefront fallback copy.',
      heroTitleLabel: 'Hero title',
      heroTitlePlaceholder: 'Get ready for your next hunt.',
      heroTitleHelp:
        'Optional, up to {max} characters. Leave empty to use the default hero title.',
      heroDescriptionLabel: 'Hero description',
      heroDescriptionPlaceholder:
        'Discover hunting rifles, ammunition, hunting tools, and essential gear for every trip. Find the right equipment for your next shot.',
      heroDescriptionHelp:
        'Optional, up to {max} characters. Leave empty to use the default hero description.',
      heroImageLabel: 'Hero image',
      heroImageAltLabel: 'hero image',
      heroImageHelp:
        'JPEG, PNG, or WebP only, up to 5 MB. Upload a new file to preview and replace the current hero image, or remove it when saving. If no file is chosen, the current hero image stays unchanged.',
      contactEyebrow: 'Contact and ordering',
      contactHeading: 'WhatsApp and social links',
      contactDescription:
        'These details appear in the storefront footer and control where WhatsApp orders are sent.',
      whatsappLabel: 'WhatsApp number',
      whatsappPlaceholder: '+49 151 23456789',
      whatsappNoticeTitle: 'Required for WhatsApp checkout',
      whatsappNoticeBody:
        'The footer WhatsApp link and WhatsApp order handoff use this number. Enter the complete international number including the country code. Spaces, +, parentheses, hyphens, and dots are accepted and removed before saving; digits must total 7–15. We never invent or substitute a number. Save it empty to hide the footer link; checkout will then report that WhatsApp ordering is unavailable.',
      whatsappHelp:
        'Saved numbers are displayed in the form in international format with a leading +.',
      instagramLabel: 'Instagram URL',
      instagramPlaceholder: 'https://instagram.com/your-store',
      instagramHelp:
        'Full absolute HTTPS link only. Leave empty to hide Instagram from the footer.',
      facebookLabel: 'Facebook URL',
      facebookPlaceholder: 'https://facebook.com/your-store',
      facebookHelp:
        'Full absolute HTTPS link only. Leave empty to hide Facebook from the footer.',
      currencyEyebrow: 'Currency',
      currencyHeading: 'Store currency',
      currencyDescription:
        'Used for product prices, cart totals, checkout, and WhatsApp order messages. The default is EUR.',
      currencyLabel: 'Currency',
      currencyHelp:
        'Choose a supported ISO 4217 currency code. Changing the currency changes how prices are displayed; it does not convert stored price amounts.',
      footerNote: 'Changes apply to the storefront as soon as you save.',
      saveButton: 'Save changes',
      savingButton: 'Saving changes…',
    },
  },
  errors: {
    catalogEyebrow: 'Catalog',
    mainCategoriesTitle: 'Main Categories',
    mainCategoriesHeading: 'Could not load category data',
    mainCategoriesDescription:
      "We couldn't load this category page right now. Please check your connection and try again.",
    subcategoriesTitle: 'Subcategories',
    subcategoriesHeading: 'Could not load subcategory data',
    subcategoriesDescription:
      "We couldn't load this subcategory page right now. Please check your connection and try again.",
    productsTitle: 'Products',
    productsHeading: 'Could not load product data',
    productsDescription:
      "We couldn't load this product page right now. Please check your connection and try again.",
    productsNetworkDescription:
      "We couldn't reach the FlamingStore service. Check your internet connection and try again.",
    productsAuthDescription:
      'Your admin session has expired or could not be verified. Sign in again and retry.',
    productsDatabaseDescription:
      "The product data could not be read from the database. Try again, and if the problem continues, check the administrator account permissions.",
  },
  loading: {
    mainCategories: 'Loading main categories…',
    subcategories: 'Loading subcategories…',
    products: 'Loading products…',
  },
} as const;

export const adminDictionary = defineLocaleDictionary<typeof ar>({ ar, en });
export type AdminDictionary = typeof adminDictionary.ar;
