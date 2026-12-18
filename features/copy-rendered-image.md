## Use Case

```mermaid
---
title: Copy Rendered LaTeX Image to Clipboard
---
flowchart TD
  Start(["User views rendered formula in #quot;index.html#quot;"]) --> ClickCopy["User clicks #quot;Copy Image#quot; button"]
  ClickCopy --> CopyCheck{"Image copy succeeds?"}

  CopyCheck -- "Yes" --> ShowCopied["Update button label to #quot;Copied!#quot; for 2 seconds"]
  CopyCheck -- "No" --> ShowFailed["Update button label to #quot;Copy Failed#quot; for 2 seconds"]

  style ShowCopied fill: honeydew, stroke: seagreen, color: darkgreen
  style ShowFailed fill: mistyrose, stroke: indianred, color: darkred
```

## Algorithm

```mermaid
---
title: Client-Side Rendered Image Copy Algorithm
---
flowchart TD
  Start(["User clicks #quot;Copy Image#quot; button"]) --> CheckAvailable{"Valid rendered formula exists?"}

  CheckAvailable -- "No" --> StopAction["Ignore click"]
  CheckAvailable -- "Yes" --> ShowCopying["Set button label to #quot;Copying...#quot;"]

  ShowCopying --> CheckCache{"Embedded KaTeX stylesheet is cached?"}
  CheckCache -- "No" --> EmbedAssets["Fetch KaTeX stylesheet and Web Open Font Format 2 (WOFF2) fonts from Content Delivery Network (CDN), embed fonts as inline base64 data, and append line-break spacing styles"]
  CheckCache -- "Yes" --> BuildSvg["Measure tight formula bounds and wrap centered markup with embedded stylesheet into a Scalable Vector Graphics (SVG) document"]
  EmbedAssets --> BuildSvg

  BuildSvg --> DrawCanvas["Draw SVG onto an offscreen 2x canvas with a white background and export as a Portable Network Graphics (PNG) image"]
  DrawCanvas --> WriteClipboard["Write PNG image to browser clipboard"]

  WriteClipboard --> ClipboardCheck{"Clipboard write succeeds?"}
  ClipboardCheck -- "Yes" --> ResetAfterSuccess["Set button label to #quot;Copied!#quot; and reset to #quot;Copy Image#quot; after 2 seconds"]
  ClipboardCheck -- "No" --> ResetAfterFailure["Set button label to #quot;Copy Failed#quot; and reset to #quot;Copy Image#quot; after 2 seconds"]

  style StopAction fill: mistyrose, stroke: indianred, color: darkred
  style ResetAfterSuccess fill: honeydew, stroke: seagreen, color: darkgreen
  style ResetAfterFailure fill: mistyrose, stroke: indianred, color: darkred
```
