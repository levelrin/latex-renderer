## Use Case

```mermaid
---
title: Automatic Client-Side LaTeX Rendering
---
flowchart TD
  Start(["User opens #quot;index.html#quot;"]) --> DisplayPage["Display #quot;LaTeX Renderer#quot; page with privacy notice and #quot;LaTeX Code#quot; textarea"]
  DisplayPage --> TypeLatex["User types LaTeX code in #quot;LaTeX Code#quot; textarea"]
  TypeLatex --> StopTyping["User stops typing for 1 second"]
  StopTyping --> EmptyCheck{"Input is empty?"}

  EmptyCheck -- "Yes" --> ClearOutput["Clear #quot;Rendered Output#quot; area"]
  EmptyCheck -- "No" --> ValidCheck{"LaTeX code is valid?"}

  ValidCheck -- "Yes" --> ShowFormula["Display rendered formula in #quot;Rendered Output#quot; area"]
  ValidCheck -- "No" --> ShowError["Display KaTeX parse error in #quot;Rendered Output#quot; area"]

  style ClearOutput fill: honeydew, stroke: seagreen, color: darkgreen
  style ShowFormula fill: honeydew, stroke: seagreen, color: darkgreen
  style ShowError fill: mistyrose, stroke: indianred, color: darkred
```

## Algorithm

```mermaid
---
title: Client-Side Automatic Rendering Algorithm
---
flowchart TD
  Start(["Browser loads #quot;index.html#quot;"]) --> LoadAssets["Load Bootstrap stylesheet, KaTeX library from Content Delivery Network (CDN), and line-break spacing styles"]
  LoadAssets --> ListenInput["Listen for text changes in #quot;LaTeX Code#quot; textarea"]
  ListenInput --> TextChanged["Text changes in textarea"]
  TextChanged --> CancelTimer{"1-second timer is running?"}

  CancelTimer -- "Yes" --> StopOldTimer["Cancel existing timer"]
  CancelTimer -- "No" --> StartTimer["Start 1-second timer"]
  StopOldTimer --> StartTimer

  StartTimer --> TimerExpires["1 second passes without new input"]
  TimerExpires --> TrimCheck{"Trimmed input is empty?"}

  TrimCheck -- "Yes" --> ClearArea["Clear #quot;Rendered Output#quot; area and remove error styling"]
  TrimCheck -- "No" --> RunKatex["Render LaTeX code locally in browser using KaTeX in display mode"]

  RunKatex --> RenderCheck{"KaTeX succeeds?"}
  RenderCheck -- "Yes" --> RenderSuccess["Show rendered math in #quot;Rendered Output#quot; area"]
  RenderCheck -- "No" --> RenderError["Show error message in #quot;Rendered Output#quot; area with error styling"]

  style ClearArea fill: honeydew, stroke: seagreen, color: darkgreen
  style RenderSuccess fill: honeydew, stroke: seagreen, color: darkgreen
  style RenderError fill: mistyrose, stroke: indianred, color: darkred
```
