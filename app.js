// 工具定义
const tools = [
  {
    name: 'get_weather',
    description: '获取指定城市的天气信息',
    example: '北京天气怎么样？',
    icon: '🌤️',
  },
  {
    name: 'recharge_phone',
    description: '为手机号充值指定金额',
    example: '给手机号13478787777充值199元',
    icon: '📱',
  },
  {
    name: 'enable_nas_fan_smart_mode',
    description: '打开NAS风扇智能模式',
    example: '打开智能模式',
    icon: '🌀',
  },
  {
    name: 'get_current_time',
    description: '获取当前日期和时间',
    example: '现在几点了？',
    icon: '🕐',
  },
];

// 初始化工具列表
function initToolsList() {
  const toolsList = document.getElementById('toolsList');
  toolsList.innerHTML = tools
    .map(
      (tool) => `
    <div class="group cursor-pointer rounded-lg border border-slate-700/50 bg-slate-800/30 p-3 transition-all duration-200 hover:border-primary-500/50 hover:bg-slate-800/50 hover:shadow-lg hover:shadow-primary-500/10">
      <div class="mb-1.5 flex items-center gap-2">
        <div class="flex h-6 w-6 items-center justify-center rounded bg-primary-500/20 text-xs">
          <svg class="h-3.5 w-3.5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <span class="font-mono text-xs font-semibold text-primary-400">${tool.name}</span>
      </div>
      <p class="text-xs text-slate-400">${tool.description}</p>
      <p class="mt-1.5 text-xs text-slate-500 italic">示例: "${tool.example}"</p>
    </div>
  `
    )
    .join('');
}

