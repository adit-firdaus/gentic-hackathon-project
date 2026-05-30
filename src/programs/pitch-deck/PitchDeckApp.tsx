import React, { useState, useRef, useEffect } from 'react'
import {
  FluentProvider,
  webLightTheme,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Button,
  Text,
  makeStyles,
  tokens,
} from '@fluentui/react-components'
import {
  MdChevronLeft,
  MdChevronRight,
  MdClear,
} from 'react-icons/md'

const useStyles = makeStyles({
  root: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  toolbar: {
    padding: '0px 4px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    minHeight: '28px',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: '24px',
  },
  slideContainer: {
    aspectRatio: '16 / 9',
    width: '100%',
    maxHeight: '100%',
    maxWidth: '100%',
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
  },
  slideContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    textAlign: 'center',
    pointerEvents: 'none', // allow clicks to pass through to canvas
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    cursor: 'crosshair',
    touchAction: 'none',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '16px',
  },
})

type Point = { x: number; y: number }
type Path = { points: Point[]; color: string; width: number }

type PageData = {
  id: string
  title: string
  subtitle: string
  paths: Path[]
}

const PREDEFINED_PAGES: PageData[] = [
  { id: '1', title: 'Welcome to Our Pitch', subtitle: 'Disrupting the industry', paths: [] },
  { id: '2', title: 'The Problem', subtitle: 'Everything is too slow and complicated.', paths: [] },
  { id: '3', title: 'The Solution', subtitle: 'An elegant, AI-driven approach.', paths: [] },
  { id: '4', title: 'Market Size', subtitle: 'TAM: $10B | SAM: $2B | SOM: $100M', paths: [] },
  { id: '5', title: 'Our Team', subtitle: 'Experienced professionals from top tech companies.', paths: [] },
]

export function PitchDeckApp(_props: { instanceId: string; data?: any }) {
  const classes = useStyles()
  
  const [pages, setPages] = useState<PageData[]>(PREDEFINED_PAGES)
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentPath, setCurrentPath] = useState<Point[]>([])
  const [currentColor, setCurrentColor] = useState('red')
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const currentPage = pages[currentPageIndex]

  // Draw paths whenever currentPage or currentPath changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Draw saved paths
    currentPage.paths.forEach(path => {
      drawPath(ctx, path.points, path.color, path.width)
    })

    // Draw current path
    if (currentPath.length > 0) {
      drawPath(ctx, currentPath, currentColor, 3)
    }
  }, [currentPage, currentPath, currentColor])

  const drawPath = (ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number) => {
    if (points.length === 0) return
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y)
    }
    ctx.stroke()
  }

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY
    
    return { x, y }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCoordinates(e)
    if (!coords) return
    setIsDrawing(true)
    setCurrentPath([coords])
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const coords = getCoordinates(e)
    if (!coords) return
    setCurrentPath(prev => [...prev, coords])
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    setIsDrawing(false)
    if (currentPath.length > 0) {
      setPages(prevPages => {
        const newPages = [...prevPages]
        newPages[currentPageIndex] = {
          ...newPages[currentPageIndex],
          paths: [
            ...newPages[currentPageIndex].paths,
            { points: currentPath, color: currentColor, width: 3 }
          ]
        }
        return newPages
      })
      setCurrentPath([])
    }
    ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
  }

  const handleNext = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(prev => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1)
    }
  }

  const handleClear = () => {
    setPages(prevPages => {
      const newPages = [...prevPages]
      newPages[currentPageIndex] = {
        ...newPages[currentPageIndex],
        paths: []
      }
      return newPages
    })
  }

  return (
    <FluentProvider theme={webLightTheme} className={classes.root}>
      <Toolbar className={classes.toolbar} size="small">
        <ToolbarButton 
          appearance={currentColor === 'red' ? 'primary' : 'subtle'}
          onClick={() => setCurrentColor('red')}
          style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px', color: currentColor === 'red' ? 'white' : 'red' }}
        >
          Red
        </ToolbarButton>
        <ToolbarButton 
          appearance={currentColor === 'blue' ? 'primary' : 'subtle'}
          onClick={() => setCurrentColor('blue')}
          style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px', color: currentColor === 'blue' ? 'white' : 'blue' }}
        >
          Blue
        </ToolbarButton>
        <ToolbarButton 
          appearance={currentColor === 'black' ? 'primary' : 'subtle'}
          onClick={() => setCurrentColor('black')}
          style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px', color: currentColor === 'black' ? 'white' : 'black' }}
        >
          Black
        </ToolbarButton>
        <ToolbarDivider />
        <ToolbarButton appearance="subtle" icon={<MdClear />} onClick={handleClear} style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>
          Clear Drawings
        </ToolbarButton>
        <ToolbarDivider />
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>
          Slide {currentPageIndex + 1} of {pages.length}
        </ToolbarButton>
      </Toolbar>
      
      <div className={classes.content}>
        <div className={classes.slideContainer}>
          <div className={classes.slideContent}>
            <Text size={800} weight="semibold" style={{ marginBottom: '16px', color: tokens.colorNeutralForeground1 }}>
              {currentPage.title}
            </Text>
            <Text size={500} style={{ color: tokens.colorNeutralForeground2 }}>
              {currentPage.subtitle}
            </Text>
          </div>
          
          <canvas
            ref={canvasRef}
            width={1920}
            height={1080}
            className={classes.canvas}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>
        
        <div className={classes.controls}>
          <Button
            icon={<MdChevronLeft size={20} />}
            onClick={handlePrev}
            disabled={currentPageIndex === 0}
          >
            Previous
          </Button>
          <Button
            icon={<MdChevronRight size={20} />}
            onClick={handleNext}
            disabled={currentPageIndex === pages.length - 1}
          >
            Next
          </Button>
        </div>
      </div>
    </FluentProvider>
  )
}
