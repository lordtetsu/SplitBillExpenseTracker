/**
 * Creates the Split Bill closed-test feedback Google Form (HUM-014).
 * Spec: SUPPORT/CLOSED_TEST_PLAYBOOK.md §1.1–1.2.
 *
 * How to run (owner, signed in as the LordTetsu Google Account):
 *   1. Open https://script.google.com → New project → paste this file → Save.
 *   2. Select function `createFeedbackForm` → Run → approve the Forms permission prompt.
 *   3. Open View → Logs (or Execution log): copy the "Public link" into the Google Group
 *      description and the Play Console closed-track "Feedback URL"; keep the "Edit link" private.
 * Running it again creates a second form; delete the old one in Google Drive if needed.
 */
function createFeedbackForm() {
  var form = FormApp.create('Split Bill — Closed test feedback / Masukan uji tertutup');
  form.setDescription(
    'Mohon jangan menulis nama asli, nominal, atau nomor kartu, dan potong/samarkan screenshot struk asli. ' +
    'Pakai contoh karangan bila bisa.\n\n' +
    "Please don't type real names, amounts or card numbers, and crop or blur screenshots of real receipts. " +
    'Use made-up examples if you can.'
  );
  // Privacy: never auto-collect email; only ask when the tester opts in (Q10).
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setShowLinkToRespondAgain(true);
  form.setConfirmationMessage('Terima kasih! Masukan Anda sudah diterima. / Thank you — your feedback was received.');

  form.addTextItem()
    .setTitle('1. Versi aplikasi / App version')
    .setHelpText('Lihat di Settings → About / See Settings → About');

  form.addMultipleChoiceItem()
    .setTitle('2. Jenis / Type')
    .setChoiceValues([
      'Bug',
      'Membingungkan / Something confusing',
      'Ide / Idea',
      'Pujian / Praise',
    ])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('3. Apa yang sedang Anda lakukan? / What were you doing?')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('4. Apa yang terjadi, dan apa yang Anda harapkan? / What happened, and what did you expect?')
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('5. Apakah ada data hilang atau nominal/utang piutang yang salah? / Did you lose data or see a wrong amount or balance?')
    .setChoiceValues(['Ya / Yes', 'Tidak / No'])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('6. Apakah terjadi lagi bila diulang? / Does it happen again if you repeat it?')
    .setChoiceValues(['Selalu / Always', 'Kadang / Sometimes', 'Sekali saja / Once']);

  form.addTextItem()
    .setTitle('7. Model HP dan versi Android (opsional) / Phone model and Android version (optional)');

  form.addCheckboxItem()
    .setTitle('8. Alur apa saja yang sudah Anda coba? / Which flows have you tried so far?')
    .setChoiceValues([
      'Catat pengeluaran / Add expense',
      'Bagi tagihan / Split a bill',
      'Scan struk / Scan a receipt',
      'Catat pembayaran / Record a payment',
      'Ekspor / Export',
      'Hapus data / Delete data',
    ]);

  // Task 2 check-in C1–C4 (CLOSED_TEST_PLAYBOOK §3.1, HO-0169). Choices/scale only: never ask for photos, receipt text or amounts.
  var tried = [
    'Ya, berhasil / Yes, it worked',
    'Ya, tetapi ada masalah (jelaskan di Q4) / Yes, but something went wrong (describe in Q4)',
    'Belum dicoba / Not tried',
  ];
  form.addMultipleChoiceItem()
    .setTitle('8a. Apakah Anda memotret struk dengan pilihan Kamera di Split Bill? / Did you take a photo of a receipt with the Camera option in Split Bill?')
    .setChoiceValues(tried);
  form.addMultipleChoiceItem()
    .setTitle('8b. Apakah Anda membagikan foto atau PDF struk dari aplikasi lain (galeri, WhatsApp, email) ke Split Bill? / Did you share a receipt photo or PDF from another app (gallery, WhatsApp, email) into Split Bill?')
    .setChoiceValues(tried);
  form.addMultipleChoiceItem()
    .setTitle('8c. Sebelum Anda memperbaiki apa pun, apakah total hasil pindai sama dengan total yang tercetak di struk? / Before you fixed anything, did the scanned total match the total printed on the receipt?')
    .setChoiceValues([
      'Ya / Yes',
      'Tidak, saya harus memperbaikinya / No, I had to fix it',
      'Total tidak terbaca / No total was found',
      'Belum dicoba / Not tried',
    ]);
  form.addScaleItem()
    .setTitle('8d. Apakah memindai struk terasa lambat? / Did scanning a receipt feel slow?')
    .setHelpText('Lewati bila belum mencoba / Skip if not tried')
    .setBounds(1, 5)
    .setLabels('Sangat lambat / Very slow', 'Cepat / Fast');

  form.addScaleItem()
    .setTitle('9. Seberapa mungkin Anda terus memakai aplikasi ini? / How likely are you to keep using the app?')
    .setHelpText('Hanya untuk check-in / Check-in forms only')
    .setBounds(1, 5)
    .setLabels('Tidak mungkin / Unlikely', 'Sangat mungkin / Very likely');

  // Q10 branches: "Yes" goes to an email section; "No" submits.
  var q10 = form.addMultipleChoiceItem()
    .setTitle('10. Boleh kami menghubungi Anda lewat email soal laporan ini? / May we email you about this report?')
    .setRequired(true);
  var emailPage = form.addPageBreakItem()
    .setTitle('Email kontak / Contact email')
    .setHelpText('Hanya dipakai untuk menindaklanjuti laporan ini. / Used only to follow up on this report.');
  form.addTextItem()
    .setTitle('Email')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
  emailPage.setGoToPage(FormApp.PageNavigationType.SUBMIT);
  q10.setChoices([
    q10.createChoice('Ya / Yes', emailPage),
    q10.createChoice('Tidak / No', FormApp.PageNavigationType.SUBMIT),
  ]);

  Logger.log('Public link (share with testers): ' + form.getPublishedUrl());
  Logger.log('Edit link (keep private): ' + form.getEditUrl());
}
