'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, FileText, TrendingUp, Clock, Scale, 
  MessageSquare, CheckCircle2, AlertCircle, Calendar,
  BarChart3, PieChart, Download, Plus
} from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

interface Stat {
  title: string
  value: string
  change: string
  icon: any
  color: string
}

interface Consultation {
  id: string
  client: string
  topic: string
  status: 'pending' | 'in-progress' | 'completed'
  date: string
  priority: 'high' | 'medium' | 'low'
}

interface Case {
  id: string
  title: string
  client: string
  type: string
  status: string
  nextHearing: string
}

export default function LawyerDashboard() {
  const [timeRange, setTimeRange] = useState('week')

  const stats: Stat[] = [
    {
      title: 'إجمالي الاستشارات',
      value: '342',
      change: '+12%',
      icon: MessageSquare,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'القضايا النشطة',
      value: '28',
      change: '+3',
      icon: Scale,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      title: 'العملاء الجدد',
      value: '45',
      change: '+18%',
      icon: Users,
      color: 'bg-green-100 text-green-600'
    },
    {
      title: 'معدل الإنجاز',
      value: '94%',
      change: '+2%',
      icon: TrendingUp,
      color: 'bg-amber-100 text-amber-600'
    }
  ]

  const recentConsultations: Consultation[] = [
    {
      id: '1',
      client: 'أحمد محمد علي',
      topic: 'قضية نفقة وحضانة',
      status: 'in-progress',
      date: '2024-05-03',
      priority: 'high'
    },
    {
      id: '2',
      client: 'فاطمة حسن',
      topic: 'نزاع عقاري',
      status: 'pending',
      date: '2024-05-02',
      priority: 'medium'
    },
    {
      id: '3',
      client: 'محمود السيد',
      topic: 'قضية عمالية',
      status: 'completed',
      date: '2024-05-01',
      priority: 'low'
    },
    {
      id: '4',
      client: 'سارة أحمد',
      topic: 'عقد تجاري',
      status: 'in-progress',
      date: '2024-04-30',
      priority: 'high'
    }
  ]

  const activeCases: Case[] = [
    {
      id: 'C001',
      title: 'قضية حضانة رقم 2024/156',
      client: 'أحمد محمد',
      type: 'أحوال شخصية',
      status: 'جلسة قادمة',
      nextHearing: '2024-05-15'
    },
    {
      id: 'C002',
      title: 'نزاع عقاري - شقة المعادي',
      client: 'فاطمة حسن',
      type: 'عقارات',
      status: 'انتظار الحكم',
      nextHearing: '2024-05-20'
    },
    {
      id: 'C003',
      title: 'قضية فصل تعسفي',
      client: 'محمود السيد',
      type: 'عمالي',
      status: 'تحت المراجعة',
      nextHearing: '2024-05-25'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700'
      case 'in-progress': return 'bg-blue-100 text-blue-700'
      case 'pending': return 'bg-amber-100 text-amber-700'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700'
      case 'medium': return 'bg-orange-100 text-orange-700'
      case 'low': return 'bg-green-100 text-green-700'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'مكتمل'
      case 'in-progress': return 'قيد التنفيذ'
      case 'pending': return 'معلق'
      default: return status
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'عالية'
      case 'medium': return 'متوسطة'
      case 'low': return 'منخفضة'
      default: return priority
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50" dir="rtl">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  لوحة تحكم المحامين
                </h1>
                <p className="text-sm text-slate-600">
                  إدارة المكتب القانوني والقضايا
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/">
                <Button variant="outline" size="sm">
                  💬 المحادثة
                </Button>
              </Link>
              <Link href="/pdf-analyzer">
                <Button variant="outline" size="sm">
                  📄 محلل PDF
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {stat.change}
                  </Badge>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-1">
                  {stat.value}
                </h3>
                <p className="text-sm text-slate-600">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="consultations">الاستشارات</TabsTrigger>
            <TabsTrigger value="cases">القضايا</TabsTrigger>
            <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Recent Consultations */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>الاستشارات الأخيرة</CardTitle>
                    <CardDescription>آخر 4 استشارات قانونية</CardDescription>
                  </div>
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 ml-1" />
                    جديد
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentConsultations.map((consultation) => (
                      <div
                        key={consultation.id}
                        className="border-b pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-medium text-slate-900 mb-1">
                              {consultation.client}
                            </h4>
                            <p className="text-sm text-slate-600 mb-2">
                              {consultation.topic}
                            </p>
                            <div className="flex gap-2">
                              <Badge className={getStatusColor(consultation.status)}>
                                {getStatusText(consultation.status)}
                              </Badge>
                              <Badge className={getPriorityColor(consultation.priority)}>
                                {getPriorityText(consultation.priority)}
                              </Badge>
                            </div>
                          </div>
                          <span className="text-xs text-slate-500">
                            {new Date(consultation.date).toLocaleDateString('ar-EG')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Active Cases */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>القضايا النشطة</CardTitle>
                    <CardDescription>القضايا قيد المتابعة</CardDescription>
                  </div>
                  <Button size="sm" variant="outline">
                    عرض الكل
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activeCases.map((case_) => (
                      <div
                        key={case_.id}
                        className="border rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {case_.id}
                              </Badge>
                              <h4 className="font-medium text-slate-900">
                                {case_.title}
                              </h4>
                            </div>
                            <p className="text-sm text-slate-600 mb-2">
                              العميل: {case_.client}
                            </p>
                            <div className="flex gap-2 items-center">
                              <Badge variant="secondary" className="text-xs">
                                {case_.type}
                              </Badge>
                              <Badge className="bg-blue-100 text-blue-700 text-xs">
                                {case_.status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
                          <Calendar className="w-3 h-3" />
                          <span>الجلسة القادمة: {new Date(case_.nextHearing).toLocaleDateString('ar-EG')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>الإجراءات السريعة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button className="h-20 flex flex-col gap-2" variant="outline">
                    <Plus className="w-5 h-5" />
                    <span className="text-sm">استشارة جديدة</span>
                  </Button>
                  <Button className="h-20 flex flex-col gap-2" variant="outline">
                    <FileText className="w-5 h-5" />
                    <span className="text-sm">قضية جديدة</span>
                  </Button>
                  <Button className="h-20 flex flex-col gap-2" variant="outline">
                    <Users className="w-5 h-5" />
                    <span className="text-sm">عميل جديد</span>
                  </Button>
                  <Button className="h-20 flex flex-col gap-2" variant="outline">
                    <Download className="w-5 h-5" />
                    <span className="text-sm">تقرير شهري</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Consultations Tab */}
          <TabsContent value="consultations">
            <Card>
              <CardHeader>
                <CardTitle>جميع الاستشارات</CardTitle>
                <CardDescription>سجل كامل للاستشارات القانونية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-slate-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>سيتم عرض جميع الاستشارات هنا</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cases Tab */}
          <TabsContent value="cases">
            <Card>
              <CardHeader>
                <CardTitle>إدارة القضايا</CardTitle>
                <CardDescription>تتبع وإدارة جميع القضايا</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-slate-500">
                  <Scale className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>سيتم عرض جميع القضايا هنا</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>الإحصائيات الشهرية</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-slate-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>سيتم عرض الرسوم البيانية هنا</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>توزيع القضايا</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-slate-500">
                    <PieChart className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>سيتم عرض التوزيع هنا</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
