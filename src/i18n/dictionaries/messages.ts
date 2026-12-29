import { defineLocaleDictionary } from '../types';

const ar = {
  shared: {
    sortOrderWholeNumber: 'أدخل عدداً صحيحاً لترتيب العرض.',
    sortOrderOutOfRange: 'ترتيب العرض خارج النطاق المسموح.',
  },
  images: {
    tooLarge: 'يجب ألا يتجاوز حجم الصورة 5 ميغابايت.',
    unsupportedType: 'اختر صورة بصيغة JPEG أو PNG أو WebP.',
    invalidContent: 'الملف المحدد ليس صورة صالحة بصيغة JPEG أو PNG أو WebP.',
    tooMany: 'يمكن رفع {max} صور كحد أقصى للمنتج.',
    duplicate:
      'تم اختيار الصورة نفسها أكثر من مرة. احذف التكرار وحاول مرة أخرى.',
    invalidSelection:
      'تعذّر التحقق من اختيار الصور. يرجى تحديث الصفحة والمحاولة مرة أخرى.',
    primaryInvalid: 'اختر صورة رئيسية صالحة من صور المنتج.',
  },
  deliveryAreas: {
    latakia: 'اللاذقية وريفها',
    baniyas: 'بانياس',
    tartus: 'طرطوس وريفها',
    'rural-damascus': 'ريف دمشق – منطقة القلمون بالكامل',
    hama: 'حماة وريفها',
    aleppo: 'حلب وريفها',
    homs: 'حمص وريفها',
    quneitra: 'القنيطرة وريفها',
    daraa: 'درعا وريفها',
    idlib: 'إدلب وريفها',
  },
  mainCategory: {
    nameRequired: 'أدخل اسم القسم.',
    nameTooLong: 'يجب ألا يتجاوز اسم القسم {max} حرفاً.',
    imageRequired: 'اختر صورة للقسم.',
  },
  subcategory: {
    mainCategoryRequired: 'اختر قسماً رئيسياً.',
    mainCategoryInvalid: 'اختر قسماً رئيسياً صالحاً.',
    nameRequired: 'أدخل اسم القسم الفرعي.',
    nameTooLong: 'يجب ألا يتجاوز اسم القسم الفرعي {max} حرفاً.',
    imageRequired: 'اختر صورة للقسم الفرعي.',
    nameConflict: 'يوجد بالفعل قسم فرعي بهذا الاسم ضمن هذا القسم الرئيسي.',
    parentMissing:
      'القسم الرئيسي المحدد لم يعد موجوداً. اختر قسماً رئيسياً آخر.',
  },
  product: {
    mainCategoryRequired: 'اختر قسماً رئيسياً.',
    mainCategoryInvalid: 'اختر قسماً رئيسياً صالحاً.',
    subcategoryRequired: 'اختر قسماً فرعياً.',
    subcategoryInvalid: 'اختر قسماً فرعياً صالحاً.',
    nameRequired: 'أدخل اسم المنتج.',
    nameTooLong: 'يجب ألا يتجاوز اسم المنتج {max} حرفاً.',
    priceOnRequest: 'السعر عند الطلب',
    priceNegative: 'لا يمكن أن يكون السعر سالباً.',
    priceInvalid: 'أدخل سعراً صالحاً باستخدام الأرقام والفاصلة العشرية.',
    priceTooManyDecimals: 'يمكن أن يحتوي السعر على منزلتين عشريتين كحد أقصى.',
    priceTooLarge: 'يجب ألا يتجاوز السعر {max}.',
    imageRequired: 'اختر صورة للمنتج.',
    nameConflict: 'يوجد بالفعل منتج بهذا الاسم ضمن هذا القسم الفرعي.',
    mainCategoryMissing:
      'القسم الرئيسي المحدد لم يعد موجوداً. اختر قسماً رئيسياً آخر.',
    subcategoryMissing:
      'القسم الفرعي المحدد لم يعد موجوداً. اختر قسماً فرعياً آخر.',
    subcategoryMismatch:
      'القسم الفرعي المحدد لا ينتمي إلى القسم الرئيسي المحدد.',
  },
  storeProfile: {
    storeNameRequired: 'أدخل اسم المتجر.',
    storeNameTooLong: 'يجب ألا يتجاوز اسم المتجر {max} حرفاً.',
    heroTitleTooLong: 'يجب ألا يتجاوز عنوان الواجهة {max} حرفاً.',
    heroDescriptionTooLong: 'يجب ألا يتجاوز وصف الواجهة {max} حرفاً.',
    imageRequired: 'اختر صورة.',
    whatsappInvalid:
      'أدخل رقم واتساب صالحاً مكوناً من 7 إلى 15 رقماً، مع رمز الدولة.',
    urlComplete: 'أدخل رابط HTTPS كاملاً لرابط {link}.',
    urlHttpsOnly: 'يُسمح بروابط HTTPS فقط.',
    urlAbsoluteHttps: 'أدخل رابط HTTPS مطلقاً وكاملاً لرابط {link}.',
    urlNoCredentials: 'لا يمكن أن تحتوي الروابط على اسم مستخدم أو كلمة مرور.',
    currencyInvalid: 'اختر رمز عملة صالحاً وفق معيار ISO 4217.',
  },
  customer: {
    fullNameRequired: 'أدخل اسمك الكامل.',
    fullNameTooLong: 'يجب ألا يتجاوز الاسم الكامل {max} حرفاً.',
    phoneRequired: 'أدخل رقم هاتفك.',
    phoneTooLong: 'رقم الهاتف طويل جداً.',
    phoneInvalidFormat:
      'أدخل رقم هاتف صالحاً باستخدام الأرقام والتنسيق الهاتفي المعتاد.',
    phoneInvalidInternational:
      'أدخل رقم هاتف دولياً صالحاً مكوناً من 7 إلى 15 رقماً.',
    deliveryAreaRequired: 'اختر منطقة التوصيل.',
    deliveryAreaInvalid: 'اختر منطقة توصيل صالحة.',
    neighborhoodRequired: 'اكتب اسم الحي أو البلدة بالتفصيل.',
    neighborhoodTooLong:
      'يجب ألا يتجاوز اسم الحي أو المنطقة {max} حرفاً.',
    addressTooLong: 'يجب ألا يتجاوز العنوان {max} حرفاً.',
    notesTooLong: 'يجب ألا تتجاوز الملاحظات الإضافية {max} حرفاً.',
    invalidInput: 'يرجى تصحيح الحقول المحددة.',
  },
  cart: {
    unreadable: 'تعذّرت قراءة سلة التسوق. يرجى تحديث الصفحة والمحاولة مرة أخرى.',
    empty: 'سلة التسوق فارغة.',
    tooManyProducts: 'يمكن أن تحتوي سلة التسوق على {max} منتجات مختلفة كحد أقصى.',
    invalidItem:
      'تحتوي سلة التسوق على عنصر غير صالح. يرجى تحديث السلة والمحاولة مرة أخرى.',
    invalidProductReference:
      'تحتوي سلة التسوق على مرجع منتج غير صالح. يرجى تحديث السلة والمحاولة مرة أخرى.',
    duplicateProducts:
      'تحتوي سلة التسوق على منتجات مكررة. يرجى تحديث السلة والمحاولة مرة أخرى.',
    quantityRange:
      'يجب أن تكون كمية كل عنصر عدداً صحيحاً بين {min} و{max}.',
    productListUnreadable: 'تعذّرت قراءة قائمة منتجات السلة.',
    productListTooMany: 'يمكن أن تحتوي السلة على {max} منتجات مختلفة كحد أقصى.',
    productListInvalidReference: 'تحتوي السلة على مرجع منتج غير صالح.',
    productListDuplicate: 'تحتوي السلة على منتجات مكررة.',
  },
  order: {
    storeUnavailable:
      'الطلب عبر واتساب غير متاح حالياً لأن بيانات التواصل الخاصة بالمتجر غير مهيأة. يرجى المحاولة لاحقاً.',
    unavailableProducts:
      'بعض المنتجات في سلتك لم تعد متاحة. عُد إلى سلة التسوق وأزل العناصر غير المتاحة قبل إتمام الطلب.',
    invalidProductData:
      'واحد أو أكثر من منتجات سلتك يحتوي على سعر غير صالح. يرجى العودة إلى السلة والمحاولة مرة أخرى.',
    orderTooLarge:
      'يتجاوز هذا الطلب الحد الأقصى المدعوم. يرجى تقليل الكميات أو إزالة العناصر.',
    messageTooLong:
      'رسالة الطلب طويلة جداً لفتحها في واتساب. يرجى اختصار الملاحظات أو تقليل كميات العناصر والمحاولة مرة أخرى.',
  },
  whatsapp: {
    header: '*طلب جديد - {store}*',
    customerInformation: '*معلومات العميل*',
    name: 'الاسم: {value}',
    phone: 'الهاتف: {value}',
    deliveryArea: 'منطقة التوصيل: {value}',
    neighborhood: 'اسم الحي أو المنطقة: {value}',
    address: 'العنوان: {value}',
    orderDetails: '*تفاصيل الطلب*',
    line: '{index}. {product}',
    quantity: '   الكمية: {value}',
    unitPrice: '   سعر الوحدة: {value}',
    subtotal: '   المجموع الفرعي: {value}',
    priceOnRequest: 'السعر عند الطلب',
    orderTotal: '*إجمالي الطلب: {value}*',
    orderTotalOnRequest: '*إجمالي الطلب: السعر عند الطلب*',
    orderTotalPriced: '*إجمالي العناصر المسعّرة: {value}*',
    orderQuoteNote:
      '*ملاحظة: بعض العناصر بسعر عند الطلب ولم تُضف إلى الإجمالي المسعّر.*',
    notes: 'ملاحظات:\n{value}',
  },
  auth: {
    emailRequired: 'أدخل عنوان بريدك الإلكتروني.',
    emailInvalid: 'أدخل عنوان بريد إلكتروني صالحاً.',
    passwordRequired: 'أدخل كلمة المرور.',
    passwordTooLong: 'كلمة المرور طويلة جداً.',
    passwordTooShort: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
    emailInUse: 'يوجد بالفعل حساب بهذا البريد الإلكتروني.',
    selfGrant: 'لا يمكنك منح صلاحية الإدارة لحسابك الحالي.',
    adminInvalidInput: 'يرجى تصحيح الحقول المحددة.',
    adminCreateFailed:
      'تعذّر إنشاء حساب المسؤول الآن. يرجى المحاولة مرة أخرى.',
    adminNotConfigured:
      'إدارة حسابات المسؤولين غير مهيأة على الخادم. أضف SUPABASE_SERVICE_ROLE_KEY إلى بيئة الخادم ثم أعد المحاولة.',
    genericError: 'تعذّر تسجيل الدخول الآن. يرجى المحاولة بعد قليل.',
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.',
    notAuthorized:
      'هذا الحساب لا يملك صلاحية الإدارة وتم تسجيل خروجه.',
  },
  actions: {
    invalidInput: 'يرجى تصحيح الحقول المحددة.',
    imageUploadFailed:
      'تعذّر رفع الصورة. يرجى التحقق من الملف والمحاولة مرة أخرى.',
    imageCleanupWarning:
      'تعذّر أيضاً حذف الصورة المرفوعة من التخزين وقد تحتاج إلى تنظيف يدوي.',
    newImageCleanupWarning:
      'تعذّر حذف صورة أو أكثر من الصور المرفوعة حديثاً من تخزين Supabase وقد تحتاج إلى تنظيف يدوي.',
    category: {
      saveFailed: 'تعذّر حفظ القسم الآن. يرجى المحاولة مرة أخرى.',
      statusFailed: 'تعذّر تحديث حالة القسم الآن. يرجى المحاولة مرة أخرى.',
      deleteFailed: 'تعذّر حذف القسم الآن. يرجى المحاولة مرة أخرى.',
      notFound: 'هذا القسم لم يعد موجوداً. ربما تم حذفه.',
      notFoundRefresh:
        'هذا القسم لم يعد موجوداً. يرجى تحديث الصفحة لرؤية أحدث قائمة.',
      deleteBlockedCount:
        'لا يمكن حذف هذا القسم لوجود {count} قسم فرعي مرتبط به. يرجى إزالتها أو نقلها أولاً، أو إلغاء تفعيل القسم بدلاً من ذلك.',
      deleteBlocked:
        'لا يمكن حذف هذا القسم لوجود أقسام فرعية مرتبطة به. يرجى إزالتها أو نقلها أولاً، أو إلغاء تفعيل القسم بدلاً من ذلك.',
    },
    subcategory: {
      saveFailed: 'تعذّر حفظ القسم الفرعي الآن. يرجى المحاولة مرة أخرى.',
      statusFailed:
        'تعذّر تحديث حالة القسم الفرعي الآن. يرجى المحاولة مرة أخرى.',
      deleteFailed: 'تعذّر حذف القسم الفرعي الآن. يرجى المحاولة مرة أخرى.',
      notFound: 'هذا القسم الفرعي لم يعد موجوداً. ربما تم حذفه.',
      notFoundRefresh:
        'هذا القسم الفرعي لم يعد موجوداً. يرجى تحديث الصفحة لرؤية أحدث قائمة.',
      deleteBlockedCount:
        'لا يمكن حذف هذا القسم الفرعي لوجود {count} منتج مرتبط به. يرجى إلغاء تفعيل القسم الفرعي بدلاً من ذلك، أو نقل المنتجات أو إزالتها أولاً.',
      deleteBlocked:
        'لا يمكن حذف هذا القسم الفرعي لوجود منتجات مرتبطة به. يرجى إلغاء تفعيل القسم الفرعي بدلاً من ذلك، أو نقل المنتجات أو إزالتها أولاً.',
    },
    product: {
      saveFailed: 'تعذّر حفظ المنتج الآن. يرجى المحاولة مرة أخرى.',
      statusFailed: 'تعذّر تحديث حالة المنتج الآن. يرجى المحاولة مرة أخرى.',
      deleteFailed: 'تعذّر حذف المنتج الآن. يرجى المحاولة مرة أخرى.',
      notFound: 'هذا المنتج لم يعد موجوداً. ربما تم حذفه.',
      notFoundRefresh:
        'هذا المنتج لم يعد موجوداً. يرجى تحديث الصفحة لرؤية أحدث قائمة.',
    },
    storeProfile: {
      saveFailed: 'تعذّر حفظ ملف المتجر الآن. يرجى المحاولة مرة أخرى.',
      notFound:
        'تعذّر تحديث ملف المتجر لأن السجل المخزن مفقود أو غير قابل للوصول. لم يتم حفظ أي تغييرات.',
    },
    cart: {
      loadFailed: 'تعذّر تحميل عناصر سلة التسوق حالياً. يرجى المحاولة مرة أخرى.',
    },
    checkout: {
      submitFailed:
        'تعذّر تجهيز طلب واتساب الآن. يرجى المحاولة بعد قليل.',
    },
  },
} as const;

