---
sidebar_label: CSS 滤镜
description: 从页面置灰练习 filter 的复合顺序、层叠上下文与无障碍状态表达。
---

# CSS 灰度滤镜的作用范围

整页置灰只需要一条声明。更容易出错的是第二个需求，「导航和提示按钮还要保留颜色」。

## 先选对容器

```html
<header>站点导航</header>
<main class="archive">
  <img src="/img/fuji.webp" alt="山下的湖面与帆船">
  <p>这份记录已归档</p>
</main>
<footer>反馈入口</footer>
```

```css
.archive {
  filter: grayscale(100%);
}
```

`grayscale(0)` 保留原色，`grayscale(1)` 与 `100%` 都表示完全灰度。父容器会把自身和子树的绘制结果一起交给滤镜。即使把图片设为 `filter: none`，它仍会随父容器变灰。要保留按钮颜色，把它放到灰度容器外，或缩小应用滤镜的范围。

## 为什么加完滤镜，悬浮菜单也变了

非 `none` 的滤镜能产生新的层叠上下文。普通祖先设置滤镜还可能改变固定定位元素的包含块。出现菜单被遮挡、滚动后偏移时，先在开发者工具里关掉父级滤镜做对照，再决定要不要调整 DOM 结构。盲目增大 `z-index` 很难跨过祖先的层叠边界。

另一个常见实验是 `grayscale(1) contrast(1.2)`。多种滤镜按书写顺序应用，替换顺序后用同一张明暗层次丰富的照片比较，观察亮部是否被截断。

## 不依赖颜色传达状态

把成功、警告和错误三种提示放到同一页，开启灰度。如果三者只剩下同样的圆点，补上文字和不同形状的图标。归档、禁用等状态也应单独提供可读标签。

参考 [Filter Effects 的绘制模型](https://www.w3.org/TR/filter-effects-1/#FilterProperty)。在 [3D 旋转球体](/docs/Practice_Record/css_sphere) 里，滤镜还会影响立体层次。
