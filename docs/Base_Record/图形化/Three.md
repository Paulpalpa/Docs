---
sidebar_label: Three.js 场景
description: 搭一个最小立方体场景，用替换材质和相机的办法定位黑屏、拉伸及资源未释放。
---

# Three.js 的场景、相机与材质

打开页面只看到黑色背景，可能是物体在相机背后，也可能是材质没有合适的光照。先建立一个能看见的基准，再一项项接回真实项目。

## 画出第一个立方体

在可以导入 `three` 的前端项目中准备一个 `<canvas id="view"></canvas>`。下面的例子只渲染一次，方便逐项观察。

```js
import * as THREE from 'three'

const canvas = document.querySelector('#view')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(480, 320)
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(50, 480 / 320, 0.1, 100)
camera.position.z = 4

const box = new THREE.BoxGeometry(1, 1, 1)
const paint = new THREE.MeshBasicMaterial({ color: 0x2861bd })
const cube = new THREE.Mesh(box, paint)
cube.rotation.set(0.4, 0.6, 0)
scene.add(cube)
renderer.render(scene, camera)
```

这里没有灯光。[MeshBasicMaterial](https://threejs.org/docs/pages/MeshBasicMaterial.html) 直接显示颜色或贴图，不受场景光源影响。几面颜色相同，看起来可能更像一个多边形。换成 `MeshStandardMaterial` 再加入方向光，可以观察表面朝向造成的明暗变化。

## 相机决定画面中的范围

![透视相机和正交相机的观察范围](/img/camera.png)

透视相机用垂直视场角、宽高比、近平面和远平面描述视锥。正交相机适合平面图或对比尺寸的场景。可以为同一场景准备多台相机，每次渲染时指定使用哪一台。

容器尺寸变化时同步执行三件事。先根据可见宽高调用 `renderer.setSize`，再设置 `camera.aspect = width / height`，最后调用 `camera.updateProjectionMatrix()` 并重新渲染。容器尚未显示、宽高为零时先等待布局完成。

## 模型加载后仍是空白

1. 用上面的方块确认画布和相机正常，再切回加载的模型。
2. 检查加载器错误、资源路径和模型包围盒，确认模型中心及缩放单位。模型也许离原点很远。
3. 临时替换为基础材质。轮廓出现后，再逐项检查环境贴图、光源和材质。
4. 修改了状态但只渲染过一次时，记得再次调用 `render`。

## 离开页面时

停止动画循环并断开尺寸监听。移出场景只改变对象树，当前组件独占的几何体、材质、纹理和渲染器仍分别需要 `dispose()`。共用的纹理由真正的所有者释放。

接下来用 [React Three Fiber](/docs/Practice_Record/ThreeDemo) 把一次渲染扩展成持续更新的星空。
