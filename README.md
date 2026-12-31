# Body Atlas | مقیاس بدن
اطلس آموزشی و غیرتجاری با ۳۰ برگ، جست‌وجوی فارسی و انگلیسی، نقشه و مدل سه‌بعدی تعاملی. این وب‌سایت مستقل است و تأیید رسمی تأمین‌کنندگان داده را ندارد.

[اطلس بدن](https://amirnemati13.github.io/Body-Atlas/) · [منابع](https://amirnemati13.github.io/Body-Atlas/sources.html) · [راهنمای داده‌های پانرو و زلنیک](panero/README.md)

## Data and artwork
- ANSUR II: Gordon et al. (2015), NATICK/TR-15/007; only derived aggregate percentiles, not individual records.
- DINED 2004: TU Delft Ergonomics, Dutch adults. Selected values have been translated and estimated from the published summary parameters; see [TU Delft’s citation](https://research.tudelft.nl/en/datasets/dutch-adults-dined-anthropometric-database/) and original dataset terms. Non-commercial use only.
- AIST 1997–98: Kouchi, Mochimaru, Iwasawa and Mitani (2000), aggregate statistics from the Tokyo student sample only.
- BAuA: Bonin et al., Table 8, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); selected and translated values.
- Iran: Saremi & Kazemhaghighi (2019), Tables 3–4, [paper](https://doi.org/10.18502/ijph.v48i8.2991); selected published values, estimates unless indicated.
- CDC 2000 stature-for-age: selected percentiles by age. Not a furniture standard.
- Original AI-generated educational illustrations, not scaled; the old private stock reference is not included. No scanned Humanscale pages, official school mark or institutional endorsement. Changa and Oxanium are distributed with their respective OFL notices in this repository. Map: Natural Earth (public domain).

## Panero and Zelnik expansion / 3D Dimension
Twelve additional educational sheets and 63 source-backed statistical rows complement the original 18 sheets. Original numerical records and navigation taxonomy are unchanged. Original pose artwork remains illustrative. Manual dimensions are Euclidean model-space distances, with selected population and percentile calibration where available; other distances reflect modeled proportions, not measured individual anatomy or certified product specifications. The light laboratory has no pickable 3D mesh. For source provenance and calibration limitations, see [Sheet audit](Panero%20-%20Sheet%20Audit.html).

## آزمایش نسخهٔ وب

از ریشهٔ مخزن، با نصب بودن کروم و Playwright، دستورهای زیر را اجرا کنید.

```sh
node scripts/panero.cjs --check
node tests/panero.cjs
node tests/atlas.cjs
```
