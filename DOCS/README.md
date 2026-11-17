# Project Documentation Index

Dokumen perencanaan aplikasi Split Bill & Expense Tracker. Dokumen ini tidak mengubah implementasi aplikasi.

## Baseline

- [PRD v1.1.2 – Final Product Requirements](PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md) — baseline produk yang telah dikonfirmasi.
- [TDD v1.0.0](TDD_Split_Bill_Expense_Tracker_v1.0.0.docx) — rancangan teknis awal; masih perlu diselaraskan dengan PRD dan addendum.
- [Project Assessment and Delivery Plan](PROJECT_ASSESSMENT_AND_DELIVERY_PLAN.md) — kondisi repository, gap, risiko, dan tahapan delivery.

## Rencana kebutuhan tambahan

Dokumen berikut adalah rancangan/addendum untuk dibahas dan disahkan sebagai revisi PRD/TDD berikutnya. Sampai sign-off, PRD v1.1.2 tetap baseline yang sudah dikonfirmasi.

- [Product Requirements Addendum v1.2 (Draft)](PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md) — sumber bill/struk, bahasa dunia, currency, assignment lintas akun, friend/contact, dan store/cabang.
- [Product Wizard Decision Log](PRODUCT_WIZARD_DECISIONS.md) — pilihan yang sudah dibuat pengguna melalui wizard serta klarifikasi lanjutan.
- [Remaining Requirements Checklist](REMAINING_REQUIREMENTS_CHECKLIST.md) — audit gap dan keputusan produk/operasional yang masih perlu ditutup.
- [Recommended Decision Baselines](RECOMMENDED_DECISION_BASELINES.md) — rekomendasi yang sudah langsung dijadikan baseline perencanaan serta keputusan yang tetap memerlukan bukti teknis/owner.
- [Technical Architecture Plan](TECHNICAL_ARCHITECTURE_PLAN.md) — batas modul, arsitektur lokal/cloud, alur data, dan dependensi.
- [Data Model and Migration Plan](DATA_MODEL_AND_MIGRATION_PLAN.md) — entitas, relasi, invariants, identitas global, dan strategi migrasi.
- [Localization and Currency Specification](LOCALIZATION_AND_CURRENCY_SPEC.md) — cakupan bahasa/locale, format, mata uang, FX, dan fallback.
- [Accounts, Friends, Contacts, and Assignment](ACCOUNTS_FRIENDS_CONTACTS_ASSIGNMENT.md) — discovery akun, relasi teman, consent, assignment, dan sinkronisasi kewajiban.
- [Merchant and Branch Recognition](MERCHANT_AND_BRANCH_RECOGNITION.md) — ekstraksi, normalisasi, deduplikasi, koreksi, dan database merchant/cabang.
- [Quality, Security, and Acceptance Plan](QUALITY_SECURITY_AND_ACCEPTANCE_PLAN.md) — acceptance criteria dan verifikasi lintas domain.
- [Delivery Roadmap and Decision Register](DELIVERY_ROADMAP_AND_DECISIONS.md) — critical path, fase, pemilik keputusan, dan open decisions.

## Urutan membaca yang disarankan

1. Project Assessment.
2. Product Requirements Addendum.
3. Localization/Currency, Accounts/Assignment, dan Merchant/Branch.
4. Technical Architecture dan Data Model.
5. Quality/Security dan Delivery Roadmap.

## Status dokumen

Semua dokumen baru di atas adalah **planning draft**. Requirement yang menyentuh data keuangan pihak lain, pencocokan identitas, kontak, transfer data, atau retensi harus mendapat persetujuan Product, Security/Privacy, dan Engineering sebelum implementasi.
