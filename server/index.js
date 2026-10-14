import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

const client = new Anthropic();

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, system } = req.body;
    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001', // para el resultado final: 'claude-sonnet-5-5'
      max_tokens: 2000,
      system,
      messages,
    });
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al llamar a la IA' });
  }
});

app.listen(3000, () => console.log('API en http://localhost:3000'));
