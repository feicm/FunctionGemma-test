# FunctionGemma Test Application

这是一个使用 Ollama 运行 functiongemma 模型的测试应用，包含命令行工具和 Web 界面两种使用方式。

## 前置要求

1. 已安装 Node.js (v18 或更高版本)
2. 已安装 Ollama
3. 已安装 functiongemma 模型：
   ```bash
   ollama pull functiongemma
   ```

## 安装依赖

```bash
npm install
# 或
yarn install
```

## 运行应用

### 🌐 Web 界面（推荐）

启动 Web 服务器，在浏览器中打开 `http://localhost:3000` 进行交互式测试：

```bash
npm run server
# 或
npm start
# 或
npx tsx server.ts
```

Web 界面功能：
- 📝 输入任意指令测试不同工具
- 📋 查看可用工具列表
- 💬 实时显示对话历史和工具调用过程
- 🎨 现代化深色主题界面（使用 Tailwind CSS）
- 🔍 显示原始 API 响应数据（便于调试）

### 💻 命令行工具

```bash
npm run tool
# 或
npx tsx tool.ts
```

## 环境变量

可以通过环境变量设置 Ollama 主机地址和服务器端口：
```bash
OLLAMA_HOST=http://localhost:11434 PORT=3000 npm run server
```

## 可用工具

1. **get_weather** - 获取指定城市的天气信息
   - 示例：`北京天气怎么样？`

2. **recharge_phone** - 为手机号充值指定金额
   - 示例：`给手机号13478787777充值199元`

3. **enable_nas_fan_smart_mode** - 打开NAS风扇智能模式
   - 示例：`打开智能模式`

4. **get_current_time** - 获取当前日期和时间
   - 示例：`现在几点了？`、`当前时间是什么？`

## 功能说明

这个应用演示了如何使用 functiongemma 模型进行工具调用：

1. 用户输入指令
2. 模型识别需要调用的工具
3. 执行工具函数获取结果
4. 将结果返回给模型
5. 模型生成最终回复

## 示例输出

```
Prompt: What is the weather in Paris?
Calling: get_weather({"city":"Paris"})

Function Result: {"city":"Paris","temperature":22,"unit":"celsius","condition":"sunny"}
Response: The weather in Paris is sunny with a temperature of 22 degrees Celsius.
```

