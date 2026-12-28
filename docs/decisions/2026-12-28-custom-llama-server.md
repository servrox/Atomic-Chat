---
date: 2026-12-28
title: "Select a trusted local llama-server without replacing managed builds"
---

# 2026-12-28 — Select a trusted local llama-server without replacing managed builds

- **Context:** Atomic Core already accepts a direct executable through the authenticated control API. The desktop has no native selector and its load adapter previously forwarded only model settings.
- **Decision:** Offer a native picker on the upstream llama.cpp desktop settings page. Keep the selected path in a separate machine-local webview preference rather than in portable provider/model metadata. Forward it as a top-level executable option only for upstream llama.cpp, with a neutral custom build tag. The managed backend remains selected in its normal settings; clearing the override restores it. Selection itself never starts a process.
- **Consequences:** Unload and reload to apply the choice. Custom builds must implement the llama-server protocol and support the selected arguments. The ordinary managed catalog, installer, backend updates, other providers and mobile are unchanged. Requires the paired Core recovery and validation change before release.
- **Owner:** team.
- **Links:** `extensions/shared/customLlamaServer.ts`, `extensions/shared/atomicCoreRuntime.ts`, `web-app/src/containers/engines/CustomLlamaServerSetting.tsx`.
