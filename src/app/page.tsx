'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Sparkles, Copy, Check, Loader2 } from 'lucide-react'

export default function Home() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const handleRefine = useCallback(async () => {
    if (!input.trim()) {
      setError('请输入您的想法')
      return
    }

    setIsLoading(true)
    setError('')
    setResult('')

    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idea: input }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '优化失败，请重试')
      }

      setResult(data.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : '优化失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }, [input])

  const handleCopy = useCallback(async () => {
    if (!result) return

    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('复制失败，请手动复制')
    }
  }, [result])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleRefine()
    }
  }, [handleRefine])

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <Sparkles className="w-8 h-8 text-primary-600" />
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              AI 灵感炼金术
            </h1>
          </div>
          <p className="text-gray-500 text-sm sm:text-base">
            将模糊想法转化为专业 AI 提示词
          </p>
        </header>

        <div className="space-y-4">
          <div className="relative">
            <Textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setError('')
              }}
              onKeyDown={handleKeyDown}
              placeholder="在这里输入您的想法...&#10;&#10;例如：我想写一篇关于人工智能的文章"
              className="min-h-[140px] sm:min-h-[160px] text-base leading-relaxed"
              disabled={isLoading}
            />
            <div className="absolute bottom-3 right-3 text-xs text-gray-400">
              {input.length > 0 && `${input.length} 字`}
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm px-1">{error}</p>
          )}

          <Button
            onClick={handleRefine}
            disabled={isLoading || !input.trim()}
            size="lg"
            className="w-full h-12 sm:h-14 text-base font-medium shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all duration-200"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                正在炼金中...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                一键精炼
              </>
            )}
          </Button>

          {result && (
            <Card className="mt-6 border-primary-100 bg-gradient-to-b from-white to-primary-50/30">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary-600" />
                    优化后的提示词
                  </h2>
                  <Button
                    onClick={handleCopy}
                    variant="outline"
                    size="sm"
                    className="h-8 px-3"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-1 text-green-600" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-1" />
                        复制
                      </>
                    )}
                  </Button>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-100">
                  <pre className="whitespace-pre-wrap text-sm sm:text-base text-gray-700 leading-relaxed font-sans">
                    {result}
                  </pre>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <footer className="mt-12 text-center text-xs text-gray-400">
          <p>基于 COSTAR 框架优化提示词</p>
          <p className="mt-1">按 Ctrl/Cmd + Enter 快速提交</p>
        </footer>
      </div>
    </main>
  )
}
