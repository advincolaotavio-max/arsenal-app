import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "50kb" }));
app.use(express.static("."));

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

app.post("/api/generate", async (req, res) => {
  try {
    const argument = String(req.body?.argument || "").trim();

    if (!argument) {
      return res.status(400).json({ error: "Digite um argumento antes de gerar as respostas." });
    }

    if (argument.length > 4000) {
      return res.status(400).json({ error: "O argumento é muito longo. Use até 4.000 caracteres." });
    }

    if (!genAI) {
      return res.status(500).json({ error: "A chave do Gemini ainda não foi configurada no servidor." });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.8,
        responseMimeType: "application/json"
      }
    });

    const prompt = `
Você é o motor de respostas do aplicativo ARSENAL.

O usuário recebeu um argumento e quer três respostas prontas para usar em uma conversa, debate ou comentário.

ARGUMENTO DO USUÁRIO:
"""${argument}"""

Gere exatamente três respostas em português brasileiro.

1. "racional": lógica, clara e bem fundamentada. Deve responder ao ponto central sem inventar fatos.
2. "direta": curta, firme e natural, ideal para comentário ou conversa rápida.
3. "sarcastica": inteligente e irônica, sem ameaças, discurso de ódio, humilhação extrema ou incentivo a violência.

Regras:
- Não invente estatísticas, citações ou acontecimentos.
- Não trate alegações como fatos quando não houver informação suficiente.
- Responda ao argumento específico, não a uma versão genérica dele.
- As respostas devem soar como linguagem humana brasileira.
- Não inclua introduções como "Aqui está".
- Retorne somente JSON válido neste formato:
{
  "racional": "...",
  "direta": "...",
  "sarcastica": "..."
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: "A IA retornou um formato inesperado. Tente novamente." });
    }

    if (!data.racional || !data.direta || !data.sarcastica) {
      return res.status(502).json({ error: "Não foi possível gerar as três respostas. Tente novamente." });
    }

    res.json({
      racional: String(data.racional),
      direta: String(data.direta),
      sarcastica: String(data.sarcastica)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Não consegui gerar as respostas agora. Verifique sua configuração do Gemini e tente novamente."
    });
  }
});

app.listen(port, () => {
  console.log(`Arsenal rodando em http://localhost:${port}`);
});
