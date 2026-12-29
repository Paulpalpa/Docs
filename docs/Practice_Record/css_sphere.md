---
sidebar_label: CSS 立体旋转
description: 通过经线、透视和 preserve-3d 理解 CSS 三维变换，附可运行的 HTML 示例。
---

# 用 CSS 画一个旋转的线框球

如下图，球面其实由一组圆环组成。每个圆环都穿过球心，差别仅在绕 Y 轴转了多少度。

![早期 CSS 线框球旋转效果](/img/sphere.gif)

## 先把圆环摆成立体

把这段代码存成 HTML，用浏览器打开。圆环数量取 12，角度间隔为 15°。一个圆环转到 180° 就和原平面重合，所以只需要铺满半圈。

```html
<div class="stage" aria-hidden="true"><div class="sphere"></div></div>
<style>
  .stage { perspective: 650px; padding: 36px; }
  .sphere {
    position: relative;
    width: 160px;
    height: 160px;
    margin: auto;
    transform-style: preserve-3d;
    transform: rotateX(-18deg);
    animation: spin 12s linear infinite;
  }
  .sphere i {
    position: absolute;
    inset: 0;
    border: 1px solid #2461bf;
    border-radius: 50%;
    transform: rotateY(var(--angle));
  }
  @keyframes spin {
    to { transform: rotateX(-18deg) rotateY(360deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .sphere { animation: none; }
  }
</style>
<script>
  const sphere = document.querySelector('.sphere')
  for (let i = 0; i < 12; i++) {
    const ring = document.createElement('i')
    ring.style.setProperty('--angle', i * 15 + 'deg')
    sphere.append(ring)
  }
</script>
```

## 拆掉一项看看

- 关掉 `perspective`，远近物体的投影大小不再随深度变化。
- 把 `preserve-3d` 改成 `flat`，子元素先在父平面合成，再跟父层一起旋转。
- 给球体本身加 `filter: grayscale(1)`。某些需要先合成后处理的属性会迫使子元素扁平化。把滤镜挪到舞台外层再试。

[transform-style 的分组属性清单](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style) 还列出了透明度、裁剪等情况。需要真正的遮挡、光照和拾取时，可以接着读 [Three.js 场景](/docs/Base_Record/图形化/Three)。
