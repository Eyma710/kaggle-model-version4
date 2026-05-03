'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Upload, FileText, Loader2, Download, Search, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface AnalysisResult {
  summary: string
  key_points: string[]
  legal_issues: string[]
  recommendations: string[]
  relevant_laws: string[]
}

export default function PDFAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [extractedText, setExtractedText] = useState('')
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [isExtracting, setIsExtracting] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
      setError('')
      setExtractedText('')
      setAnalysis(null)
    } else {
      setError('من فضلك اختر ملف PDF صالح')
    }
  }

  const extractPDFText = async () => {
    if (!file) return

    setIsExtracting(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) throw new Error('فشل استخراج النص')

      const data = await response.json()
      setExtractedText(data.text)
    } catch (err) {
      setError('حدث خطأ في استخراج النص من الملف')
    } finally {
      setIsExtracting(false)
    }
  }

  const analyzeDocument = async () => {
    if (!extractedText) return

    setIsAnalyzing(true)
    setError('')

    try {
      const response = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: extractedText })
      })

      if (!response.ok) throw new Error('فشل تحليل المستند')

      const data = await response.json()
      setAnalysis(data.analysis)
    } catch (err) {
      setError('حدث خطأ في تحليل المستند')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const downloadReport = () => {
    if (!analysis) return

    const report = `
تقرير التحليل القانوني
===================

الملخص:
${analysis.summary}

النقاط الرئيسية:
${analysis.key_points.map((p, i) => `${i + 1}. ${p}`).join('\n')}

القضايا القانونية المحتملة:
${analysis.legal_issues.map((p, i) => `${i + 1}. ${p}`).join('\n')}

التوصيات:
${analysis.recommendations.map((p, i) => `${i + 1}. ${p}`).join('\n')}

القوانين ذات الصلة:
${analysis.relevant_laws.map((p, i) => `${i + 1}. ${p}`).join('\n')}

---
تم الإنشاء بواسطة: المستشار القانوني المصري الذكي
التاريخ: ${new Date().toLocaleDateString('ar-EG')}
    `

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `legal-analysis-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50" dir="rtl">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  محلل المستندات القانونية
                </h1>
                <p className="text-sm text-slate-600">
                  رفع وتحليل الملفات القانونية بالذكاء الاصطناعي
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/">
                <Button variant="outline" size="sm">
                  💬 المحادثة
                </Button>
              </Link>
              <Link href="/lawyer-dashboard">
                <Button variant="outline" size="sm">
                  📊 Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                رفع المستند
              </CardTitle>
              <CardDescription>
                ارفع ملف PDF قانوني لتحليله واستخراج المعلومات منه
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* File Input */}
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="pdf-upload"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                  <p className="text-sm font-medium text-slate-700 mb-1">
                    اضغط لرفع ملف PDF
                  </p>
                  <p className="text-xs text-slate-500">
                    أو اسحب وأفلت الملف هنا
                  </p>
                </label>
              </div>

              {file && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{file.name}</p>
                      <p className="text-xs text-slate-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={extractPDFText}
                    disabled={isExtracting}
                    size="sm"
                  >
                    {isExtracting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'استخراج النص'
                    )}
                  </Button>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Extracted Text */}
              {extractedText && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    النص المستخرج
                  </label>
                  <Textarea
                    value={extractedText}
                    onChange={(e) => setExtractedText(e.target.value)}
                    className="min-h-[300px] text-right font-arabic"
                    dir="rtl"
                    placeholder="سيتم عرض النص المستخرج هنا..."
                  />
                  <Button
                    onClick={analyzeDocument}
                    disabled={isAnalyzing}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin ml-2" />
                        جاري التحليل...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 ml-2" />
                        تحليل المستند
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Analysis Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                نتائج التحليل
              </CardTitle>
              <CardDescription>
                التحليل القانوني الشامل للمستند
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!analysis ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500">
                    ارفع مستند PDF وقم بتحليله لعرض النتائج
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      📝 الملخص
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg">
                      {analysis.summary}
                    </p>
                  </div>

                  {/* Key Points */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      ⭐ النقاط الرئيسية
                    </h3>
                    <ul className="space-y-2">
                      {analysis.key_points.map((point, idx) => (
                        <li key={idx} className="text-sm text-slate-700 flex gap-2">
                          <span className="text-blue-600">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Legal Issues */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      ⚖️ القضايا القانونية
                    </h3>
                    <ul className="space-y-2">
                      {analysis.legal_issues.map((issue, idx) => (
                        <li key={idx} className="text-sm text-slate-700 flex gap-2">
                          <span className="text-red-600">•</span>
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      💡 التوصيات
                    </h3>
                    <ul className="space-y-2">
                      {analysis.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-sm text-slate-700 flex gap-2">
                          <span className="text-green-600">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Relevant Laws */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      📚 القوانين ذات الصلة
                    </h3>
                    <ul className="space-y-2">
                      {analysis.relevant_laws.map((law, idx) => (
                        <li key={idx} className="text-sm text-slate-700 flex gap-2">
                          <span className="text-blue-600">•</span>
                          <span>{law}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Download Button */}
                  <Button
                    onClick={downloadReport}
                    className="w-full"
                    variant="outline"
                  >
                    <Download className="w-4 h-4 ml-2" />
                    تحميل التقرير
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
