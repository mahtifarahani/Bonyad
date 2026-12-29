// The words people use when they look for a part, for the search of both MCP servers.

/**
 * Words that mean the same in a search, one group per line: English, Persian and Persian in Latin
 * letters (Finglish). The search reads every word of a group as its first entry, so one synonym
 * (`user image`) also answers «عکس کاربر», "profile pic" and "aks karbar". A word is in one group
 * only. Keep apart what a panel keeps apart: `tag` and `label`, `time` and `date`.
 */
export const SAME_WORDS = `
choose, choice, chooser, pick, picker, select, selector, selected, selection, انتخاب, گزینش, entekhab
option, گزینه, gozine
search, find, lookup, جستجو, جست و جو, سرچ, پیدا, یافتن, jostojo
filter, facet, فیلتر
sort, sorting, order by, مرتب, مرتب سازی, سورت, moratab, moratab sazi
reorder, rearrange, change order, جابجا, جابه جا, جابجایی, جابه جایی, تغییر ترتیب
drag, drop, drag and drop, drag drop, بکشه, بندازه, بکشد, draggable, dnd, کشیدن, بکش, درگ, دراگ, درگ اند دراپ, رها کردن
date, تاریخ, tarikh
time, hour, clock, ساعت, زمان, saat, zaman
timer, countdown, count down, stopwatch, تایمر, شمارش معکوس, ثانیه شمار
timerange, time range, from time to time, start time and end time, از ساعت تا ساعت, ساعت شروع و پایان, saat shoro va payan
minute, دقیقه, daghighe
day, روز, rooz, ruz
weekday, week day, day of week, days of the week, روز هفته, روزهای هفته
week, weekly, هفته, هفتگی, hafte, haftegi
month, monthly, ماه, ماهانه, mah, mahane
birthday, birth date, date of birth, birthdate, dob, تاریخ تولد, تولد, tarikh tavalod, tavalod
calendar, تقویم, taghvim, taqvim
jalali, shamsi, solar hijri, persian calendar, شمسی, جلالی, هجری
gregorian, میلادی, miladi
daterange, date range, date to date, from date to date, from date until date, from date till date, date from to, from date to, between two dates, two dates, start and end date, start date and end date, start end date, date interval, date period, از تاریخ تا تاریخ, تاریخ از تا, بین دو تاریخ, دو تاریخ, تاریخ شروع و پایان, بازه زمانی, بازه تاریخ, بازه تاریخی, محدوده تاریخ, az tarikh ta tarikh, baze zamani, baze tarikh
range, period, interval, from to, بازه, محدوده, دوره, از تا, baze
number, numeric, digit, رقمی, raghami, شماره, عدد, رقم, ارقام, اعداد, عددی, adad, shomare
quantity, count, qty, how many, تعداد, مقدار, tedad
plusminus, plus minus, plus and minus, plus or minus, increment decrement, increase decrease, increment and decrement, increase and decrease, کم و زیاد, کم یا زیاد, زیاد و کم, کم زیاد, کم و زیاد کردن, افزایش و کاهش, افزایش کاهش, مثبت و منفی, مثبت منفی, بعلاوه و منها, به علاوه و منها, kam o ziad, kam ziad, kam va ziad
money, price, amount, cost, fee, salary, پول, مبلغ, قیمت, هزینه, بها, پولی, mablagh, gheymat, qeymat, ghimat, hazine, pool
currency, ارز, واحد پول, arz, vahed pool
toman, rial, تومان, تومانی, ریال, ریالی, tooman
percent, percentage, درصد, darsad
status, state, stage, وضعیت, vaziat, vaziyat
darkmode, dark mode, night mode, حالت تاریک, حالت تیره, حالت شب, تم تاریک, تم تیره, dark theme, halat shab, halat tarik, tem tarik
mode, حالت, halat
message, پیام, پیغام, payam
notification, notify, اعلان, نوتیفیکیشن, نوتیف, اطلاع رسانی, elan, notif
toast, snackbar, flash message, توست
success, successful, موفقیت, موفق, موفقیت آمیز, movafagh, movafaghiat
error, failure, failed, خطا, ارور, اشتباه, khata
warning, caution, هشدار, اخطار, hoshdar, warn
validation, validate, اعتبارسنجی, اعتبار سنجی, etebar sanji
image, photo, picture, pic, img, عکس, تصویر, تصاویر, aks, ax, tasvir
gallery, album, گالری, آلبوم
disappear, goes away, go away, vanish, fade out, محو شدن, محو
paid, پرداخت شده, pardakht shode
payment, pay, پرداخت, pardakht
method, روش, ravesh
header, هدر, سربرگ
recorder, record audio, sound recorder, voice recorder, ضبط صدا
videocall, video call, video chat, تماس تصویری
video, clip, ویدیو, ویدئو, فیلم
user, person, people, member, کاربر, کاربری, شخص, فرد, افراد, عضو, اعضا, karbar
profile, پروفایل, نمایه
account, حساب, حساب کاربری, اکانت, hesab
file, document, doc, فایل, سند, fayl
attachment, attach, پیوست, ضمیمه, peyvast
upload, uploader, آپلود, اپلود, بارگزاری, uplod
download, دانلود
delete, remove, trash, erase, حذف, پاک, hazf, pak
confirm, confirmation, approve, are you sure, ask before, ask first, تایید, تائید, مطمئن, آیا مطمئن هستید, taeed, taid, tayid
reject, decline, refuse, رد کردن, رد درخواست
save, submit, send form, ذخیره, ثبت, zakhire, sabt
yesno, yes no, yes or no, بله یا خیر, بله خیر, بله و خیر
cancel, لغو, انصراف, laghv
long, large, big, طولانی, بلند, بزرگ, tulani, toolani, boland
short, small, کوتاه, کوچک, kootah
cut, truncate, truncation, ellipsis, cut off, line clamp, shorten, trim, بریدن, بریده, کوتاه کردن, کوتاه شدن, بریده شدن, boridan, kootah kardan
text, متن, matn, نوشته
write, نوشتن, بنویس, neveshtan
type, تایپ, تایپی
singleline, single line, one line, تک خطی, یک خطی
reason, cause, دلیل, علت, dalil, elat
discount, تخفیف, takhfif
multiline, multi line, multiple lines, several lines, many lines, more than one line, چند خطی, چند خط, چند سطر, چند سطری, chand khati
oneof, یکی رو, یکی را, yeki ro, one of, only one, just one, one from, یکی از, فقط یکی, فقط یه دونه, یکیش رو, یکیشو, yeki az, faghat yeki, yekisho
multi, چندتاشو, چندتاشون, چندتاش, چند تاش, چند تاشو, چند مورد, chandtasho, chand tasho, multiple, several, many, more than one, چند, چندتایی, چندتا, چند تا, چندگانه, چندین, chand, chandta
red, قرمز, ghermez, germez
green, سبز, sabz
blue, آبی, abi
yellow, زرد, zard
color, colour, coloured, colored, رنگ, رنگی, rang, rangi
theme, skin, تم, پوسته
dark, night, تاریک, تیره, شب, tarik
light, روشن
onoff, on off, on and off, on or off, turn on off, turn on and off, turn on or off, enable disable, enable or disable, enabled disabled, active inactive, activate deactivate, روشن خاموش, خاموش روشن, روشن و خاموش, خاموش و روشن, روشن یا خاموش, فعال غیرفعال, فعال و غیرفعال, فعال یا غیرفعال, فعال غیر فعال, فعال و غیر فعال, فعال یا غیر فعال, roshan khamosh, khamosh roshan, roshan khamoosh, roshan o khamosh, faal gheyre faal
switch, سوییچ, سوئیچ, سویچ
toggle, تاگل
change, switch between, change between, toggle between, تغییر, عوض, taghir, taghyir, avaz
form, فرم
field, فیلد, کادر
input, textbox, text box, ورودی, وارد کردن, vorodi, voroudi
button, btn, دکمه, دگمه, dokme, dokmeh
link, hyperlink, لینک, پیوند
step, مرحله, مراحل, گام, قدم, marhale
stepbystep, step by step, multi step, multistep, multiple steps, several steps, wizard, چند مرحله, چند مرحله ای, چندمرحله ای, چندمرحله, مرحله ای, مرحله به مرحله, گام به گام, مرحله مرحله, قدم به قدم, ویزارد, chand marhale, chand marhale i, marhale be marhale, gam be gam
today, امروز, emrooz
star, ستاره, setare
rating, rate, score, امتیاز, امتیازدهی, امتیاز دهی, رتبه, نمره, emtiaz
review, نقد, بررسی
chart, graph, plot, diagram, نمودار, چارت, گراف, nemudar, nemoodar
statistic, stat, metric, kpi, آمار, آماری, شاخص, amar
report, گزارش, گزارش گیری, gozaresh
dashboard, داشبورد, پیشخوان, dashbord
page, screen, صفحه, safhe
pagination, paging, pager, page numbers, page number, numbered page, page navigation, صفحه بندی, شماره صفحه, شماره صفحات, safhe bandi, safhebandi
nextprevious, next, previous, prev, بعدی, قبلی, badi, ghabli, next page, previous page, صفحه بعد, صفحه بعدی, صفحه قبل, صفحه قبلی, بعد و قبل, قبل و بعد, next previous, next and previous, prev next, previous next, previous and next, next prev, next or previous, بعدی قبلی, قبلی بعدی, بعدی و قبلی, قبلی و بعدی, badi ghabli, ghabli badi
loading, load, loader, wait, waiting, busy, لودینگ, بارگذاری, در حال بارگذاری, بارگیری, در حال بارگیری, انتظار, صبر, bargozari
placeholder, جای خالی, جانگهدار
empty, yet, هیچ, blank, no data, no result, no item, nothing, nothing found, nothing here, no record, zero results, خالی, داده ای نیست, دیتایی نیست, موردی نیست, چیزی نیست, موردی یافت نشد, چیزی پیدا نشد, چیزی یافت نشد, نتیجه ای نیست, نتیجه ای یافت نشد, هیچ موردی, هیچ نتیجه ای, پیدا نشد, یافت نشد, بدون نتیجه, بدون داده, وجود ندارد, هنوز چیزی, khali
notfound, not found page, page not found, not found, 404, صفحه پیدا نشد, صفحه یافت نشد
timeline, time line, خط زمانی, خط زمان, تایم لاین, khat zamani
event, رویداد, roydad, اتفاق, رخداد
history, activity, log, تاریخچه, سابقه, سوابق, فعالیت, لاگ, tarikhche
tag, chip, pill, تگ, برچسب, barchasb
label, عنوان فیلد, لیبل
badge, بج, نشان
title, heading, عنوان, تیتر, onvan
category, دسته, دسته بندی, daste, dastebandi, daste bandi
tree, nested, hierarchy, hierarchical, درخت, درختی, تودرتو, تو در تو, سلسله مراتب, سلسله مراتبی, derakht, derakhti
orgchart, org chart, organization chart, organizational chart, organisation chart, چارت سازمانی, نمودار سازمانی, درخت سازمانی, ساختار سازمانی
admin, administrator, manager, ادمین, مدیر, مدیرا, modir
only, just, فقط, تنها, faghat
restrict, limit, block, prevent access, محدود, محدود کردن, mahdood, mahdud
see, ببینه, ببینن, ببینند, ببیند, نبینه, نبینن, دیدن, bebine, bebinan
login, log in, logged in, signin, sign in, ورود, لاگین, vorood, vorud
logout, log out, signout, sign out, خروج از حساب, خروج از سیستم, خروج کاربر, لاگ اوت
register, signup, sign up, registration, ثبت نام, عضویت, sabt nam
password, passcode, secret, رمز, رمز عبور, کلمه عبور, گذرواژه, پسورد, ramz, ramz obur, ramz oboor
otp, one time code, one time password, one time, onetime, single use code, sms code, verification code, confirmation code, pin code, 2fa, two factor, activation code, کد یکبار مصرف, کد یک بار مصرف, رمز یکبار مصرف, رمز یک بار مصرف, یکبار مصرف, یک بار مصرف, رمز پویا, کد تایید, کد پیامکی, کد فعال سازی, کد فعالسازی, code taeed, code taid, kod taeed, ramz poya, yekbar masraf
code, کد, kod
phone, mobile, cellphone, smartphone, موبایل, گوشی, تلفن همراه, گوشی موبایل, mobail, gooshi
cardnumber, card number, credit card, debit card, bank card, شماره کارت, کارت بانکی, shomare kart
phonenumber, phone number, mobile number, tel, telephone, telephone number, telefon, شماره تلفن, شماره موبایل, شماره همراه, شماره تماس, تلفن, shomare mobile, shomare telefon, shomare tamas
order, سفارش, sefaresh
product, goods, محصول, کالا, mahsool, mahsul, kala
sale, sales, فروش, foroosh, forosh
employee, staff, کارمند, پرسنل, karmand
email, ایمیل, imeyl
keyboard, صفحه کلید, کیبورد
shortcut, hotkey, hot key, keyboard shortcut, shortcut key, key combination, میانبر, میان بر, کلید میانبر, کلیدهای میانبر, میانبر کیبورد, کلید ترکیبی, mianbor, miyanbor
keyword, key word, کلیدواژه, کلمه کلیدی, کلمات کلیدی, kalamat kelidi
key, کلید, kelid
side, کنار, کناری, بغل, بغلی, kenar, kenari
slideover, slide over, slide out panel, flyout, fly out, پنل کشویی, کشوی کناری, کشویی کناری, کشوی بغل, kesho kenari, keshoyi kenari, panel keshoyi
slide, sliding, slide in, slide out, کشو, kesho
sidebar, side bar, side navigation, side nav, side menu, سایدبار, ساید بار, منوی کناری, نوار کناری, منوی بغل, menu kenari
panel, pane, پنل
second, دوم, dovom
vertical, عمودی, amoodi
workspace, فضای کاری, ورک اسپیس, ورک‌اسپیس, fazaye kari
project, پروژه, proje, poroje
branch, شعبه, shobe, shobeh
tenant, organization, organisation, org, سازمان, sazman
dialog, modal, popup, pop up, window, popup window, پنجره بازشو, دیالوگ, مودال, پاپ آپ, پاپاپ, پنجره, panjere
tooltip, tool tip, تولتیپ, تول تیپ
help, hint, explain, explanation, راهنما, راهنمایی, کمک, توضیح, توضیحات, rahnama
hover, mouse over, mouseover, mouse, هاور, موس, ماوس, نشانگر موس
rightclick, right click, long press, راست کلیک, کلیک راست, rast click, click rast
progress, پیشرفت, pishraft
language, lang, زبان, zaban, german, french, spanish, turkish, arabic, آلمانی, فرانسوی, ترکی, عربی
translation, translate, i18n, l10n, internationalization, localization, localisation, multilingual, multi language, bilingual, ترجمه, دوزبانه, دو زبانه, چندزبانه, چند زبانه, محلی سازی, tarjome
direction, rtl, ltr, right to left, left to right, راست چین, چپ چین, راست به چپ, چپ به راست, جهت, rast chin
permission, who can see, who can access, who can open, who can view, who may, which users, who is allowed, کی ببینه, access, authorization, rbac, acl, دسترسی, مجوز, اجازه, dastresi
role, نقش, naghsh
table, data table, datatable, data grid, datagrid, جدول, jadval
grid, گرید, شبکه ای
list, لیست, فهرست, fehrest
row, ردیف, سطر, radif, satr
column, ستون, soton, sotoon, sotun
cell, سلول, خانه جدول
expand, expandable, collapse, collapsible, fold, foldable, unfold, show more, read more, see more, disclosure, open and close, open close, opens and closes, open and closed, باز و بسته, باز بسته, باز و بسته شونده, باز و بسته شدن, بازشو, باز شونده, بازشونده, جمع شونده, نمایش بیشتر, باز شدن, باز شو, baz o baste, baz va baste, baz shavande, bazshavande, bazsho
accordion, آکاردئون, آکاردئونی, اکاردئون, آکاردیون, akordeon
faq, سوالات پرتکرار, سوالات رایج, frequently asked questions, frequently asked, questions and answers, سوالات متداول, سوال متداول, پرسش های متداول, پرسش و پاسخ, سوال و جواب, soalat motadavel
question, سوال, سوالات, پرسش, soal
export, download as file, خروجی, خروجی گرفتن, اکسپورت, khoroji
import, ایمپورت, وارد کردن فایل, درون ریزی
csv, excel, xlsx, xls, spreadsheet, اکسل, صفحه گسترده, eksel
print, printable, چاپ, پرینت, chap
pdf, پی دی اف
edit, editable, ویرایش, ادیت, قابل ویرایش, virayesh
inline, in place, در جا, درجا
create, add, new, ایجاد, ساخت, ساختن, افزودن, اضافه, جدید, ezafe, jadid, sakht
footer, پاورقی, فوتر, پایین جدول
total, sum, subtotal, grand total, جمع, جمع کل, مجموع, jam, jame kol, majmoo
summary, خلاصه, kholase
pin, pinned, sticky, frozen, freeze, fixed, چسبان, چسبنده, سنجاق, ثابت, قفل, chasban, sabet
url, address bar, query string, search params, query params, query parameter, آدرس صفحه, آدرس مرورگر, نوار آدرس, یو آر ال
address, آدرس, نشانی
lose, losing, lost, از دست رفتن, از دست بره, از دست دادن, پریدن, بپره, az dast raftan
fill, filled, پر کردن, پر شده, پر کرده, por kardan
leave, exit, navigate away, میره بیرون, بره بیرون, بیرون رفتن, بیرون بره, walk away, close tab, birun raftan, خروج, ترک, خارج, خارج شدن, khoroj
unsaved, half filled, half finished, half completed, half done, partly filled, incomplete, unfinished, not finished, not been saved, not complete, not completed, نیمه کاره, نیمه تمام, نصفه, نصفه کاره, نصفه نیمه, ناقص, nesfe, nime kare, not saved, dirty, unsaved changes, ذخیره نشده, ذخیره نکرده, تغییرات ذخیره نشده, zakhire nashode
server, backend, back end, سرور, بک اند, بکند
bulk, batch, mass, گروهی, دسته جمعی, goroohi, gorohi, dastejami
action, operation, عملیات, عمل, اکشن, amaliat
group, گروه, گروه بندی, goroh
threedots, three dots, 3 dots, more menu, kebab, kebab menu, more actions, more options, meatball menu, ellipsis menu, سه نقطه, سه نقطه ای, منوی بیشتر, se noghte, 3 noghte, 3 نقطه, ۳ نقطه
menu, منو, منوی, meno
dropdown, drop down, منوی بازشو, دراپ داون
dropdownlist, dropdown list, drop down list, لیست کشویی, لیست بازشو, انتخاب کشویی, list keshoyi, کشویی, کشوئی, keshoyi, keshoee, keshooyi, keshouyi
command, دستور, فرمان, dastoor, dastur
commandpalette, command palette, command menu, command bar, command k, cmd k, ctrl k, cmdk, spotlight, quick search, global search, پالت دستور, پالت دستورات, پالت فرمان, جستجوی سراسری, جستجوی سریع, palet dastoor
palette, swatch, پالت
suggestion, suggest, autosuggest, پیشنهاد, پیشنهادی, pishnahad
crop, cropper, برش, کراپ, boresh
bar, strip, نوار, navar
bottom, پایین, پایینی, paeen, payin
top, بالا, بالایی, bala
navigation, nav, navigate, ناوبری, ناوبار
breadcrumb, bread crumb, trail, where am i, مسیر راهنما, نشانه مسیر, مسیر صفحه, بردکرامب, masir safhe
tab, tabbed, تب, زبانه, zabane
separator, divider, جداکننده, جدا کننده, خط جدا کننده, خط جداکننده, joda konande
copy, clipboard, کپی
bell, notification bell, notification center, notification centre, notification list, زنگوله, زنگ اعلان, مرکز اعلان, zangoole, zangole
customer, مشتری, moshtari
card, کارت, kart
map, نقشه, naghshe
location, موقعیت, لوکیشن, مکان
comment, نظر, نظرات, دیدگاه, کامنت, nazar
chat, messenger, conversation, چت, گفتگو, گفت و گو
board, برد, بورد, تخته
kanban, کانبان, کان بان, trello
scroll, scrollable, scrollbar, اسکرول
infinite, endless, بی نهایت, بینهایت
virtual, virtualized, virtualization, مجازی سازی
resize, resizable, تغییر اندازه, تغییر سایز, تغییر عرض, taghir andaze
show, shown, display, visible, visibility, نمایش, نشان دادن, نمایش دادن, namayesh
hide, hidden, مخفی, پنهان, makhfi, penhan
view, نما, نمای
checkbox, check box, tick, checkmark, چک باکس, تیک, tik
radio, radio button, رادیو, دکمه رادیویی, رادیویی
slider, اسلایدر, لغزنده, eslayder
slideshow, slide show, carousel, اسلایدشو, اسلاید شو, کاروسل
icon, آیکون, آیکن
inwords, in words, spelled out, به حروف, be horof
schedule, scheduler, scheduling, agenda, زمان بندی, زمانبندی, برنامه, barname
queue, inbox, کارتابل, صف, صندوق ورودی, kartabl
approval, تایید درخواست
settings, setting, preference, configuration, تنظیمات, تنظیم, پیکربندی, tanzimat
detail, جزئیات, جزییات, joziat
masterdetail, master detail, list and detail, list with detail, split view, two pane, لیست و جزئیات, لیست و جزییات, دو ستونه, دوستونه, do sotone
responsive, واکنش گرا, ریسپانسیو
mock, fake, dummy, ساختگی, آزمایشی, فیک
api, وب سرویس
route, router, routing, روت, مسیر, مسیریابی
assistant, ai, chatbot, copilot, دستیار, هوش مصنوعی, دستیار هوشمند
draft, پیش نویس
autosave, auto save, ذخیره خودکار
autocomplete, auto complete, typeahead, type ahead, تکمیل خودکار, تکمیل اتوماتیک
country, کشور, keshvar
city, شهر, استان, province
free, آزاد
dependent, depends on, cascading, conditional, وابسته, شرطی, vabaste
repeat, repeatable, تکراری, تکرارشونده, تکرار شونده, tekrari
array, آرایه
dynamic, پویا, variable, متغیر, varying, changing number, any number, variable number, unlimited, هر تعداد, هر چند تا, as many as, tedad motaghayer
addmore, add more, add another, one more, add extra, یکی دیگه اضافه, اضافه تر
invoice, bill, receipt, فاکتور, صورتحساب, صورت حساب, faktor, factor
taken, already taken, already exists, already used, duplicate, تکراری است, تکراری باشه, قبلا ثبت شده
thousand, هزار, هزاران, هزارتا, hezar, hezaran
split, تقسیم
request, درخواست, darkhast
folder, پوشه, pooshe
signature, امضا, emza
barcode, qr, qr code, بارکد, کیو آر
quota, capacity, ظرفیت, سهمیه, zarfiat
stock, inventory, موجودی, انبار
gauge, meter, گیج
trace, tracing, ردیابی
mention, منشن, اشاره به, at sign
fullscreen, full screen, full width, تمام صفحه, تمام عرض
main, primary, اصلی, asli
name, نام, اسم, esm
refresh, reload, رفرش, تازه سازی, بروزرسانی
manage, management, مدیریت, modiriat
first, اول, اولین, aval
unread, خوانده نشده, نخوانده
last, recent, آخرین, اخیر
brand, برند, logo, لوگو
between, بین, beyn
open, باز, baz
close, بسته, بستن, baste
always, همیشه, hamishe
`

