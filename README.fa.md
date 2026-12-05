<p align="center"><a href="https://mrzroot.github.io/faktoryar/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="فاکتوریار — دفتر آفلاین کسب‌وکار، انبارداری و صدور فاکتور شمسی" width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="مجوز MIT" src="https://img.shields.io/github/license/mrzroot/faktoryar?style=flat-square"></a>
  <img alt="TypeScript و React 18" src="https://img.shields.io/badge/TypeScript-React%2018-c27803?style=flat-square">
  <img alt="ذخیره‌سازی آفلاین IndexedDB" src="https://img.shields.io/badge/storage-IndexedDB%20offline-157f4b?style=flat-square">
  <a href="https://github.com/mrzroot/faktoryar/commits"><img alt="آخرین کمیت" src="https://img.shields.io/github/last-commit/mrzroot/faktoryar?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/faktoryar/?lang=fa">سایت و برنامه</a> · <a href="README.md">English README</a> · <a href="LICENSE">مجوز MIT</a></p>

# فاکتوریار (`FaktorYar`)

**مجموعه کامل و آفلاین مدیریت کسب‌وکار، انبار، مشتری، صدور فاکتور چاپی و سود و زیان — مخصوص بازار ایران.** تمام داده‌ها فقط در مرورگر شما (`IndexedDB`) نگهداری می‌شوند.

## امکانات کلیدی
- **میز فاکتور تعاملی** با نمونه‌های فروشگاهی، استودیویی و کارگاهی و محاسبه‌گر واقعی فاکتور.
- **تقویم شمسی (جلالی) و ارقام فارسی** با پشتیبانی کامل از راست‌به‌چپ (RTL) و انگلیسی (LTR).
- **پشتیبانی از ریال و تومان** با محاسبه دقیق تخفیف و مالیات ارزش‌افزوده.
- **مدیریت کالا و انبار:** کسر خودکار موجودی هنگام صدور فاکتور و هشدار کمبود موجودی.
- **صدور پیش‌فاکتور و فاکتور چاپی رسمی** با مشخصات فروشگاه/فریلنسر و خروجی چاپ تمیز (`window.print()`).
- **مدیریت مشتریان، ثبت هزینه‌ها، گزارش سود و زیان ماهانه و خروجی CSV.**
- **کاملاً آفلاین:** ذخیره‌سازی محلی در `IndexedDB` مرورگر به همراه فایل پشتیبان و بازیابی JSON.

## نصب و اجرای محلی
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## امنیت و محدودیت‌ها
- تمام داده‌ها فقط داخل مرورگر خودتان (`IndexedDB`) ذخیره می‌شوند و هیچ سرور خارجی درگیر نیست.
- روی سیستم‌های اشتراکی توصیه می‌شود فایل پشتیبان JSON بگیرید و داده‌های حساس را پاک کنید.
- بازیابی، فایل معتبر نسخهٔ ۱ فاکتوریار را می‌پذیرد و داده‌های فعلی را جایگزین می‌کند؛ داده‌ها ادغام نمی‌شوند. پیش از پاک‌سازی، حذف، بازیابی یا جایگزینی داده‌های موجود با نمونه، تأیید لازم است و می‌توان نسخهٔ پشتیبان فعلی را دانلود کرد.

## مجوز
MIT © محمدرضا زارع (`mrzroot`)
