Pocket Ledger V1.7 Phase 3.0

本版新增信用卡 Refund, Fees & Adjustments：
- 信用卡消費退款：必須連結原始信用卡消費；支援部分退款；累計退款不可超過原始消費。退款在實際退款月份沖減原消費分類，不計收入。
- 信用卡費用：年費、逾期費、利息及其他銀行費用；增加信用卡欠款並計入支出。
- Credit Balance 退回 Bank：只允許退回現有 Credit Balance；以 Card -> Bank 轉帳入帳，不計收入或支出。
- 餘額調整：Additional Charge、Balance Correction、Bank Reversal、Other；必須記錄原因。Additional Charge 計入支出，其餘純餘額調整不計收入/支出。
- 結單快照新增本期退款、費用及調整金額；既有已生成結單仍保留原快照。
- 結單詳情顯示已分配還款日期。
- JSON Backup / Restore 包含 creditCardAdjustments、creditCardBalanceRefunds；舊版備份可向後相容。

部署：將 index.html、manifest.json、service-worker.js、icons/ 上傳至 GitHub Pages repository 根目錄並覆蓋同名檔案。
重要：不要清除 Local Storage。部署前建議先匯出 JSON 備份，並妥善保存。