// 添加消息到聊天历史
function addMessage(role, content, toolCall = null) {
  const chatHistory = document.getElementById('chatHistory');
  const welcomeMessage = chatHistory.querySelector('.welcome-message');
  if (welcomeMessage) {
    welcomeMessage.remove();
  }

  const container = chatHistory.querySelector('.mx-auto.max-w-4xl') || chatHistory;
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `mb-4 flex ${role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`;

  if (toolCall) {
    // 显示工具调用信息
    const toolCallDiv = document.createElement('div');
    toolCallDiv.className = 'w-full max-w-2xl rounded-lg border border-primary-500/30 bg-primary-500/10 p-4 font-mono text-xs';
    toolCallDiv.innerHTML = `
      <div class="mb-2 flex items-center gap-2">
        <svg class="h-4 w-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span class="font-semibold text-primary-400">调用工具: ${toolCall.name}</span>
      </div>
      <div class="rounded bg-slate-900/50 p-2 text-slate-300">
        <span class="text-slate-500">参数:</span>
        <pre class="mt-1 whitespace-pre-wrap break-words">${JSON.stringify(toolCall.arguments, null, 2)}</pre>
      </div>
    `;
    messageDiv.appendChild(toolCallDiv);
  }

  if (content) {
    const contentDiv = document.createElement('div');
    
    if (role === 'user') {
      contentDiv.className = 'max-w-2xl rounded-2xl rounded-tr-sm bg-primary-600 px-4 py-3 text-sm text-white shadow-lg';
      contentDiv.textContent = content;
    } else if (role === 'tool') {
      contentDiv.className = 'w-full max-w-2xl rounded-lg border border-slate-700 bg-slate-800/50 p-4 font-mono text-xs';
      try {
        const parsed = JSON.parse(content);
        contentDiv.innerHTML = `
          <div class="mb-2 flex items-center gap-2 text-slate-400">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>工具返回结果</span>
          </div>
          <pre class="whitespace-pre-wrap break-words text-slate-300">${JSON.stringify(parsed, null, 2)}</pre>
        `;
      } catch {
        contentDiv.innerHTML = `
          <div class="mb-2 flex items-center gap-2 text-slate-400">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>工具返回结果</span>
          </div>
          <pre class="whitespace-pre-wrap break-words text-slate-300">${content}</pre>
        `;
      }
    } else {
      contentDiv.className = 'max-w-2xl rounded-2xl rounded-tl-sm bg-slate-800 px-4 py-3 text-sm text-slate-100 shadow-lg';
      contentDiv.textContent = content;
    }
    
    messageDiv.appendChild(contentDiv);
  }

  container.appendChild(messageDiv);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 显示错误消息
function showError(message, details = null) {
  const chatHistory = document.getElementById('chatHistory');
  const container = chatHistory.querySelector('.mx-auto.max-w-4xl') || chatHistory;
  
  const errorDiv = document.createElement('div');
  errorDiv.className = 'mb-4 rounded-lg border border-red-500/50 bg-red-500/10 p-4 animate-fade-in';
  
  errorDiv.innerHTML = `
    <div class="flex items-start gap-3">
      <svg class="h-5 w-5 flex-shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <div class="font-semibold text-red-400">错误</div>
        <div class="mt-1 text-sm text-red-300">${message}</div>
        ${details ? `<div class="mt-2 rounded bg-red-500/10 p-2 font-mono text-xs text-red-400">${details}</div>` : ''}
      </div>
    </div>
  `;
  
  container.appendChild(errorDiv);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 显示加载状态
function showLoading() {
  const chatHistory = document.getElementById('chatHistory');
  const container = chatHistory.querySelector('.mx-auto.max-w-4xl') || chatHistory;
  const welcomeMessage = chatHistory.querySelector('.welcome-message');
  if (welcomeMessage) {
    welcomeMessage.remove();
  }
  
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'mb-4 flex justify-start animate-fade-in';
  loadingDiv.id = 'loadingMessage';
  loadingDiv.innerHTML = `
    <div class="max-w-2xl rounded-2xl rounded-tl-sm bg-slate-800 px-4 py-3 text-sm text-slate-400">
      <div class="flex items-center gap-2">
        <svg class="h-4 w-4 animate-spin text-primary-400" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>正在处理...</span>
      </div>
    </div>
  `;
  container.appendChild(loadingDiv);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 移除加载状态
function removeLoading() {
  const loadingMessage = document.getElementById('loadingMessage');
  if (loadingMessage) {
    loadingMessage.remove();
  }
}

// 发送消息到后端
async function sendMessage(userInput) {
  if (!userInput.trim()) return;

  // 添加用户消息
  addMessage('user', userInput);

  // 显示加载状态
  showLoading();

  // 禁用输入
  const inputField = document.getElementById('userInput');
  const sendButton = document.getElementById('sendButton');
  inputField.disabled = true;
  sendButton.disabled = true;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userInput,
      }),
    });

    const data = await response.json();

    removeLoading();

    // 先原样显示原始数据
    const chatHistory = document.getElementById('chatHistory');
    const container = chatHistory.querySelector('.mx-auto.max-w-4xl') || chatHistory;
    const rawDataDiv = document.createElement('div');
    rawDataDiv.className = 'mb-2 flex justify-start opacity-60';
    const rawDataContent = document.createElement('div');
    rawDataContent.className = 'w-full max-w-2xl rounded-lg border border-slate-700/50 bg-slate-800/30 p-3 font-mono text-xs';
    rawDataContent.innerHTML = `
      <div class="mb-1 text-xs text-slate-500">原始数据:</div>
      <pre class="whitespace-pre-wrap break-words text-slate-400">${JSON.stringify(data, null, 2)}</pre>
    `;
    rawDataDiv.appendChild(rawDataContent);
    container.appendChild(rawDataDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // 检查是否有错误
    if (!response.ok || data.error) {
      const errorMessage = data.error || `服务器错误: ${response.status}`;
      const errorDetails = data.details || null;
      showError(errorMessage, errorDetails);
      return;
    }

    // 显示工具调用信息
    if (data.toolCalls && data.toolCalls.length > 0) {
      data.toolCalls.forEach((toolCall) => {
        addMessage('assistant', '', toolCall);
      });
    }

    // 显示工具结果
    if (data.toolResults && data.toolResults.length > 0) {
      data.toolResults.forEach((result) => {
        addMessage('tool', result);
      });
    }

    // 显示最终回复
    if (data.finalResponse) {
      addMessage('assistant', data.finalResponse);
    } else if (data.response) {
      addMessage('assistant', data.response);
    }
  } catch (error) {
    removeLoading();
    const errorMessage = error.message || '网络错误，请检查连接';
    showError(errorMessage);
    console.error('Error:', error);
  } finally {
    // 恢复输入
    inputField.disabled = false;
    sendButton.disabled = false;
    inputField.value = '';
    inputField.focus();
  }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  initToolsList();

  const inputField = document.getElementById('userInput');
  const sendButton = document.getElementById('sendButton');

  // 发送按钮点击事件
  sendButton.addEventListener('click', () => {
    const userInput = inputField.value.trim();
    if (userInput) {
      sendMessage(userInput);
    }
  });

  // 输入框键盘事件
  inputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const userInput = inputField.value.trim();
      if (userInput) {
        sendMessage(userInput);
      }
    }
  });

  // 自动聚焦输入框
  inputField.focus();
});

