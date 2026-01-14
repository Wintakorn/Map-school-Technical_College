import React, { Component } from 'react'

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasWebGLError: false,
      errorType: null 
    }
  }

  componentDidMount() {
    // ตรวจสอบ WebGL support
    this.checkWebGLSupport()
    
    // ตั้งค่า event listener สำหรับ WebGL context lost
    if (this.canvasRef) {
      this.canvasRef.addEventListener('webglcontextlost', this.handleContextLost)
      this.canvasRef.addEventListener('webglcontextrestored', this.handleContextRestored)
    }
  }

  componentWillUnmount() {
    if (this.canvasRef) {
      this.canvasRef.removeEventListener('webglcontextlost', this.handleContextLost)
      this.canvasRef.removeEventListener('webglcontextrestored', this.handleContextRestored)
    }
  }

  checkWebGLSupport = () => {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    
    if (!gl) {
      this.setState({ 
        hasWebGLError: true,
        errorType: 'NO_WEBGL_SUPPORT'
      })
    }
  }

  handleContextLost = (event) => {
    event.preventDefault()
    this.setState({ 
      hasWebGLError: true,
      errorType: 'CONTEXT_LOST'
    })
    console.warn('WebGL context lost')
  }

  handleContextRestored = () => {
    this.setState({ 
      hasWebGLError: false,
      errorType: null 
    })
    console.log('WebGL context restored')
  }

  handleRetry = () => {
    this.setState({ 
      hasWebGLError: false,
      errorType: null 
    })
    
    if (this.props.onRetry) {
      this.props.onRetry()
    }
  }

  renderFallback2D = () => {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8f9fa'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          maxWidth: '500px'
        }}>
          <h1 style={{ color: '#6b7280', marginBottom: '20px' }}>⚠️</h1>
          <h2 style={{ color: '#374151', marginBottom: '15px' }}>
            {this.state.errorType === 'NO_WEBGL_SUPPORT' 
              ? 'เบราว์เซอร์ไม่รองรับกราฟิก 3D'
              : 'กราฟิก 3D เกิดปัญหา'}
          </h2>
          
          <p style={{ color: '#6b7280', marginBottom: '25px', lineHeight: '1.6' }}>
            {this.state.errorType === 'NO_WEBGL_SUPPORT'
              ? 'เบราว์เซอร์ของคุณไม่รองรับ WebGL กรุณาใช้ Chrome, Firefox หรือ Edge เวอร์ชันล่าสุด'
              : 'ระบบกราฟิก 3D เกิดปัญหา ขณะนี้กำลังแสดงแผนที่ 2D แทน'
            }
          </p>
          
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button
              onClick={this.handleRetry}
              style={{
                background: '#4f46e5',
                color: 'white',
                border: 'none',
                padding: '10px 25px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              ลองอีกครั้ง
            </button>
            
            <button
              onClick={this.props.onSwitchTo2D}
              style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                padding: '10px 25px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              ใช้แผนที่ 2D
            </button>
          </div>
          
          <div style={{ marginTop: '30px', fontSize: '12px', color: '#9ca3af' }}>
            <p>แนะนำเบราว์เซอร์ที่รองรับ:</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '10px' }}>
              <span>✅ Chrome 60+</span>
              <span>✅ Firefox 55+</span>
              <span>✅ Edge 79+</span>
              <span>✅ Safari 11+</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  render() {
    if (this.state.hasWebGLError) {
      return this.renderFallback2D()
    }

    // Pass canvas ref to children
    return React.cloneElement(this.props.children, {
      ref: (ref) => {
        if (ref) {
          this.canvasRef = ref
        }
      }
    })
  }
}

export default ThreeErrorBoundary