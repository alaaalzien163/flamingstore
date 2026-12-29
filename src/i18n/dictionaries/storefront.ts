import { defineLocaleDictionary } from '../types';

const ar = {
  a11y: {
    skipToContent: 'تخطَّ إلى المحتوى الرئيسي',
    mainNavigation: 'التنقل الرئيسي',
    breadcrumbs: 'مسار التنقل',
    openInNewTab: 'يفتح في تبويب جديد',
  },
  metadata: {
    homeTitle: 'FlamingStore | معدات الصيد',
    homeDescription:
      'استكشف معدات الصيد في FlamingStore. تصفّح الأقسام للعثور على القصبات والبكرات والمعدات الأساسية لرحلتك القادمة إلى الماء.',
    categoryMissingTitle: 'القسم غير موجود',
    categoryDescription: 'تصفّح الأقسام الفرعية ضمن {category} في {store}.',
    subcategoryMissingTitle: 'القسم الفرعي غير موجود',
    subcategoryDescription:
      'تصفّح منتجات {subcategory} ضمن {category} في {store}.',
    productMissingTitle: 'المنتج غير موجود',
    productDescription: 'اكتشف {product} في {store}.',
    cartTitle: 'سلة التسوق',
    cartDescription:
      'راجع العناصر الموجودة في سلة تسوق FlamingStore قبل المتابعة إلى إتمام الطلب.',
    checkoutTitle: 'إتمام الطلب',
    checkoutDescription:
      'أدخل بيانات التوصيل وتابع عبر واتساب لإكمال طلبك من FlamingStore.',
  },
  header: {
    homeLinkAria: '{storeName} — الصفحة الرئيسية',
    logoAlt: '{storeName} — الشعار',
    navHome: 'الرئيسية',
    navShop: 'المتجر',
    navContact: 'تواصل معنا',
    cart: 'السلة',
    cartAria: 'سلة التسوق',
    cartAriaWithCount: 'سلة التسوق، {count} عنصر',
  },
  hero: {
    eyebrowTagline: 'معدات الصيد الاحترافية',
    defaultTitle: 'استعد لصيدك القادم',
    defaultDescription:
      'اكتشف بنادق الصيد، والذخائر، وأدوات الصيد، والمعدات الأساسية لكل رحلة. اعثر على التجهيزات المناسبة لرميتك القادمة.',
    browseCategories: 'تصفح الأقسام',
    contactUs: 'تواصل معنا',
    loading: 'جارٍ تحميل الواجهة الرئيسية…',
  },
  welcomeSplash: {
    supporting: 'تجهيزات الصيد والرحلات في مكان واحد',
    headline: 'كل ما تحتاجه لرحلتك يبدأ من هنا',
    description:
      'اكتشف مجموعة مختارة من أسلحة الصيد والذخائر وأحزمة الخراطيش ومستلزمات الصيد والرحلات.',
    cta: 'ادخل إلى المتجر',
    responsibleNotice:
      'يرجى الالتزام بالقوانين المحلية وممارسات الصيد المسؤول.',
    backgroundAlt: 'مشهد طبيعة جبلية وأجواء صيد ورحلات',
  },
  home: {
    eyebrow: 'استكشف المتجر',
    heading: 'تسوّق حسب القسم',
    description:
      'تصفّح الأقسام الرئيسية للعثور على المعدات المناسبة لرحلتك القادمة إلى الماء.',
    emptyTitle: 'لا توجد أقسام بعد',
    emptyDescription:
      'ستظهر أقسام المنتجات هنا بمجرد إضافتها إلى كتالوج المتجر.',
    categoryImageAlt: '{name} — القسم',
  },
  categories: {
    eyebrow: 'القسم',
    description: 'تصفّح الأقسام الفرعية ضمن {name}.',
    subcategoriesHeading: 'الأقسام الفرعية',
    emptyTitle: 'لا توجد أقسام فرعية بعد',
    emptyDescription: 'ستظهر الأقسام الفرعية ضمن {name} هنا قريباً.',
    subcategoryImageAlt: '{name} — القسم الفرعي',
  },
  subcategories: {
    description: 'تصفّح المنتجات ضمن {name}.',
    productsHeading: 'المنتجات',
    emptyTitle: 'لا توجد منتجات بعد',
    emptyDescription: 'ستظهر المنتجات ضمن {name} هنا قريباً.',
    productImageAlt: '{name} — صورة المنتج',
  },
  product: {
    imageAlt: '{name} — صورة المنتج',
    imageAltNumbered: '{name} — صورة {index} من {total}',
    galleryLabel: 'معرض صور المنتج',
    imageCounter: '{current} من {total}',
    previousImageAria: 'عرض الصورة السابقة',
    nextImageAria: 'عرض الصورة التالية',
    showImageAria: 'عرض الصورة {index} من {total} لـ {name}',
    priceOnRequest: 'السعر عند الطلب',
    viewDetailsAria: 'عرض تفاصيل {name}',
    descriptionHeading: 'وصف المنتج',
    addToCartAria: 'إضافة {name} إلى السلة',
    addToCart: 'أضف إلى السلة',
    added: 'تمت إضافة {name} إلى سلة التسوق.',
    incremented: 'تم تحديث الكمية لـ {name}.',
    maxQuantity: 'تم الوصول إلى الحد الأقصى للكمية (99) لهذا العنصر.',
    limitReached: 'يمكنك إضافة حتى 20 منتجاً مختلفاً إلى سلة التسوق.',
    invalidProduct:
      'تعذّرت إضافة هذا المنتج. يرجى تحديث الصفحة والمحاولة مرة أخرى.',
  },
  cart: {
    eyebrow: 'اختياراتك',
    title: 'سلة التسوق',
    description: 'راجع عناصرك وكمياتك قبل المتابعة إلى إتمام الطلب.',
    loading: 'جارٍ تحميل سلة التسوق…',
    emptyTitle: 'سلتك فارغة',
    emptyDescription:
      'تصفّح المتجر وأضف بعض المعدات للبدء. يتم حفظ سلتك في هذا المتصفح لزيارتك القادمة.',
    continueShopping: 'متابعة التسوق',
    loadingPrices: 'جارٍ تحميل الأسعار الحالية والتوفر…',
    errorTitle: 'تعذّر تحميل سلتك',
    errorFallback: 'يرجى المحاولة مرة أخرى.',
    retry: 'حاول مرة أخرى',
    unavailableNotice:
      'بعض العناصر في سلتك لم تعد متاحة. سيتم استبعادها من إتمام الطلب.',
    removeUnavailable: 'إزالة العناصر غير المتاحة',
    unavailableItemTitle: 'منتج غير متاح',
    unavailableItemDescription:
      'هذا العنصر لم يعد متاحاً ولن يُدرج في إتمام الطلب. أزله من سلتك للمتابعة.',
    quantityInCart: 'الكمية في السلة:',
    removeUnavailableAria: 'إزالة المنتج غير المتاح من السلة',
    productImageAlt: '{name} — صورة المنتج',
    priceOnRequest: 'السعر عند الطلب',
    unitPrice: 'سعر الوحدة:',
    quantityGroupAria: 'الكمية لـ {name}',
    decreaseAria: 'تقليل الكمية لـ {name}',
    increaseAria: 'زيادة الكمية لـ {name}',
    removeAria: 'إزالة {name} من السلة',
    remove: 'إزالة',
    lineTooLarge:
      'يتجاوز هذا السطر الحد الأقصى المدعوم للطلب. قلّل الكمية أو أزل العنصر.',
    maxQuantityReached:
      'تم الوصول إلى الحد الأقصى للكمية ({max}) لهذا العنصر.',
    summaryTitle: 'ملخص الطلب',
    availableItems: 'العناصر المتاحة',
    items: 'العناصر',
    onRequestItems: 'عناصر بسعر عند الطلب',
    unavailableExcluded: 'عناصر غير متاحة (مستبعدة)',
    subtotal: 'الإجمالي الفرعي',
    pricedSubtotal: 'إجمالي العناصر المسعّرة',
    quoteItemsNote:
      'تتضمن سلتك عناصر بسعر عند الطلب. تُدرج في طلب واتساب بعبارة «السعر عند الطلب» ولا تُضاف إلى الإجمالي المسعّر.',
    pricingNote:
      'يتم تحميل الأسعار الحالية من المتجر. يتم التحقق من الأسعار والإجماليات النهائية على الخادم عند متابعة الطلب.',
    orderTooLarge:
      'يتجاوز هذا الطلب الحد الأقصى المدعوم. قلّل الكميات أو أزل العناصر.',
    proceedCheckout: 'المتابعة إلى إتمام الطلب',
    clearConfirmGroup: 'تأكيد إفراغ السلة',
    clearConfirmQuestion: 'إزالة جميع العناصر من سلتك؟',
    clearConfirmYes: 'نعم، أفرغ السلة',
    clearCart: 'إفراغ السلة',
  },
  checkout: {
    eyebrow: 'إتمام الطلب',
    title: 'أكمل طلبك',
    description:
      'أدخل بيانات التواصل والتوصيل، ثم تابع عبر واتساب لإتمام طلبك.',
    loading: 'جارٍ تجهيز إتمام الطلب…',
    emptyRedirect: 'سلتك فارغة. جارٍ تحويلك إلى سلة التسوق…',
    goToCart: 'الذهاب إلى السلة',
    loadingPrices: 'جارٍ تحميل الأسعار الحالية والتوفر…',
    errorTitle: 'تعذّر تحميل سلتك',
    errorFallback: 'يرجى المحاولة مرة أخرى.',
    retry: 'حاول مرة أخرى',
    backToCart: 'العودة إلى السلة',
    noAvailableTitle: 'لا توجد عناصر متاحة لإتمام الطلب',
    noAvailableDescription:
      'لا تتوفر حالياً أي من العناصر الموجودة في سلتك. عُد إلى سلة التسوق لمراجعة المنتجات غير المتاحة وإزالتها.',
    unavailableNotice:
      'بعض العناصر في سلتك غير متاحة ولن تُدرج في هذا الطلب.',
    reviewCart: 'مراجعة السلة',
    unavailableProductFallback: 'منتج غير متاح',
    unavailableProductsLabel: 'المنتجات غير المتاحة:',
    errorBackToCartUnavailable: 'العودة إلى السلة لإزالة العناصر غير المتاحة',
    priceOnRequest: 'السعر عند الطلب',
    onRequestItems: 'عناصر بسعر عند الطلب',
    pricedTotal: 'إجمالي العناصر المسعّرة',
    quoteItemsNote:
      'تُدرج العناصر بسعر عند الطلب في طلب واتساب بعبارة «السعر عند الطلب» ولا تُضاف إلى الإجمالي المسعّر.',
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'اسمك الكامل',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: '+49 151 23456789',
    phoneHint:
      'أدخل رمز الدولة. يُقبل التنسيق الدولي القياسي مثل المسافات وعلامة + والشرطات.',
    deliveryAreaLabel: 'منطقة التوصيل',
    deliveryAreaPlaceholder: 'اختر منطقة التوصيل',
    neighborhoodLabel: 'اسم الحي أو المنطقة بالتفصيل',
    neighborhoodPlaceholder: 'اكتب اسم الحي أو البلدة بالتفصيل.',
    addressLabel: 'العنوان',
    optional: '(اختياري)',
    addressPlaceholder: 'الشارع، المبنى، أو تفاصيل التوصيل',
    notesLabel: 'ملاحظات إضافية',
    notesPlaceholder: 'أي تفاصيل أخرى يجب أن يعرفها المتجر عن طلبك',
    pricingError:
      'يتجاوز هذا الطلب الحد الأقصى المدعوم. عُد إلى سلة التسوق لتقليل الكميات أو إزالة العناصر.',
    submitPending: 'جارٍ تجهيز واتساب…',
    submit: 'المتابعة عبر واتساب',
    howItWorksTitle: 'كيف يعمل الطلب عبر واتساب',
    howItWorks1:
      'عند المتابعة، سيُفتح واتساب مع تفاصيل طلبك مكتوبة مسبقاً.',
    howItWorks2Prefix: 'يجب الضغط على ',
    howItWorks2Strong: 'إرسال في واتساب',
    howItWorks2Suffix:
      ' لإرسال طلبك فعلياً. لا يتم إرسال أي شيء بمجرد فتح واتساب.',
    howItWorks3:
      'يتم حفظ سلتك في هذا المتصفح ولا تُفرّغ تلقائياً، لتتمكن من العودة إذا غيّرت رأيك.',
    summaryTitle: 'ملخص الطلب',
    unavailableExcludedNote:
      'العناصر غير المتاحة في سلتك مستبعدة من هذا الطلب.',
    itemSingular: 'عنصر',
    itemPlural: 'عناصر',
    total: 'الإجمالي',
    serverNote:
      'تُحتسب الأسعار والإجماليات من جديد على الخادم عند المتابعة، باستخدام منتجات المتجر وعملته الحالية.',
  },
  footer: {
    contactEyebrow: 'تواصل معنا',
    contactTitle: 'نحن هنا لمساعدتك',
    contactText: 'تواصل مع {storeName} عبر القنوات التالية.',
    contactUnavailableText: 'ستتوفر معلومات التواصل قريباً.',
    contactLoading: 'جارٍ تحميل معلومات التواصل…',
    whatsappLabel: 'WhatsApp',
    whatsappAction: 'راسلنا عبر واتساب',
    instagramLabel: 'Instagram',
    instagramAction: 'تابعنا على إنستغرام',
    facebookLabel: 'Facebook',
    facebookAction: 'زر صفحتنا على فيسبوك',
    opensInNewTab: ' (يفتح في تبويب جديد)',
    noLinks: 'لم تتم إضافة روابط تواصل بعد.',
    logoAlt: '{storeName} — الشعار',
    locationLabel: 'مواقعنا',
    branchOneLabel: 'الفرع الأول',
    branchOneValue: 'دمشق – شارع خالد بن الوليد – مقابل جامع زيد بن ثابت',
    branchTwoLabel: 'الفرع الثاني',
    branchTwoValue:
      'ريف دمشق – طريق المطار – الجسر الثاني – عقربا – بعد دوار الحوامات بـ 50 متر',
    mapAction: 'افتح الموقع على خرائط Google',
  },
  error: {
    storeEyebrow: 'المتجر',
    storeTitle: 'تعذّر تحميل المتجر',
    storeDescription:
      'تعذّر تحميل المتجر حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    categoryEyebrow: 'القسم',
    categoryTitle: 'تعذّر تحميل هذا القسم',
    categoryDescription:
      'تعذّر تحميل هذا القسم حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    subcategoryEyebrow: 'القسم الفرعي',
    subcategoryTitle: 'تعذّر تحميل هذا القسم الفرعي',
    subcategoryDescription:
      'تعذّر تحميل هذا القسم الفرعي حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    productEyebrow: 'المنتج',
    productTitle: 'تعذّر تحميل هذا المنتج',
    productDescription:
      'تعذّر تحميل هذا المنتج حالياً. يرجى التحقق من اتصالك والمحاولة مرة أخرى.',
    reference: 'المرجع:',
    retry: 'حاول مرة أخرى',
    backHome: 'العودة إلى الرئيسية',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    description: 'القسم أو الصفحة التي تبحث عنها غير موجودة أو لم تعد متاحة.',
    backHome: 'العودة إلى الرئيسية',
    browseCategories: 'تصفح الأقسام',
  },
  loading: {
    categories: 'جارٍ تحميل الأقسام…',
    products: 'جارٍ تحميل المنتجات…',
    category: 'جارٍ تحميل القسم…',
    subcategory: 'جارٍ تحميل القسم الفرعي…',
    product: 'جارٍ تحميل المنتج…',
  },
} as const;