/** Words that say nothing about which part someone needs, in both languages. */
export const STOP_WORDS =
  'a an the and or of for to in on with by is are be was it its this that these those component components element widget control ui use used using want wanted need needs i we you my our your me from as at into onto which can could should would will like some any all each every per when while before after during if then than so do does did done get gets give have has having there here how what where one ones other under over about without within let lets allow allows please something thing things way via make ' +
  'e ye ha haye va ya ro ra ba be az ke too betoone betune bezane bezan tu baraye vase dar yek yeki mikham mikhaham khastam kardan kon shodan shode mishe beshe hast ast har ' +
  'و به با از در برای که را این آن یا می ها های ای ی یی اش هایی رو تو توی داخل درون زیر هنگام موقع وقتی بعد قبل پس کردن کرد کند کنه کنم کن کنیم کنید کنند شدن شده شود شد بشه بشود میشه میشود شونده دادن داده دهد بده داشتن دارد داشته داره دارای باشد باشه بودن است هست هستند یک یه یکی هر همه هم اگر چه چی چطور چگونه میخوام میخواهم میخواهیم خواهم خوام لازم نیاز دارم داریم بزنه بزند بزن بتونه بتونن بتواند بتوانند نتونه نتونن بشه این‌ها کامپوننت المان ویجت برا واسه تا'

