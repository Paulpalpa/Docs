---
sidebar_label: React Three Fiber 星空
description: 使用 React Three Fiber 的 Canvas、Points、useFrame 和 delta 实现星空，控制点数与动画成本。
---

# 把旧首页的星空拆成一个组件

这是博客早期一次首页实验。那时想给原生文档首页加一点空间感，于是用点云做了一层缓慢旋转的星空。现在首页已经换成静态插画，当时的实现仍然值得拆出来看。

![早期博客的星空背景演示](/img/video.gif)

## 一颗星需要几个数

一个点有 x、y、z 三个分量，2000 颗星需要 6000 个数。数组长度用 `count * 3` 计算，避免末尾剩下一个不完整的点。原项目有两组远近星点，下面只留一组，方便调试。示例沿用本站的 React 17、Three.js 0.138.0 和 `@react-three/fiber` 7.0.26。

```jsx
import React, { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function Stars({ count = 2000 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const points = new Float32Array(count * 3)
    for (let i = 0; i < points.length; i++) {
      points[i] = (Math.random() - 0.5) * 6
    }
    return points
  }, [count])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.1) * 0.06
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attachObject={['attributes', 'position']}
          args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#c7dfff" />
    </points>
  )
}

export default function StarField() {
  return (
    <div style={{ height: 320, background: '#09142b' }}>
      <Canvas camera={{ position: [0, 0, 5] }} dpr={[1, 1.5]}>
        <Stars />
      </Canvas>
    </div>
  )
}
```

这个简化例子把点均匀撒在立方体里，旧版使用球形分布。想分辨两者，可以暂停旋转，从正面和斜上方各看一次轮廓。

## 为什么不用固定角度

[useFrame](https://r3f.docs.pmnd.rs/api/hooks#useframe) 提供以秒为单位的帧间隔。乘以每秒角速度，在 60 Hz 和 120 Hz 屏幕上，转过相同角度所需的时间会更接近。示例把长时间切后台后的第一帧限制在 0.1 秒，主动放弃补齐离开时的转动。

## 让背景服从阅读

把正文和导航放在画布外。用户偏好减少动态效果时直接显示静态背景。若要持续绘制，分别试验点数、像素比和透明层数量，先找出哪一项影响滚动和输入。

本项目保留了 `src/components/ThreeComponent/BackGround.js` 的早期实现。关于后来为什么换掉它，见 [一个技术博客还需要 3D 首页吗](/blog/quiet-home)。
