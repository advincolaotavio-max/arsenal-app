const argumentInput = document.getElementById("argument");
const counter = document.getElementById("counter");
const generateBtn = document.getElementById("generate");
const errorBox = document.getElementById("error");
const results = document.getElementById("results");
const newArgumentBtn = document.getElementById("newArgument");

argumentInput.addEventListener("input", () => {
  counter.textContent = `${argumentInput.value.length} / 4000`;
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
}

generateBtn.addEventListener("click", async () => {
  const argument = argumentInput.value.trim();
  hideError();

  if (!argument) {
    showError("Digite o argumento que usaram contra você.");
    argumentInput.focus();
    return;
  }

  generateBtn.disabled = true;
  generateBtn.innerHTML = "⏳ GERANDO...";

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ argument })
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Erro ao gerar respostas.");

    document.getElementById("rationalText").textContent = data.racional;
    document.getElementById("directText").textContent = data.direta;
    document.getElementById("sarcasticText").textContent = data.sarcastica;

    results.classList.remove("hidden");
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showError(error.message || "Não foi possível gerar as respostas.");
  } finally {
    generateBtn.disabled = false;
    generateBtn.innerHTML = "<span>⚡</span> GERAR RESPOSTAS";
  }
});

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const text = document.getElementById(button.dataset.copy).textContent;
    try {
      await navigator.clipboard.writeText(text);
      const old = button.textContent;
      button.textContent = "✓ Copiado!";
      setTimeout(() => button.textContent = old, 1400);
    } catch {
      showError("Não consegui copiar automaticamente. Selecione e copie o texto manualmente.");
    }
  });
});

newArgumentBtn.addEventListener("click", () => {
  results.classList.add("hidden");
  argumentInput.value = "";
  counter.textContent = "0 / 4000";
  hideError();
  argumentInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
