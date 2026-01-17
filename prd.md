# Project Requirements Document (PRD): ToolKit AI Dashboard

## 1. Project Overview
**Name:** ToolKit
**Goal:** Build a grid-based web dashboard that visually organizes AI tools and websites, automatically classifying them into categories using AI.
**Target User:** Users overwhelmed by browser bookmarks who want a visually organized start page.
**Core Value:** URL Input -> Auto Metadata & Category Extraction -> Visual Grid.

## 2. Technical Stack
*   **Frontend:** React 18+, TypeScript, Tailwind CSS.
*   **State Management:** React Context + Hooks (persisted to LocalStorage).
*   **AI/API:** 
    *   Google Gemini API (`gemini-3-flash-preview`) for categorization.
    *   CORS Proxy + DOM Parsing for OpenGraph metadata extraction.

## 3. User Flow
1.  **Landing:** User sees a clean dashboard with a central "Add Link" input.
2.  **Input:** User pastes a URL (e.g., `https://chatgpt.com`).
3.  **Processing:**
    *   App fetches metadata (Title, Description, Image) via proxy.
    *   App sends Title/Description to Gemini to determine the Category.
4.  **Display:** A new card appears under the appropriate category header.
5.  **Action:** Clicking the card opens the link in a new tab.

## 4. Functional Requirements

### 4.1 Link Processing
*   **Input:** Text field accepting valid URLs.
*   **Metadata:** Extract `og:title`, `og:description`, `og:image`. Fallback to Favicon if image fails.
*   **Categorization:** Classify into: Coding, Writing, Design, Productivity, Marketing, Other.

### 4.2 Dashboard UI
*   **Layout:** Masonry-style grid grouped by categories.
*   **Card:**
    *   Thumbnail (16:9).
    *   Title (truncated).
    *   Category Badge.
    *   Hover: "Open" action.
*   **Management:** Delete capability.

### 4.3 Persistence
*   Data is saved to `localStorage` on every change and loaded on hydration.
