export type AccentType = "en-GB" | "en-US";

export function speakText(
  text: string,
  options?: { accent?: AccentType; rate?: number },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const cleanText = text.replace(/\[|\]/g, "").trim();
  if (!cleanText) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(cleanText);
  const targetLang = options?.accent || "en-GB";
  utter.lang = targetLang;
  utter.rate = options?.rate ?? 0.95;

  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find((v) => v.lang === targetLang) ||
    voices.find((v) => v.lang.startsWith(targetLang.slice(0, 2)));
  if (matchedVoice) {
    utter.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utter);
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function listenAndCheckWord(
  targetText: string,
  onResult: (result: {
    transcript: string;
    isMatch: boolean;
    accuracy: number;
  }) => void,
  onError: (message: string) => void,
): () => void {
  const win = window as unknown as Record<string, any>;
  const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

  if (!SpeechRec) {
    onError("Please use Chrome or Edge to test microphone pronunciation.");
    return () => {};
  }

  const recognition = new SpeechRec();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const cleanTarget = normalize(targetText);

  recognition.onresult = (event: any) => {
    const alternatives: string[] = [];
    const resultList = event.results?.[0];
    if (resultList) {
      for (let i = 0; i < resultList.length; i++) {
        alternatives.push(normalize(resultList[i].transcript || ""));
      }
    }

    const spokenRaw = event.results?.[0]?.[0]?.transcript || "";
    const exactHit = alternatives.some(
      (alt) => alt === cleanTarget || alt.includes(cleanTarget),
    );

    if (exactHit) {
      onResult({ transcript: spokenRaw, isMatch: true, accuracy: 100 });
      return;
    }

    // Tính độ khớp từng từ nếu là cụm từ
    const targetWords = cleanTarget.split(" ");
    const spokenWords = (alternatives[0] || "").split(" ");
    const matchedCount = targetWords.filter((w) =>
      spokenWords.includes(w),
    ).length;
    const accuracy = Math.round(
      (matchedCount / Math.max(1, targetWords.length)) * 100,
    );

    onResult({
      transcript: spokenRaw,
      isMatch: accuracy >= 75,
      accuracy,
    });
  };

  recognition.onerror = () => {
    onError("Could not hear clearly. Please check mic permission and try again!");
  };

  recognition.start();
  return () => {
    try {
      recognition.stop();
    } catch {
      // Ignore stop error
    }
  };
}