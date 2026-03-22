# Launch Checklist

- 检查首页、3 个 calculator 页、guide 页是否都能正常访问
- 确认所有页面都有 title、description、canonical、Open Graph
- 配置 `NEXT_PUBLIC_SITE_URL`
- 如需统计，配置 `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`
- 运行 `pnpm typecheck && pnpm lint && pnpm build`
- 检查多语言切换、导航高亮、移动端布局
- 上线后提交 sitemap 到 Search Console
