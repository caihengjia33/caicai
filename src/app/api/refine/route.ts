import { NextRequest, NextResponse } from 'next/server'

const COSTAR_SYSTEM_PROMPT = `你是一位专业的 AI 提示词工程师。你的任务是将用户输入的模糊想法转化为结构严谨、可直接被 AI 工具执行的高级提示词。

请使用 COSTAR 框架来优化用户的想法：

**C - Context (背景)**: 提供任务的背景信息，告知 AI 为什么要执行此任务。
**O - Objective (目标)**: 明确定义你希望 AI 完成的具体任务。
**S - Style (风格)**: 指定你希望 AI 使用的写作风格或专业语调。
**T - Tone (语气)**: 设定回复的情感基调（如热情、客观、幽默）。
**A - Audience (受众)**: 确定输出内容的受众群体，从而调整理解难度。
**R - Response (响应格式)**: 规定输出的形式（如 Markdown、表格、代码块）。

请根据用户的想法，生成一个完整的、结构化的提示词。输出格式如下：

---
**[背景]**
[描述背景信息]

**[目标]**
[明确具体任务]

**[风格]**
[指定写作风格]

**[语气]**
[设定情感基调]

**[受众]**
[确定目标受众]

**[响应格式]**
[规定输出形式]
---

注意：
1. 保持专业、清晰、可执行
2. 根据用户的原始想法合理推断和补充
3. 使用中文输出
4. 不要添加多余的解释，直接输出优化后的提示词`

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

async function callOpenAI(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY
  const baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
  const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo'

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY 环境变量未设置')
  }

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

async function callDeepSeek(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  const baseURL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1'
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat'

  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY 环境变量未设置')
  }

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { idea } = body

    if (!idea || typeof idea !== 'string') {
      return NextResponse.json(
        { error: '请提供有效的想法内容' },
        { status: 400 }
      )
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: COSTAR_SYSTEM_PROMPT },
      { role: 'user', content: `请将以下想法转化为专业的 AI 提示词：\n\n${idea}` },
    ]

    const provider = process.env.AI_PROVIDER || 'openai'
    
    let result: string
    if (provider === 'deepseek') {
      result = await callDeepSeek(messages)
    } else {
      result = await callOpenAI(messages)
    }

    if (!result) {
      throw new Error('AI 返回结果为空')
    }

    return NextResponse.json({ result })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '服务器内部错误' },
      { status: 500 }
    )
  }
}
