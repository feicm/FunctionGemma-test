/**
 * Single tool, single turn example.
 * Run with: bun run tool.ts or npx tsx tool.ts
 */

// 确保 OLLAMA_HOST 包含协议前缀
function normalizeOllamaHost(host: string): string {
  if (host.startsWith('http://') || host.startsWith('https://')) {
    return host;
  }
  return `http://${host}`;
}

const OLLAMA_HOST = normalizeOllamaHost(process.env.OLLAMA_HOST || 'localhost:11434');
const MODEL = 'functiongemma';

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
];

interface Message {
  role: string;
  content: string;
  tool_calls?: { function: { name: string; arguments: Record<string, string> } }[];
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
};

async function main() {
  const messages: Message[] = [{ role: 'user', content: '打开智能模式' }];
  console.log('Prompt:', messages[0].content);

  const response = await chat(messages);

  if (response.message.tool_calls?.length) {
    // 处理所有工具调用
    const toolResults: { role: string; content: string }[] = [];

    for (const tool of response.message.tool_calls) {
      console.log(`Calling: ${tool.function.name}(${JSON.stringify(tool.function.arguments)})\n`);

      const toolFunction = toolFunctions[tool.function.name];
      if (!toolFunction) {
        throw new Error(`Unknown tool: ${tool.function.name}`);
      }

      const result = toolFunction(tool.function.arguments);
      console.log('Function Result:', result);
      toolResults.push({ role: 'tool', content: result });
    }

    messages.push(response.message);
    messages.push(...toolResults);

    const final = await chat(messages);
    console.log('Response:', final.message.content);
  } else {
    console.log('Response:', response.message.content);
  }
}

main().catch(console.error);

