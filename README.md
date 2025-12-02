# Ollama / LM Studio Web Translator

[English](#english) | [繁體中文](#繁體中文)

## English

### Overview
Ollama / LM Studio Web Translator is a Chrome extension that lets you translate selected text or entire web pages using **local** large language models. It supports both **Ollama** and **LM Studio** as backends, so your text never has to leave your machine.

### Features
- Local-first translation using your own Ollama or LM Studio models
- Floating **Translate** button when you select text on any page
- **Full-page translation** with progress bar and pause / stop controls
- Customizable translation prompt template (with `{text}`, `{source}`, `{target}` placeholders)
- Support for multiple languages and auto-translate on selection
- Built‑in connection test for both Ollama and LM Studio

### Requirements
- Google Chrome (or a Chromium‑based browser that supports Manifest V3)
- One of the following running locally:
  - **Ollama** with at least one model downloaded
  - **LM Studio** with the **Developer API Server** enabled

### Installation
1. Download or clone this repository to your computer.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** in the top right.
4. Click **Load unpacked** and select this project folder.
5. (Optional) Pin the extension icon to the toolbar for quick access.

### Configuration
1. Click the extension icon and then click **Open Settings**.
2. In the **Translation Provider** section, choose one provider:
   - **Ollama**  
     - API endpoint: usually `http://localhost:11434/api`  
     - Model name: for example `llama2`, `qwen`, or any model you have pulled.
   - **LM Studio**  
     - Open LM Studio → **Dev API** (or Dev Server) tab.  
     - Enable the HTTP server and note the base URL, e.g. `http://localhost:1234/v1`.  
     - Model name: exactly as shown in LM Studio.
3. Set **Source language** and **Target language**.
4. Customize the **Translation Prompt Template** if needed.  
   - Use `{text}` for the original text, `{source}` for the source language, and `{target}` for the target language.
5. (Optional) Enable **Auto-translate on selection** to translate immediately when you select text.
6. Click **Test Connection** to verify that the selected provider is reachable.
7. Click **Save Settings**.

### Usage
#### Translate selected text
1. Select any text on a webpage.
2. A small **Translate** button will appear near the selection.
3. Click the button and wait for the model to respond.
4. A popup will show the translated text. Repeated sentences are served from a local cache so they return faster after the first translation.

#### Full‑page translation
1. Open the extension popup and click **Translate Full Page**.
2. The extension scans visible text nodes and sends them to your chosen provider **one by one** (serialized queue) instead of all at once.
3. A progress bar and control panel will appear at the bottom:
   - **Pause**: temporarily stop sending new requests while keeping current results.
   - **Resume**: continue from where you paused.
   - **Stop**: cancel the remaining queue and remove all inserted translated text.
4. On weaker hardware, this serialized mode and caching help keep your browser responsive.

### Performance Notes
- Only one translation request is active at a time during full‑page translation, reducing CPU / GPU spikes.
- Duplicate sentences are cached and reused in both selection and full‑page modes.
- If you feel the model is too slow, you can:
  - Choose a smaller model in Ollama / LM Studio.
  - Lower max tokens or temperature from the provider side (especially in LM Studio Dev API settings).

### Troubleshooting
- **“Connection failed” in settings**  
  - Check that Ollama or LM Studio is actually running.  
  - Verify the endpoint URL: Ollama usually ends with `/api`, LM Studio with `/v1`.  
  - Make sure the model name exists and is loaded.
- **No translation result**  
  - Confirm both source and target languages are set.  
  - Check the browser console / extension background console for error messages.
- **Full‑page translation is very slow**  
  - This extension intentionally sends requests sequentially to protect weaker hardware.  
  - Try a smaller model or limit how long each page segment is.

---

## 繁體中文

### 簡介
Ollama / LM Studio Web Translator 是一款 Chrome 擴充功能，可以把你在網頁上選取的文字，或整個網頁內容，送到本機的大型語言模型進行翻譯。支援 **Ollama** 與 **LM Studio**，翻譯過程完全在本機執行，不需把內容上傳到雲端。

### 功能特色
- 使用本機的 Ollama 或 LM Studio 模型進行翻譯，隱私與資料安全由你掌握
- 在網頁上反白文字後會出現浮動的 **Translate** 按鈕，點擊即可翻譯
- 提供 **整頁翻譯**，並顯示進度列與暫停 / 停止按鈕
- 可自訂翻譯提示模板（支援 `{text}`、`{source}`、`{target}` 變數）
- 可設定來源與目標語言，並支援選取文字時自動翻譯
- 設定頁內建 **連線測試**，可檢查 Ollama 或 LM Studio 是否設定正確

### 環境需求
- 支援 Manifest V3 的 Google Chrome 或相容瀏覽器
- 以下任一後端（需在本機執行）：
  - **Ollama**，且已安裝至少一個模型
  - **LM Studio**，並啟用 **Developer API Server**（Dev API / Dev Server）

### 安裝方式
1. 將此專案下載或 `git clone` 到本機。
2. 在 Chrome 位址列輸入 `chrome://extensions/` 開啟擴充功能管理頁。
3. 右上角開啟 **Developer mode**（開發人員模式）。
4. 點擊 **Load unpacked**（載入未封裝項目），選擇此專案資料夾。
5. （可選）將圖示釘選在工具列，方便快速開啟。

### 設定步驟
1. 點擊工具列上的擴充功能圖示，再按 **Open Settings** 進入設定頁。
2. 在「Translation Provider」區塊選擇翻譯後端：
   - **Ollama**：
     - API 端點通常為 `http://localhost:11434/api`。  
     - 模型名稱如 `llama2`、`qwen` 等，需與你在 Ollama 中安裝 / 執行的名稱一致。
   - **LM Studio**：
     - 在 LM Studio 中切換到 **Dev API / Dev Server** 分頁並啟用 HTTP 伺服器。  
     - 複製顯示的伺服器 URL（預設多為 `http://localhost:1234`）。  
     - 模型名稱需與 LM Studio 介面中顯示的名稱完全相同。
3. 設定 **來源語言** 與 **目標語言**。
4. 視需求修改 **翻譯提示模板**：
   - `{text}` 會被替換成原始文字。  
   - `{source}` 代表來源語言名稱。  
   - `{target}` 代表目標語言名稱。
5. 若希望選取文字時自動翻譯，可勾選「Auto-translate on selection」。
6. 點擊 **Test Connection** 測試目前選擇的後端是否能正常回應。
7. 最後按 **Save Settings** 儲存設定。

### 使用說明
#### 單段文字翻譯
1. 在任一網頁上用滑鼠反白要翻譯的文字。
2. 文字附近會出現一個小小的 **Translate** 按鈕。
3. 點擊按鈕後，擴充功能會把文字送往後端模型進行翻譯。
4. 翻譯結果會顯示在小彈出視窗中；相同句子會被快取，下次翻譯相同內容時會更快。

#### 整頁翻譯
1. 點擊擴充功能圖示，打開彈出視窗後按 **Translate Full Page**。
2. 擴充功能會逐一掃描頁面上的文字節點，依序送到後端模型翻譯（使用序列佇列，而非一次全丟）。
3. 畫面下方會出現進度列與控制按鈕：
   - **Pause（暫停）**：暫停發送新的翻譯請求，保留已完成的結果。
   - **Resume（繼續）**：從暫停處繼續翻譯剩餘文字。
   - **Stop（停止）**：中止剩餘佇列，並移除已插入的翻譯內容。
4. 在硬體較弱的電腦上，此序列化加上快取的設計可以避免同時啟動過多推論造成系統卡頓。

### 效能建議
- 整頁翻譯時一次只會有一個翻譯請求在執行，減少 CPU / GPU 瞬間負載。
- 重複出現的句子會利用快取，避免多次送到模型，提高整體速度。
- 若翻譯仍覺得偏慢，可考慮：
  - 在 Ollama / LM Studio 中改用較小的模型。  
  - 在 LM Studio Dev API 設定中調整最大 token 數或降低 temperature。  
  - 只對需要的段落使用整頁翻譯，而非整個超長頁面。

### 常見問題
- **測試連線失敗**：
  - 確認 Ollama 或 LM Studio 已啟動且模型已載入。  
  - 再次確認端點 URL 是否正確（Ollama 通常以 `/api` 結尾，LM Studio 多為 `/v1`）。
- **完全沒有翻譯結果**：
  - 檢查來源 / 目標語言是否都有設定。  
  - 確認模型名稱是否拼寫正確，並與實際載入模型相符。
- **整頁翻譯卡住或中途停止**：
  - 按下 Stop 會立即取消剩餘的翻譯並移除插入的結果。  
  - 若網頁內容非常多，可分段滾動並重複啟動整頁翻譯，以降低每次翻譯的負擔。