const en = {
  shared: {
    sortOrderWholeNumber: 'Enter a whole number for sort order.',
    sortOrderOutOfRange: 'Sort order is outside the allowed range.',
  },
  images: {
    tooLarge: 'Image must be 5 MB or smaller.',
    unsupportedType: 'Choose a JPEG, PNG, or WebP image.',
    invalidContent: 'The selected file is not a valid JPEG, PNG, or WebP image.',
    tooMany: 'You can upload up to {max} images per product.',
    duplicate:
      'The same image was selected more than once. Remove duplicates and try again.',
    invalidSelection:
      'The image selection could not be verified. Please refresh the page and try again.',
    primaryInvalid: 'Choose a valid primary image for the product.',
  },
  deliveryAreas: {
    latakia: 'Latakia and its countryside',
    baniyas: 'Baniyas',
    tartus: 'Tartus and its countryside',
    'rural-damascus':
      'Rural Damascus (Rif Dimashq) – the entire Qalamoun region',
    hama: 'Hama and its countryside',
    aleppo: 'Aleppo and its countryside',
    homs: 'Homs and its countryside',
    quneitra: 'Quneitra and its countryside',
    daraa: 'Daraa and its countryside',
    idlib: 'Idlib and its countryside',
  },
  mainCategory: {
    nameRequired: 'Enter a category name.',
    nameTooLong: 'Category name must be {max} characters or fewer.',
    imageRequired: 'Choose a category image.',
  },
  subcategory: {
    mainCategoryRequired: 'Choose a main category.',
    mainCategoryInvalid: 'Choose a valid main category.',
    nameRequired: 'Enter a subcategory name.',
    nameTooLong: 'Subcategory name must be {max} characters or fewer.',
    imageRequired: 'Choose a subcategory image.',
    nameConflict: 'This main category already has a subcategory with that name.',
    parentMissing:
      'The selected main category no longer exists. Choose another main category.',
  },
  product: {
    mainCategoryRequired: 'Choose a main category.',
    mainCategoryInvalid: 'Choose a valid main category.',
    subcategoryRequired: 'Choose a subcategory.',
    subcategoryInvalid: 'Choose a valid subcategory.',
    nameRequired: 'Enter a product name.',
    nameTooLong: 'Product name must be {max} characters or fewer.',
    priceOnRequest: 'Price on request',
    priceNegative: 'Price cannot be negative.',
    priceInvalid: 'Enter a valid price using numbers and a decimal point.',
    priceTooManyDecimals: 'Price can have at most 2 decimal places.',
    priceTooLarge: 'Price must be {max} or less.',
    imageRequired: 'Choose a product image.',
    nameConflict: 'This subcategory already has a product with that name.',
    mainCategoryMissing:
      'The selected main category no longer exists. Choose another main category.',
    subcategoryMissing:
      'The selected subcategory no longer exists. Choose another subcategory.',
    subcategoryMismatch:
      'The selected subcategory does not belong to the selected main category.',
  },
  storeProfile: {
    storeNameRequired: 'Enter a store name.',
    storeNameTooLong: 'Store name must be {max} characters or fewer.',
    heroTitleTooLong: 'Hero title must be {max} characters or fewer.',
    heroDescriptionTooLong: 'Hero description must be {max} characters or fewer.',
    imageRequired: 'Choose an image.',
    whatsappInvalid:
      'Enter a valid WhatsApp number with 7–15 digits, including the country code.',
    urlComplete: 'Enter a complete HTTPS URL for the {link} link.',
    urlHttpsOnly: 'Only HTTPS URLs are allowed.',
    urlAbsoluteHttps: 'Enter a complete absolute HTTPS URL for the {link} link.',
    urlNoCredentials: 'URLs cannot include a username or password.',
    currencyInvalid: 'Choose a valid ISO 4217 currency code.',
  },
  customer: {
    fullNameRequired: 'Enter your full name.',
    fullNameTooLong: 'Full name must be {max} characters or fewer.',
    phoneRequired: 'Enter your phone number.',
    phoneTooLong: 'Phone number is too long.',
    phoneInvalidFormat:
      'Enter a valid phone number using digits and standard phone formatting.',
    phoneInvalidInternational:
      'Enter a valid international phone number with 7 to 15 digits.',
    deliveryAreaRequired: 'Choose a delivery area.',
    deliveryAreaInvalid: 'Choose a valid delivery area.',
    neighborhoodRequired: 'Enter your neighborhood or town.',
    neighborhoodTooLong:
      'Neighborhood / detailed area must be {max} characters or fewer.',
    addressTooLong: 'Address must be {max} characters or fewer.',
    notesTooLong: 'Additional notes must be {max} characters or fewer.',
    invalidInput: 'Please correct the highlighted fields.',
  },
  cart: {
    unreadable:
      'Your cart could not be read. Please refresh and try again.',
    empty: 'Your cart is empty.',
    tooManyProducts:
      'Your cart can contain at most {max} different products.',
    invalidItem:
      'Your cart contains an invalid item. Please refresh your cart and try again.',
    invalidProductReference:
      'Your cart contains an invalid product reference. Please refresh your cart and try again.',
    duplicateProducts:
      'Your cart contains duplicate products. Please refresh your cart and try again.',
    quantityRange:
      'Each cart quantity must be a whole number between {min} and {max}.',
    productListUnreadable: 'The cart product list could not be read.',
    productListTooMany:
      'The cart can contain at most {max} different products.',
    productListInvalidReference:
      'The cart contains an invalid product reference.',
    productListDuplicate: 'The cart contains duplicate products.',
  },
  order: {
    storeUnavailable:
      'Ordering via WhatsApp is currently unavailable because the store contact details are not configured. Please try again later.',
    unavailableProducts:
      'Some products in your cart are no longer available. Return to your cart and remove the unavailable items before checkout.',
    invalidProductData:
      'One or more products in your cart have invalid pricing. Please return to your cart and try again.',
    orderTooLarge:
      'This order exceeds the maximum supported amount. Please reduce quantities or remove items.',
    messageTooLong:
      'Your order message is too long to open in WhatsApp. Please shorten your notes or reduce item quantities and try again.',
  },
  whatsapp: {
    header: '*NEW ORDER - {store}*',
    customerInformation: '*CUSTOMER INFORMATION*',
    name: 'Name: {value}',
    phone: 'Phone: {value}',
    deliveryArea: 'Delivery Area: {value}',
    neighborhood: 'Neighborhood / Detailed Area: {value}',
    address: 'Address: {value}',
    orderDetails: '*ORDER DETAILS*',
    line: '{index}. {product}',
    quantity: '   Quantity: {value}',
    unitPrice: '   Unit Price: {value}',
    subtotal: '   Subtotal: {value}',
    priceOnRequest: 'Price on request',
    orderTotal: '*ORDER TOTAL: {value}*',
    orderTotalOnRequest: '*ORDER TOTAL: Price on request*',
    orderTotalPriced: '*TOTAL FOR PRICED ITEMS: {value}*',
    orderQuoteNote:
      '*Note: Some items are priced on request and are not included in the priced total.*',
    notes: 'Notes:\n{value}',
  },
  auth: {
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordTooLong: 'Password is too long.',
    passwordTooShort: 'Password must be at least 8 characters.',
    emailInUse: 'An account with this email address already exists.',
    selfGrant: 'You cannot grant admin access to your own account.',
    adminInvalidInput: 'Please correct the highlighted fields.',
    adminCreateFailed:
      'We could not create the admin account right now. Please try again.',
    adminNotConfigured:
      'Admin account management is not configured on the server. Add SUPABASE_SERVICE_ROLE_KEY to the server environment and try again.',
    genericError:
      'We could not sign you in right now. Please try again in a moment.',
    invalidCredentials: 'Incorrect email or password. Please try again.',
    notAuthorized:
      'This account does not have admin access and has been signed out.',
  },
  actions: {
    invalidInput: 'Please correct the highlighted fields.',
    imageUploadFailed:
      'The image could not be uploaded. Please check the file and try again.',
    imageCleanupWarning:
      'The uploaded image also could not be removed from Storage and may need manual cleanup.',
    newImageCleanupWarning:
      'One or more newly uploaded images could not be removed from Supabase Storage and may need manual cleanup.',
    category: {
      saveFailed:
        'We could not save the category right now. Please try again.',
      statusFailed:
        'We could not update the category status right now. Please try again.',
      deleteFailed:
        'We could not delete the category right now. Please try again.',
      notFound: 'This category no longer exists. It may have been deleted.',
      notFoundRefresh:
        'This category no longer exists. Refresh the page to see the latest list.',
      deleteBlockedCount:
        'This category cannot be deleted while {count} subcategories still exist. Remove or reassign them first, or deactivate the category instead.',
      deleteBlocked:
        'This category cannot be deleted while subcategories still exist. Remove or reassign them first, or deactivate the category instead.',
    },
    subcategory: {
      saveFailed:
        'We could not save the subcategory right now. Please try again.',
      statusFailed:
        'We could not update the subcategory status right now. Please try again.',
      deleteFailed:
        'We could not delete the subcategory right now. Please try again.',
      notFound: 'This subcategory no longer exists. It may have been deleted.',
      notFoundRefresh:
        'This subcategory no longer exists. Refresh the page to see the latest list.',
      deleteBlockedCount:
        'This subcategory cannot be deleted while {count} products are still associated with it. Deactivate the subcategory instead, or reassign or remove its products first.',
      deleteBlocked:
        'This subcategory cannot be deleted while products are still associated with it. Deactivate the subcategory instead, or reassign or remove its products first.',
    },
    product: {
      saveFailed: 'We could not save the product right now. Please try again.',
      statusFailed:
        'We could not update the product status right now. Please try again.',
      deleteFailed:
        'We could not delete the product right now. Please try again.',
      notFound: 'This product no longer exists. It may have been deleted.',
      notFoundRefresh:
        'This product no longer exists. Refresh the page to see the latest list.',
    },
    storeProfile: {
      saveFailed:
        'We could not save the store profile right now. Please try again.',
      notFound:
        'The store profile could not be updated because the stored record is missing or not accessible. No changes were saved.',
    },
    cart: {
      loadFailed:
        'We could not load your cart items right now. Please try again.',
    },
    checkout: {
      submitFailed:
        'We could not prepare your WhatsApp order right now. Please try again in a moment.',
    },
  },
};

export const messagesDictionary = defineLocaleDictionary<typeof ar>({ ar, en });
export type MessagesDictionary = typeof messagesDictionary.ar;
