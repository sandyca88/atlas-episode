# Void Atlas Episode Skill（void-atlas-episode）

一個給 Claude 用的 **skill**：把你放在 `Documents/AI/Atlas/epN/` 的故事和圖片，做成一集完整的 **Void Atlas 太空紀錄片**（英文版＋繁體中文版），包含開頭 hook、字幕、數據圖卡、音效、封面、標題說明和 Shorts。

這套流程就是 EP1–EP4 實際用的做法，整理成 skill 之後，開新對話也能照同樣的品質做下一集。

---

## 這個 skill 會做什麼

| 步驟 | 內容 |
|---|---|
| 1. 故事檢查與改寫 | 找出一條主線、每段放一個真實可查證的事實、虛構段落標「想像一下」、改掉不科學的描述；寫英文＋中文旁白；檢查圖片內容和檔名是否對得上；缺圖時給 Gemini 生圖提示詞 |
| 2. ComfyUI 生成 | 用 MiniMax H3（圖生影片＋配音），固定設定 0.4 MP、Turbo 8 步、LoRA 1.0；自動排隊、長段落會接續上一段的最後一格 |
| 3. 剪輯 | **開頭 15 秒 hook**（快切 B-roll、放大衝擊、故障特效、大字砸出、數字跳動、電影黑邊、低頻音效＋片名重擊）；正片章節卡或 #8→#1 倒數、真實數據大字、REAL／SCENARIO 標籤、逐字字幕、轉場音效；音量統一 −14 LUFS |
| 4. 封面 | 英文＋中文各一張，1280×720。**標題和封面固定同一個格式**：標題「8 Most Terrifying X (#1 …)」或「10 Stages of X (#10 …)」，封面就是括號裡的 #N hook：第一行白字「#N …」、第二行金字，左下 3 張有 #N 編號的小卡 |
| 5. 標題與說明 | 英文＋中文，含章節時間點、資料來源、AI 使用說明，**一定有訂閱提醒** |
| 6. Shorts | 從最強的段落剪 5 支直式 Shorts，附標題、說明和發布順序建議 |

---

## 檔案結構

```
SKILL.md                  ← skill 本體（給 Claude 看的步驟說明）
README.md                 ← 這份說明
scripts/
  ep_script_example.py    ← 每集腳本 JSON 的範例（場景、圖片、旁白 EN/ZH、畫面描述）
  build_jobs.py           ← 把旁白切成 ≤15 秒的 ComfyUI 段落
  comfy_runner.js         ← 貼進 ComfyUI 網頁：建立設定範本＋自動排隊／接續
  join.py                 ← 下載後的段落統一格式、插入片名畫面、串接
  cues.py / broll4.py     ← 開頭 hook 跟著旁白字句快切 B-roll
  engine4.js              ← 畫面特效：章節卡、數據大字、字幕、訂閱按鈕
  render_ep4.js           ← 把特效疊到影片上（含 hook 的放大／故障效果）
  sfx4.py                 ← 音效軌（低頻、重低音、轉場 whoosh）
  thumb/thumb_ep4.js      ← 封面產生器
  shorts/cards.js, compose.py ← Shorts 版型
  fonts/                  ← Bebas Neue、Inter 字型
  sfx/                    ← boom.wav、whoosh.wav
```

同一份 `scripts/` 也放在你 Mac 的 `Documents/AI/Atlas/_pipeline/`。

---

## 怎麼使用

### 第一次：把 skill 加進 Claude
- 在對話裡看到 skill 卡片時按「儲存」，或
- 把這個 repo 下載成 zip，在 Claude 的 Settings › Capabilities › Skills 上傳（skill 名稱：`void-atlas-episode`）。

### 每一集
1. 在 Mac 建資料夾 `Documents/AI/Atlas/epN/`，放進：
   - `story.md`（故事大綱，中文或英文都可以）
   - `images/`（Gemini 生的圖，16:9）
2. 開一個**新對話**（新對話比較省用量），連上 `Documents/AI` 資料夾，然後說：
   > 做 Void Atlas EPN，資料在 Atlas/epN
3. Claude 會先給你改寫後的故事 `EPn_script_v2.md`，和缺少的圖的生圖提示詞。**確認故事後**才會開始生成。
4. 生成期間（大約 7–8 小時）：**Mac 不要睡眠、Chrome 的 ComfyUI 分頁不要關**。
5. 完成後在 `Atlas/epN/` 會有：
   - `VoidAtlas_EPn_…_EN.mp4`、`VoidAtlas_EPn_…_ZH.mp4`
   - 英文＋中文封面
   - `EPn_publish_kit.md`（標題、說明、章節時間點、tags）
   - 要的話再說「剪 5 支 Shorts」

### 需要的環境
- 你自己的 ComfyUI（`http://192.168.50.160:8188/`），載入 **MiniMax H3 (Image to Video)** workflow
- Claude in Chrome（用你自己的 Chrome）
- Claude 桌面 app 連上 `Documents/AI` 資料夾

---

## 小提醒
- 中文旁白結尾用「記得訂閱我們的頻道」，因為配音模型念 “Void Atlas” 會怪怪的。
- 一集大約 70 段，每段 6–7 分鐘。
- Mac 硬碟快滿時，大檔案會寫不進去，做之前先清一下 `Downloads`。
