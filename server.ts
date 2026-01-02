/**
 * Server for FunctionGemma tool testing interface
 * Run with: npm run server or npx tsx server.ts
 */

import express from 'express';
import { readFile } from 'fs/promises';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 确保 OLLAMA_HOST 包含协议前缀
function normalizeOllamaHost(host: string): string {
  if (host.startsWith('http://') || host.startsWith('https://')) {
    return host;
  }
  return `http://${host}`;
}

const OLLAMA_HOST = normalizeOllamaHost(process.env.OLLAMA_HOST || 'localhost:11434');
const MODEL = 'functiongemma';
const PORT = process.env.PORT || 3000;

// 工具函数
function getWeather(city: string): string {
  return JSON.stringify({ city, temperature: 22, unit: 'celsius', condition: 'sunny' });
}

function rechargePhone(phone: string, price: number): string {
  return JSON.stringify({
    phone,
    price,
    status: 'success',
    message: `已成功为手机号 ${phone} 充值 ${price} 元`,
    balance: price,
    rechargeTime: new Date().toISOString(),
  });
}

function enableNasFanSmartMode(): string {
  return JSON.stringify({
    status: 'success',
    message: '已成功打开NAS风扇智能模式',
    mode: 'smart',
    description: '风扇将根据系统温度自动调节转速',
    enabledAt: new Date().toISOString(),
  });
}

function getCurrentTime(): string {
  const now = new Date();
  return JSON.stringify({
    timestamp: now.getTime(),
    iso: now.toISOString(),
    local: now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
    date: now.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' }),
    time: now.toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai' }),
    timezone: 'Asia/Shanghai',
  });
}

// 工具定义
const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: 'Get the current weather for a city.',
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'The name of the city' },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'recharge_phone',
      description: 'Recharge a phone number with a specified amount.',
      parameters: {
        type: 'object',
        properties: {
          phone: { type: 'string', description: 'The phone number to recharge' },
          price: { type: 'number', description: 'The recharge amount in yuan' },
        },
        required: ['phone', 'price'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'enable_nas_fan_smart_mode',
      description: 'Enable smart mode for NAS fan. The fan will automatically adjust speed based on system temperature.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_current_time',
      description: 'Get the current date and time information. Use this tool when users ask about the current time, date, what time it is, what day it is, what date it is, or need to know the current timestamp. Returns time in multiple formats including ISO format, local time string, date, time, and Unix timestamp. Supports timezone information.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
];

interface Message {
  role: string;
  content: string;
  tool_calls?: { function: { name: string; arguments: Record<string, any> } }[];
}

interface ChatResponse {
  message: Message;
}

async function chat(messages: Message[]): Promise<ChatResponse> {
  const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, messages, tools, stream: false }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

// 工具函数映射
const toolFunctions: Record<string, (args: any) => string> = {
  get_weather: (args: { city: string }) => getWeather(args.city),
  recharge_phone: (args: { phone: string; price: number }) => rechargePhone(args.phone, args.price),
  enable_nas_fan_smart_mode: () => enableNasFanSmartMode(),
  get_current_time: () => getCurrentTime(),
};

const app = express();

// 中间件
app.use(express.json());
app.use(express.static(join(__dirname)));

// CORS 中间件
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// API 路由
app.post('/api/chat', async (req, res) => {
  try {
    const { message: userMessage } = req.body;

    if (!userMessage) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages: Message[] = [{ role: 'user', content: userMessage }];
    const response = await chat(messages);

    const toolCalls: Array<{ name: string; arguments: any }> = [];
    const toolResults: string[] = [];

    if (response.message.tool_calls?.length) {
      for (const tool of response.message.tool_calls) {
        toolCalls.push({
          name: tool.function.name,
          arguments: tool.function.arguments,
        });

        const toolFunction = toolFunctions[tool.function.name];
        if (!toolFunction) {
          const availableTools = Object.keys(toolFunctions).join(', ');
          return res.status(400).json({ 
            error: `未知的工具: ${tool.function.name}`,
            details: `可用的工具: ${availableTools}`,
            toolName: tool.function.name
          });
        }

        try {
          const result = toolFunction(tool.function.arguments);
          toolResults.push(result);
        } catch (toolError: any) {
          return res.status(500).json({ 
            error: `工具执行失败: ${tool.function.name}`,
            details: toolError.message || '工具执行时发生错误'
          });
        }
      }

      messages.push(response.message);
      messages.push(...toolResults.map((result) => ({ role: 'tool', content: result })));

      const final = await chat(messages);

      return res.json({
        toolCalls,
        toolResults,
        finalResponse: final.message.content,
      });
    } else {
      return res.json({
        response: response.message.content,
      });
    }
  } catch (error: any) {
    console.error('Error:', error);
    const errorMessage = error.message || '内部服务器错误';
    return res.status(500).json({ 
      error: errorMessage,
      details: error.stack || '请检查服务器日志获取更多信息'
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 Ollama host: ${OLLAMA_HOST}`);
  console.log(`🤖 Model: ${MODEL}`);
});

