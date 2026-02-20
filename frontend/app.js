const API_BASE = window.TRANSLATOR_API_BASE || "";
const TRANSLATE_ENDPOINT = `${API_BASE}/api/translate`;

const sourceText = document.getElementById("sourceText");
const translatedText = document.getElementById("translatedText");
const translateBtn = document.getElementById("translateBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const statusText = document.getElementById("statusText");
const charCount = document.getElementById("charCount");
const chips = Array.from(document.querySelectorAll(".chip"));

const setStatus = (message, isError = false) => {
  statusText.textContent = message;
  statusText.style.color = isError ? "#b91c1c" : "#5f6c79";
};

const setBusy = (busy) => {
  translateBtn.disabled = busy;
  translateBtn.textContent = busy ? "Translating..." : "Translate";
};

const updateCharCount = () => {
  charCount.textContent = `${sourceText.value.length} / 2000`;
};

const resetOutput = () => {
  translatedText.value = "";
  setStatus("Ready");
};

const translate = async () => {
  const text = sourceText.value.trim();

  if (!text) {
    setStatus("Enter text before translating.", true);
    sourceText.focus();
    return;
  }

  setBusy(true);
  setStatus("Sending request...");

  try {
    const response = await fetch(TRANSLATE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        source_lang: "en",
        target_lang: "hi"
      })
    });

    if (!response.ok) {
      const message = `Request failed (${response.status})`;
      throw new Error(message);
    }

    const data = await response.json();
    const output = data.translation || data.translated_text || "";

    if (!output) {
      throw new Error("No translation field in API response");
    }

    translatedText.value = output;
    setStatus("Translated successfully");
  } catch (error) {
    setStatus(error.message || "Translation failed", true);
  } finally {
    setBusy(false);
  }
};

translateBtn.addEventListener("click", translate);

sourceText.addEventListener("input", () => {
  updateCharCount();
  if (!sourceText.value.trim()) {
    resetOutput();
  }
});

sourceText.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    translate();
  }
});

clearBtn.addEventListener("click", () => {
  sourceText.value = "";
  translatedText.value = "";
  updateCharCount();
  setStatus("Ready");
  sourceText.focus();
});

copyBtn.addEventListener("click", async () => {
  const value = translatedText.value.trim();
  if (!value) {
    setStatus("Nothing to copy yet.", true);
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    setStatus("Copied translation to clipboard");
  } catch {
    setStatus("Clipboard blocked by browser", true);
  }
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    sourceText.value = chip.dataset.sample || "";
    updateCharCount();
    resetOutput();
    sourceText.focus();
  });
});

updateCharCount();
