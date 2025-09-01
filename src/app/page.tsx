'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Settings, 
  Minimize2, 
  Maximize2, 
  X, 
  Clock, 
  Wifi, 
  Battery, 
  Volume2,
  Search,
  Calendar,
  Cloud,
  Calculator,
  Music,
  MessageSquare,
  Monitor
} from 'lucide-react'

export default function DesktopApp() {
  const [isPinned, setIsPinned] = useState(true)
  const [isMinimized, setIsMinimized] = useState(false)
  const [position, setPosition] = useState({ x: 20, y: 20 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [activeTool, setActiveTool] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [edgePosition, setEdgePosition] = useState<'none' | 'left' | 'right' | 'top' | 'bottom'>('none')
  const [isHidden, setIsHidden] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  
  const appRef = useRef<HTMLDivElement>(null)
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const edgeThreshold = 30 // 边缘检测阈值（像素）

  // 置顶功能
  useEffect(() => {
    if (isPinned && appRef.current) {
      appRef.current.style.zIndex = '9999'
    }
  }, [isPinned])

  // 检测边缘位置
  const detectEdgePosition = (x: number, y: number, width: number, height: number) => {
    const screenWidth = window.innerWidth
    const screenHeight = window.innerHeight
    
    if (x <= edgeThreshold) return 'left'
    if (x + width >= screenWidth - edgeThreshold) return 'right'
    if (y <= edgeThreshold) return 'top'
    if (y + height >= screenHeight - edgeThreshold) return 'bottom'
    return 'none'
  }

  // 吸附到边缘
  const snapToEdge = (x: number, y: number, width: number, height: number, edge: 'left' | 'right' | 'top' | 'bottom') => {
    const screenWidth = window.innerWidth
    const screenHeight = window.innerHeight
    
    switch (edge) {
      case 'left':
        return { x: 0, y }
      case 'right':
        return { x: screenWidth - width, y }
      case 'top':
        return { x, y: 0 }
      case 'bottom':
        return { x, y: screenHeight - height }
      default:
        return { x, y }
    }
  }

  // 处理鼠标移动
  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && appRef.current) {
      const newX = e.clientX - dragOffset.x
      const newY = e.clientY - dragOffset.y
      
      const appWidth = appRef.current.offsetWidth || 400
      const appHeight = appRef.current.offsetHeight || 60
      
      // 限制在屏幕范围内
      const maxX = window.innerWidth - appWidth
      const maxY = window.innerHeight - appHeight
      
      const clampedX = Math.max(0, Math.min(newX, maxX))
      const clampedY = Math.max(0, Math.min(newY, maxY))
      
      // 检测边缘位置
      const edge = detectEdgePosition(clampedX, clampedY, appWidth, appHeight)
      
      // 如果靠近边缘，自动吸附
      let finalPosition = { x: clampedX, y: clampedY }
      if (edge !== 'none') {
        finalPosition = snapToEdge(clampedX, clampedY, appWidth, appHeight, edge)
      }
      
      setPosition(finalPosition)
      setEdgePosition(edge)
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // 拖拽功能
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return
    
    setIsDragging(true)
    setIsHidden(false) // 拖拽时显示完整窗口
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    })
  }

  // 边缘隐藏功能
  useEffect(() => {
    if (edgePosition !== 'none' && !isDragging && !isHovering) {
      hideTimeoutRef.current = setTimeout(() => {
        setIsHidden(true)
      }, 2000) // 2秒后自动隐藏
    }

    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current)
      }
    }
  }, [edgePosition, isDragging, isHovering])

  // 鼠标悬停处理
  const handleMouseEnter = () => {
    setIsHovering(true)
    setIsHidden(false)
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
    if (edgePosition !== 'none' && !isDragging) {
      hideTimeoutRef.current = setTimeout(() => {
        setIsHidden(true)
      }, 1000) // 1秒后隐藏
    }
  }

  // 计算隐藏状态下的位置
  const getHiddenPosition = () => {
    if (!appRef.current || !isHidden) return position
    
    const appWidth = appRef.current.offsetWidth || 400
    const appHeight = appRef.current.offsetHeight || 60
    
    switch (edgePosition) {
      case 'left':
        return { x: -appWidth + 10, y: position.y }
      case 'right':
        return { x: window.innerWidth - 10, y: position.y }
      case 'top':
        return { x: position.x, y: -appHeight + 10 }
      case 'bottom':
        return { x: position.x, y: window.innerHeight - 10 }
      default:
        return position
    }
  }

  // 获取当前显示位置
  const getDisplayPosition = () => {
    return isHidden ? getHiddenPosition() : position
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset])

  // 获取当前时间
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const [currentTime, setCurrentTime] = useState(getCurrentTime())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(getCurrentTime())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // 工具组件
  const tools = [
    { id: 'search', icon: Search, name: '搜索' },
    { id: 'calendar', icon: Calendar, name: '日历' },
    { id: 'weather', icon: Cloud, name: '天气' },
    { id: 'calculator', icon: Calculator, name: '计算器' },
    { id: 'music', icon: Music, name: '音乐' },
    { id: 'chat', icon: MessageSquare, name: '聊天' },
    { id: 'monitor', icon: Monitor, name: '显示器' }
  ]

  const renderToolContent = () => {
    switch (activeTool) {
      case 'search':
        return (
          <div className="p-4 space-y-4">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜索应用、文件或设置..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
            </div>
            {searchQuery && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">搜索结果:</p>
                <div className="space-y-1">
                  <div className="p-2 hover:bg-accent rounded cursor-pointer">
                    <p className="text-sm">设置</p>
                  </div>
                  <div className="p-2 hover:bg-accent rounded cursor-pointer">
                    <p className="text-sm">计算器</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      case 'calculator':
        return (
          <div className="p-4">
            <div className="bg-muted p-4 rounded-lg mb-4">
              <div className="text-right text-2xl font-mono">0</div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='].map((btn) => (
                <Button key={btn} variant="outline" className="h-12">
                  {btn}
                </Button>
              ))}
            </div>
          </div>
        )
      case 'calendar':
        return (
          <div className="p-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">
                {new Date().toLocaleDateString('zh-CN', { 
                  year: 'numeric', 
                  month: 'long' 
                })}
              </h3>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
                <div key={day} className="p-1 text-muted-foreground">{day}</div>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const day = i - new Date().getDate() + 1
                const isToday = i === new Date().getDate()
                return (
                  <div 
                    key={i} 
                    className={`p-1 rounded cursor-pointer ${
                      isToday ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                    }`}
                  >
                    {day > 0 && day <= 31 ? day : ''}
                  </div>
                )
              })}
            </div>
          </div>
        )
      default:
        return (
          <div className="p-4">
            <p className="text-center text-muted-foreground">
              选择一个工具开始使用
            </p>
          </div>
        )
    }
  }

  return (
    <div 
      ref={appRef}
      className={`fixed transition-all duration-300 ${
        isMinimized ? 'w-16 h-16' : 'w-96'
      } ${isHidden && edgePosition !== 'none' ? 'hover:w-96' : ''}`}
      style={{
        left: getDisplayPosition().x,
        top: getDisplayPosition().y,
        zIndex: isPinned ? 9999 : 1000
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Card 
        className={`h-full backdrop-blur-md bg-background/80 border-border/50 shadow-lg ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${isHidden && edgePosition !== 'none' ? 'hover:shadow-xl' : ''}`}
        onMouseDown={handleMouseDown}
      >
        {/* 顶部控制栏 */}
        <div className="flex items-center justify-between p-3 border-b border-border/50">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            {!isMinimized && edgePosition !== 'none' && (
              <Badge variant="outline" className="text-xs">
                {edgePosition === 'left' && '左侧'}
                {edgePosition === 'right' && '右侧'}
                {edgePosition === 'top' && '顶部'}
                {edgePosition === 'bottom' && '底部'}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {currentTime}
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPinned(!isPinned)}
              className="h-6 w-6 p-0"
            >
              <Settings className="w-3 h-3" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-6 w-6 p-0"
            >
              {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.close()}
              className="h-6 w-6 p-0"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* 工具栏 - 在隐藏状态下只显示边缘指示器 */}
            <div className={`p-3 ${isHidden && edgePosition !== 'none' ? 'hidden hover:block' : ''}`}>
              <div className="flex flex-wrap gap-2">
                {tools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <Button
                      key={tool.id}
                      variant={activeTool === tool.id ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setActiveTool(activeTool === tool.id ? null : tool.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Icon className="w-4 h-4" />
                    </Button>
                  )
                })}
              </div>
            </div>

            <Separator className={`${isHidden && edgePosition !== 'none' ? 'hidden hover:block' : ''}`} />

            {/* 工具内容区域 */}
            <div className={`max-h-96 overflow-y-auto ${isHidden && edgePosition !== 'none' ? 'hidden hover:block' : ''}`}>
              {renderToolContent()}
            </div>

            {/* 底部状态栏 */}
            <div className={`flex items-center justify-between p-3 border-t border-border/50 text-xs text-muted-foreground ${isHidden && edgePosition !== 'none' ? 'hidden hover:block' : ''}`}>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <Wifi className="w-3 h-3" />
                  <span>WiFi</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Volume2 className="w-3 h-3" />
                  <span>音量</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Battery className="w-3 h-3" />
                  <span>85%</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>运行中</span>
              </div>
            </div>

            {/* 边缘隐藏状态下的指示器 */}
            {isHidden && edgePosition !== 'none' && (
              <div className="flex items-center justify-center p-2">
                <div className="w-1 h-8 bg-primary rounded-full"></div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}