/**
 * What people call a component, or what they need it for, `|`-separated. `SAME_WORDS` already
 * covers the other language and the usual synonyms of each word, in any word order: write a need
 * once, and write what a component is *for*, not every spelling of it.
 */
const NAMES = {
  button:
    'action|delete button|remove button|red button|green button|blue button|color button|warning button|save button|confirm button|approve button|reject button|submit|cta|دکمه|do something on click|call to action|icon button',
  dialog:
    'modal|popup|دیالوگ|مودال|window over the page|lightbox|form in a popup|popup window',
  'alert-dialog':
    'confirm|confirmation|are you sure|delete confirmation|confirm delete|delete warning|تأیید|تایید حذف|warn before delete|dangerous action|ask before action|yesno question|confirm popup|confirm dialog',
  drawer:
    'bottom sheet|mobile dialog|bottom panel|slide bottom|panel from bottom|swipe down to close|کشوی پایین',
  sheet:
    'side panel|filter side panel|off-canvas|slide panel|side slide panel|panel from side|side drawer|slideover|open details at side|کشوی کناری|quick look',
  sonner:
    'toast|notification|snackbar|اعلان|success message|saved message|message disappears|message at bottom|temporary message|brief message|popup message corner|پیام موقت|پیام ذخیره شد|feedback message|undo message',
  select:
    'dropdown|dropdownlist|choose dropdownlist|simple dropdown|picker|choose one|انتخاب|choose from list|choose one from list|dropdown list|choose an option|select box|pick one of few options',
  'native-select': 'html select|browser select|native dropdown|os picker',
  combobox:
    'searchable select|searchable dropdown|search in list|choose with search|choose from long list|filterable select|multi select|choose multiple|choose many options|select2|جستجو|city picker|country picker|customer picker|choose user|autocomplete select|remote search select',
  command:
    'command palette|search list|cmdk|search everything|jump to page|search and run|quick actions',
  table:
    'grid|data table|list|جدول|rows and columns|tabular data|records|table footer|list of records|compare rows|table header|sticky header|striped rows',
  pagination:
    'next previous|pager|صفحه‌بندی|page numbers|next previous page|go to page',
  tabs: 'tab|تب|sections side by side|switch sections|switch between sections|tabbed view|tab page',
  sidebar:
    'navigation|menu|nav|side navigation|side menu|panel layout|منو|main menu|app menu|menu side|collapsible menu|admin layout|منوی اصلی|منوی پنل|left menu|right menu',
  'bottom-navigation':
    'bottom nav|bottom bar|mobile nav|mobile navigation|tab bar|mobile menu|dock|floating nav|safe area|ios home indicator|bottom menu|bottom tabs|app bar bottom|mobile bottom menu|منوی پایین موبایل',
  'navigation-menu':
    'top nav|mega menu|top menu|header menu|website menu|منوی بالا|site navigation|header links',
  breadcrumb: 'trail|path|parent pages|page path|where am i|مسیر',
  field:
    'form field|error message field|field error|validation|validation message|فرم|form|form layout|label and error|form row|field description|help text|fieldset|required field|input error|form group',
  input:
    'name|write name|full name|textbox|ورودی|short text|single line text|singleline text input|name field|text input|email input|type text',
  textarea:
    'multiline|text area|description|long text|multiline text|paragraph|write long text|reason|write reason|note field|notes|comment box|comment field|توضیحات|متن بلند|یادداشت|description field|message box',
  checkbox:
    'tick|boolean|accept terms|choose several|check multiple|tick option|tick multi option|tick multi|choose multi with tick|agree to terms|remember me|remember login|keep signed in|مرا به خاطر بسپار|check all|i agree|موافقم|پذیرش قوانین|multiple choice',
  switch:
    'toggle on off|boolean setting|on off|on off button|key onoff|onoff switch|enable feature|فعال کردن|غیرفعال کردن|فعال سازی|toggle switch|yesno toggle|yesno|turn on',
  'radio-group':
    'radio|single choice|choose one of few|choose option circle|pick one of options shown|oneof option|choose oneof|oneof multi option|oneof visible option|choose oneof option|choose oneof multi|choose oneof 2|choose oneof 3|option between|radio buttons|gender|جنسیت|exclusive options|payment method|shipping method|choose method',
  badge:
    'chip|tag|status|label|وضعیت|status label|status badge|colored label|color tag|status label color|status tag color|colored status|count badge|unread|unread count|red dot|dot on icon|number on icon|paid unpaid|paid|paid label|pill label|برچسب وضعیت|state tag',
  skeleton:
    'loading placeholder|shimmer|loading|placeholder|loading state|content loading|gray boxes loading|اسکلت|اسکلتون|page loading',
  spinner:
    'loading|loader|busy|loading icon|spinning|loading circle|please wait|button loading|در حال انجام|چرخان',
  empty:
    'empty state|no data|no results|خالی|empty list|empty message|empty table|nothing found message|no search results|هنوز چیزی ثبت نشده',
  tooltip:
    'hint|title|hover text|hover help|help on hover|hover hint|explain icon|icon explanation|small help|question mark help|info bubble|راهنمای کوچک|توضیح کوچک',
  truncate:
    'ellipsis|cut text|overflow|cut long text|text too long|tooltip for cut text|متن طولانی|بریده|long name|dots at end|text does not fit|سه نقطه آخر متن|shorten text',
  popover:
    'floating panel|small popup|click popup|popover menu|open on click panel|popup next to button|filter popup|پاپ اور|small panel at button',
  'dropdown-menu':
    'actions menu|kebab menu|more menu|context actions|three dots|three dots menu|row menu|options menu|menu button|dropdownlist menu|button with menu|dropdown|action list|user menu|row actions menu|منوی عملیات',
  calendar:
    'gregorian calendar|day picker|calendar|month calendar|inline calendar|date grid|تقویم میلادی',
  'jalali-calendar':
    'persian calendar|shamsi|solar hijri|تقویم|شمسی|jalali calendar|shamsi month|iranian calendar|تقویم ماهانه|تقویم فارسی',
  'date-picker':
    'date field|pick a date|delivery date|jalali date|birth date|birthday|date of birth|تاریخ|date|choose date|date input|calendar popup|deadline|due date|day field|سررسید|مهلت|expiry date|date select|choose day',
  'date-range-picker':
    'date range|period|from to|بازه|daterange|range of dates|choose period|report period|check in and check out dates|hotel check in check out|stay dates|from date|to date|last 7 days|last month|this month|this week|filter by date range|travel dates',
  'date-input':
    'type a date|typed date|date segments|ورود تاریخ|تایپ تاریخ|write date|date with keyboard|date by hand|تاریخ دستی|day month year boxes',
  'time-input':
    'time picker|time field|clock|hour and minute|ساعت|زمان|ساعت و دقیقه|time|time of day|choose time|opening hours|start time|end time|appointment time|ساعت کاری|ساعت شروع',
  'color-picker':
    'colour picker|hex color|eyedropper|color swatches|palette|انتخاب رنگ|رنگ برند|color field|color palette|color code|color wheel|choose brand color|رنگ دلخواه|category color',
  'image-cropper':
    'crop|crop image|photo editor|avatar crop|zoom and crop|zoom and cut|cut a photo|cut image|برش عکس|برش تصویر|resize image|trim photo|rotate photo|square photo|edit image',
  'number-input':
    'numeric|quantity|count|persian digits|عدد|تعداد|number|number field|type a number|integer|decimal|weight|age|thousand separator|percent field|discount percent|فیلد عددی|وزن|سن',
  'number-stepper':
    'quantity stepper|plus minus counter|plus minus|counter|quantity|change quantity|plusminus|plusminus button|plusminus number|number plusminus|cart quantity|شمارنده|quantity plusminus|count up down|تعداد کالا|number stepper',
  autocomplete:
    'auto complete|free text with suggestions|suggestions|suggest|typeahead|datalist|پیشنهاد|تکمیل خودکار|متن آزاد|text suggestions|free type|suggest while typing|input with suggestions|search suggestions|پیشنهاد هنگام تایپ',
  'token-input':
    'tags input|tag input|chips input|email recipients|keywords|تگ|گیرنده‌ها|کلیدواژه|tag field|add tags|write tags|several emails|multiple values|ورودی برچسب|چند ایمیل|برچسب زدن|skills list|list of emails',
  'trigger-menu':
    'mention|mentions|at mention|slash command|canned response|اشاره به همکار|منشن|پاسخ آماده|mention user|mention someone|suggestions in textarea|ready replies|message templates|insert variable|تگ کردن همکار',
  'money-input':
    'price|amount|currency|toman|rial|مبلغ|قیمت|تومان|money|price field|price input|amount field|discount amount|product price|budget|بودجه|money field',
  'password-input':
    'password|secret|show password|رمز|password field|hide password|reveal password|new password|login password|چشم رمز|api key field',
  'file-dropzone':
    'upload|file input|attachment|drag and drop|فایل|آپلود|upload file|drag file|drop file|attach file|upload image|upload documents|choose file|bargozari file|loading file from computer|بارگذاری فایل|بارگذاری عکس|بارگذاری مدارک|import file|import csv|import excel|drop pdf|drop document|file picker|file size limit|max file size|upload size limit',
  'input-otp':
    'otp|verification code|کد تأیید|otp field|code sent by sms|code boxes|enter code|login code|کد ورود|security code|پیامک کد|کد پیامک شده|code number|4 digit code|6 digit code',
  avatar:
    'profile picture|user image|user picture|person image|account image|initials|profile icon|round image|member photos|customer photo|stacked users|عکس پرسنلی|image of employee',
  card: 'panel|box|container|content box|bordered box|section box|tile|info card|product card|کادر|باکس|جعبه',
  alert:
    'banner|callout|message|error message|notice|notice in page|warning bar|warning bar top page|notice box|warning message|warning box|info box|success banner|important message|page message|پیام هشدار|warning|پیام خطا|نوار هشدار',
  accordion:
    'collapse|faq|expandable|expandable questions|collapsible questions|several expandable sections|question answer list|open one close others|expandable list|expand list',
  item: 'list item|row|media object|list row|image title and description|simple list|list with icons|settings row|list of people|list with image|آیتم لیست|contact row',
  kbd: 'keyboard shortcut|key|keyboard key|show shortcut|keycap|shortcut label|key hint|دکمه کیبورد',
  slider:
    'range|slide|drag value|choose range by drag|volume|min max handle|price range slider|knob|نوار لغزنده|slide to choose number|بازه قیمت|range slider',
  progress:
    'progress bar|percent|percent complete|upload progress|progress|task progress|how much done|completion|درصد پیشرفت|percent done',
  meter:
    'gauge|quota|capacity|stock level|storage used|low high optimum|سهمیه|ظرفیت|گیج|موجودی|disk usage|usage bar|filled level|battery|how full|password strength|میزان مصرف|مصرف|share bar',
  rating:
    'star rating|stars|review score|half star|امتیاز|امتیازدهی|ستاره|rate product|five stars|customer satisfaction|رضایت|score with stars',
  'segmented-control':
    'segmented control|segmented|pill switch|view switcher|single choice capsule|کنترل چندبخشی|سگمنت|انتخاب دکمه‌ای|switch view|change view|switch between list and grid|list grid|switch between list and card|switch between table and card|change list card|switch between two views|list grid toggle|day week month|daily weekly monthly|دکمه تغییر نما|دکمه چندحالته|choose one with buttons|table or card view',
  stepper:
    'wizard|multi step|multistep|form steps|step indicator|checkout steps|مراحل|چند مرحله|ویزارد|گام|stepbystep|stepbystep form|step|onboarding|order steps|steps with numbers|progress steps|current step',
  timeline:
    'activity feed|activity log|order history|changelog|تایم لاین|خط زمانی|تاریخچه|تاریخچه سفارش|events in order|history of changes|what happened when|milestones|status history|shipment tracking|tracking steps|روند|سیر رویدادها',
  chart:
    'graph|tanstack charts|plot|bar|line|area|pie|نمودار|bar chart|line chart|pie chart|donut|sales trend|trend|sparkline|نمودار میله‌ای|نمودار خطی|نمودار دایره‌ای|compare numbers visually|روند فروش|visualize data|radar',
  direction:
    'rtl|ltr|right to left|left to right|reading direction|راست‌چین|چپ‌چین|جهت|direction provider|page direction',
  locale:
    'locale provider|use locale|language|i18n|internationalization|localization|translation|translate|strings|ui strings|currency|format number|format money|format date|format relative|format digits|زبان|محلی‌سازی|ترجمه|متن کامپوننت|ارز|واحد پول|component texts|relative time|number format|date format|component language|2 days ago',
  'aspect-ratio':
    'ratio|16:9|responsive media|image frame|نسبت تصویر|keep image shape|square image|thumbnail|embed video|قاب عکس|image proportion',
  'button-group':
    'grouped buttons|segmented buttons|split button|گروه دکمه|joined buttons|buttons together|button with dropdown part|attached buttons|buttons side by side|دکمه‌های چسبیده',
  carousel:
    'slider|slideshow|gallery|swipe|embla|اسلایدر|image slider|image gallery|swipe images|next previous image|banner slides|ورق زدن عکس',
  collapsible:
    'expand|collapse|show more|disclosure|toggle section|بازشو|expandable section|expandable panel|hide and show section|more details below|advanced options|expandable box',
  'context-menu':
    'right click menu|long press menu|منوی راست‌کلیک|rightclick|right click|rightclick menu|mouse menu',
  'hover-card':
    'preview card|profile preview|hover preview|کارت شناور|hover card|preview on hover|user info on hover|card on hover|details on hover|link preview',
  'input-group':
    'input addon|prefix|suffix|input with icon|input with button|search box|ورودی با آیکن|unit beside input|text before input|input with unit|icon in input|button in input|search field|search input|واحد کنار ورودی|پسوند|پیشوند|url prefix|percent sign input|sign after input',
  label:
    'form label|caption|field name|برچسب فیلد|input label|label|name of field|text beside checkbox',
  menubar:
    'app menu|top menu|file edit view menu|نوار منو|desktop menu|menu bar|application menu',
  resizable:
    'split pane|splitter|panels|resize|تقسیم صفحه|split view|resize panels|drag to resize|draggable divider|drag separator between panels|two panes|adjustable panels|split screen|masterdetail|پنل قابل تغییر اندازه',
  'scroll-area':
    'scrollbar|scrollable|overflow|custom scroll|اسکرول|scroll box|scroll list|scroll inside box|fixed height list',
  separator:
    'divider|hr|horizontal rule|line|جداکننده|line between|horizontal line|vertical line|خط افقی|خط بین',
  'toggle-group':
    'button toggle group|toolbar toggles|multi toggle|گروه تاگل|several toggles|toggle buttons|text align buttons|choose several with buttons|multi choice buttons|choose weekdays|weekday|روزهای هفته',
  toggle:
    'toggle button|pressed state|pressed button|on off button|bold italic|تاگل|press button stays|favorite button|favourite button|heart button|star button|bookmark button|like button|pin button|mute button|علاقه‌مندی|نشان کردن',
  tour: 'guided tour|product tour|onboarding tour|page tour|user guide|walkthrough|coach mark|coachmark|spotlight|highlight element|feature introduction|تور راهنما|راهنمای صفحه|راهنمای کاربر|آموزش قدم به قدم|معرفی امکانات',
  tree: 'tree view|treeview|hierarchy|nested list|category tree|permission tree|checkbox tree|org chart|درخت|درختی|سلسله‌مراتب|دسته‌بندی تودرتو|parent child list|folder|folder tree|subcategory|زیردسته|زیر دسته|departments|orgchart|file tree|nested category',
  listbox:
    'list box|always open list|open select|list of selectable options|multi select list|option list|فهرست باز|visible options list|all options visible|choose from open list|لیست همیشه باز',
  toolbar:
    'tool bar|editor toolbar|formatting bar|action bar|button bar|نوار ابزار|bar of buttons|tools row|format buttons',
  waterfall:
    'request trace|trace|tracing|spans|network requests|request timing|latency|ردیابی|ردیابی درخواست|آبشاری|زمان درخواست|performance trace|slow request|job steps duration|api timing|request steps',
}

export const SYNONYMS = Object.fromEntries(
  Object.entries(NAMES).map(([name, words]) => [name, words.split('|')]),
)