const en = {
  a11y: {
    skipToContent: 'Skip to main content',
    mainNavigation: 'Main navigation',
    breadcrumbs: 'Breadcrumb',
    openInNewTab: 'Opens in a new tab',
  },
  metadata: {
    homeTitle: 'FlamingStore | Fishing Gear',
    homeDescription:
      'Explore fishing gear at FlamingStore. Browse categories for rods, reels, tackle, and essential equipment for your next trip on the water.',
    categoryMissingTitle: 'Category not found',
    categoryDescription:
      'Browse the subcategories inside {category} at {store}.',
    subcategoryMissingTitle: 'Subcategory not found',
    subcategoryDescription:
      'Browse {subcategory} products inside {category} at {store}.',
    productMissingTitle: 'Product not found',
    productDescription: 'Discover {product} at {store}.',
    cartTitle: 'Shopping cart',
    cartDescription:
      'Review the items in your FlamingStore cart before continuing to checkout.',
    checkoutTitle: 'Checkout',
    checkoutDescription:
      'Enter your delivery details and continue via WhatsApp to complete your FlamingStore order.',
  },
  header: {
    homeLinkAria: '{storeName} — Home page',
    logoAlt: '{storeName} — Logo',
    navHome: 'Home',
    navShop: 'Shop',
    navContact: 'Contact us',
    cart: 'Cart',
    cartAria: 'Shopping cart',
    cartAriaWithCount: 'Shopping cart, {count} items',
  },
  hero: {
    eyebrowTagline: 'Professional fishing gear',
    defaultTitle: 'Get ready for your next hunt.',
    defaultDescription:
      'Discover hunting rifles, ammunition, hunting tools, and essential gear for every trip. Find the right equipment for your next shot.',
    browseCategories: 'Browse categories',
    contactUs: 'Contact us',
    loading: 'Loading the homepage hero…',
  },
  welcomeSplash: {
    supporting: 'Your hunting and outdoor essentials in one place.',
    headline: 'Everything You Need for Your Next Adventure.',
    description:
      'Explore hunting firearms, ammunition, cartridge belts and essential outdoor equipment.',
    cta: 'Enter Store',
    responsibleNotice:
      'Always follow local laws and responsible hunting practices.',
    backgroundAlt: 'Mountain wilderness and outdoor hunting atmosphere',
  },
  home: {
    eyebrow: 'Explore the store',
    heading: 'Shop by category',
    description:
      'Browse the main categories to find the right gear for your next trip to the water.',
    emptyTitle: 'No categories yet',
    emptyDescription:
      'Product categories will appear here as soon as they are added to the store catalog.',
    categoryImageAlt: '{name} — Category',
  },
  categories: {
    eyebrow: 'Category',
    description: 'Browse the subcategories inside {name}.',
    subcategoriesHeading: 'Subcategories',
    emptyTitle: 'No subcategories yet',
    emptyDescription: 'Subcategories inside {name} will appear here soon.',
    subcategoryImageAlt: '{name} — Subcategory',
  },
  subcategories: {
    description: 'Browse the products inside {name}.',
    productsHeading: 'Products',
    emptyTitle: 'No products yet',
    emptyDescription: 'Products inside {name} will appear here soon.',
    productImageAlt: '{name} — Product image',
  },
  product: {
    imageAlt: '{name} — Product image',
    imageAltNumbered: '{name} — Image {index} of {total}',
    galleryLabel: 'Product image gallery',
    imageCounter: '{current} of {total}',
    previousImageAria: 'Show previous image',
    nextImageAria: 'Show next image',
    showImageAria: 'Show image {index} of {total} for {name}',
    priceOnRequest: 'Price on request',
    viewDetailsAria: 'View details for {name}',
    descriptionHeading: 'Product description',
    addToCartAria: 'Add {name} to cart',
    addToCart: 'Add to cart',
    added: '{name} was added to your cart.',
    incremented: 'Quantity updated for {name}.',
    maxQuantity: 'The maximum quantity (99) for this item has been reached.',
    limitReached: 'You can add up to 20 different products to your cart.',
    invalidProduct:
      'This product could not be added. Please refresh the page and try again.',
  },
  cart: {
    eyebrow: 'Your selection',
    title: 'Shopping cart',
    description: 'Review your items and quantities before continuing to checkout.',
    loading: 'Loading your shopping cart…',
    emptyTitle: 'Your cart is empty',
    emptyDescription:
      'Browse the store and add some gear to get started. Your cart is saved in this browser for your next visit.',
    continueShopping: 'Continue shopping',
    loadingPrices: 'Loading current prices and availability…',
    errorTitle: 'We could not load your cart',
    errorFallback: 'Please try again.',
    retry: 'Try again',
    unavailableNotice:
      'Some items in your cart are no longer available. They will be excluded from checkout.',
    removeUnavailable: 'Remove unavailable items',
    unavailableItemTitle: 'Unavailable product',
    unavailableItemDescription:
      'This item is no longer available and will not be included in checkout. Remove it from your cart to continue.',
    quantityInCart: 'Quantity in cart:',
    removeUnavailableAria: 'Remove unavailable product from cart',
    productImageAlt: '{name} — Product image',
    priceOnRequest: 'Price on request',
    unitPrice: 'Unit price:',
    quantityGroupAria: 'Quantity for {name}',
    decreaseAria: 'Decrease quantity for {name}',
    increaseAria: 'Increase quantity for {name}',
    removeAria: 'Remove {name} from cart',
    remove: 'Remove',
    lineTooLarge:
      'This line exceeds the maximum supported order amount. Reduce the quantity or remove the item.',
    maxQuantityReached:
      'The maximum quantity ({max}) for this item has been reached.',
    summaryTitle: 'Order summary',
    availableItems: 'Available items',
    items: 'Items',
    onRequestItems: 'Items priced on request',
    unavailableExcluded: 'Unavailable items (excluded)',
    subtotal: 'Subtotal',
    pricedSubtotal: 'Subtotal for priced items',
    quoteItemsNote:
      'Your cart includes items priced on request. They appear in the WhatsApp order as “Price on request” and are not added to the priced subtotal.',
    pricingNote:
      'Current prices are loaded from the store. Final prices and totals are validated on the server when you continue to checkout.',
    orderTooLarge:
      'This order exceeds the maximum supported amount. Reduce quantities or remove items.',
    proceedCheckout: 'Continue to checkout',
    clearConfirmGroup: 'Confirm clearing the cart',
    clearConfirmQuestion: 'Remove all items from your cart?',
    clearConfirmYes: 'Yes, clear the cart',
    clearCart: 'Clear cart',
  },
  checkout: {
    eyebrow: 'Checkout',
    title: 'Complete your order',
    description:
      'Enter your contact and delivery details, then continue via WhatsApp to complete your order.',
    loading: 'Preparing checkout…',
    emptyRedirect: 'Your cart is empty. Redirecting you to the shopping cart…',
    goToCart: 'Go to cart',
    loadingPrices: 'Loading current prices and availability…',
    errorTitle: 'We could not load your cart',
    errorFallback: 'Please try again.',
    retry: 'Try again',
    backToCart: 'Back to cart',
    noAvailableTitle: 'No items are available for checkout',
    noAvailableDescription:
      'None of the items currently in your cart are available. Return to the shopping cart to review and remove unavailable products.',
    unavailableNotice:
      'Some items in your cart are unavailable and will not be included in this order.',
    reviewCart: 'Review cart',
    unavailableProductFallback: 'Unavailable product',
    unavailableProductsLabel: 'Unavailable products:',
    errorBackToCartUnavailable: 'Back to cart to remove unavailable items',
    priceOnRequest: 'Price on request',
    onRequestItems: 'Items priced on request',
    pricedTotal: 'Total for priced items',
    quoteItemsNote:
      'Items priced on request are included in your WhatsApp order as “Price on request” and are not added to the priced total.',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'Your full name',
    phoneLabel: 'Phone number',
    phonePlaceholder: '+49 151 23456789',
    phoneHint:
      'Include your country code. Standard international formatting such as spaces, +, and hyphens is accepted.',
    deliveryAreaLabel: 'Delivery Area',
    deliveryAreaPlaceholder: 'Select a delivery area',
    neighborhoodLabel: 'Neighborhood / Detailed Area',
    neighborhoodPlaceholder: 'Enter your neighborhood or town.',
    addressLabel: 'Address',
    optional: '(optional)',
    addressPlaceholder: 'Street, building, or delivery details',
    notesLabel: 'Additional notes',
    notesPlaceholder: 'Anything else the store should know about your order',
    pricingError:
      'This order exceeds the maximum supported amount. Return to the cart to reduce quantities or remove items.',
    submitPending: 'Preparing WhatsApp…',
    submit: 'Continue via WhatsApp',
    howItWorksTitle: 'How WhatsApp ordering works',
    howItWorks1:
      'When you continue, WhatsApp opens with your order details pre-written.',
    howItWorks2Prefix: 'You must press ',
    howItWorks2Strong: 'Send in WhatsApp',
    howItWorks2Suffix:
      ' to actually send your order. Nothing is sent just by opening WhatsApp.',
    howItWorks3:
      'Your cart is saved in this browser and is not cleared automatically, so you can come back if you change your mind.',
    summaryTitle: 'Order summary',
    unavailableExcludedNote:
      'Unavailable items in your cart are excluded from this order.',
    itemSingular: 'item',
    itemPlural: 'items',
    total: 'Total',
    serverNote:
      'Prices and totals are recalculated on the server when you continue, using the store products and current currency.',
  },
  footer: {
    contactEyebrow: 'Contact us',
    contactTitle: 'We are here to help',
    contactText: 'Get in touch with {storeName} through the channels below.',
    contactUnavailableText: 'Contact information will be available soon.',
    contactLoading: 'Loading contact information…',
    whatsappLabel: 'WhatsApp',
    whatsappAction: 'Message us on WhatsApp',
    instagramLabel: 'Instagram',
    instagramAction: 'Follow us on Instagram',
    facebookLabel: 'Facebook',
    facebookAction: 'Visit our Facebook page',
    opensInNewTab: ' (opens in a new tab)',
    noLinks: 'No contact links have been added yet.',
    logoAlt: '{storeName} — Logo',
    locationLabel: 'Our locations',
    branchOneLabel: 'Branch 1',
    branchOneValue:
      'Damascus – Khaled Ibn Al-Walid Street, opposite Zaid Ibn Thabit Mosque',
    branchTwoLabel: 'Branch 2',
    branchTwoValue:
      'Rural Damascus – Airport Road, Second Bridge, Aqraba, 50 m after Al-Hawamat Roundabout',
    mapAction: 'Open location in Google Maps',
  },
  error: {
    storeEyebrow: 'Store',
    storeTitle: 'We could not load the store',
    storeDescription:
      'The store could not be loaded right now. Please check your connection and try again.',
    categoryEyebrow: 'Category',
    categoryTitle: 'We could not load this category',
    categoryDescription:
      'This category could not be loaded right now. Please check your connection and try again.',
    subcategoryEyebrow: 'Subcategory',
    subcategoryTitle: 'We could not load this subcategory',
    subcategoryDescription:
      'This subcategory could not be loaded right now. Please check your connection and try again.',
    productEyebrow: 'Product',
    productTitle: 'We could not load this product',
    productDescription:
      'This product could not be loaded right now. Please check your connection and try again.',
    reference: 'Reference:',
    retry: 'Try again',
    backHome: 'Back to home',
  },
  notFound: {
    title: 'Page not found',
    description:
      'The category or page you are looking for does not exist or is no longer available.',
    backHome: 'Back to home',
    browseCategories: 'Browse categories',
  },
  loading: {
    categories: 'Loading categories…',
    products: 'Loading products…',
    category: 'Loading category…',
    subcategory: 'Loading subcategory…',
    product: 'Loading product…',
  },
} as const;

export const storefrontDictionary = defineLocaleDictionary<typeof ar>({
  ar,
  en,
});
export type StorefrontDictionary = typeof storefrontDictionary.ar;
