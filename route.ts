import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, history } = body

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'السؤال مطلوب' },
        { status: 400 }
      )
    }

    // HuggingFace Space API endpoint
    const HF_SPACE_URL = process.env.NEXT_PUBLIC_HF_SPACE_URL || 'https://emani97-egyptian-legal-rag.hf.space'
    
    // Call the Gradio API
    const response = await fetch(`${HF_SPACE_URL}/call/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: [
          question,
          history || []
        ]
      })
    })

    if (!response.ok) {
      throw new Error(`HuggingFace API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Gradio returns an event_id, we need to poll for the result
    const eventId = data.event_id
    
    if (!eventId) {
      // If direct response (some Gradio configs)
      return NextResponse.json({
        answer: data.data?.[0] || 'لم يتم الحصول على إجابة'
      })
    }

    // Poll for result
    const resultResponse = await fetch(`${HF_SPACE_URL}/call/chat/${eventId}`, {
      method: 'GET'
    })

    const resultData = await resultResponse.json()
    
    return NextResponse.json({
      answer: resultData.data?.[0] || resultData
    })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { 
        error: 'حدث خطأ في الاتصال بالخادم',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
