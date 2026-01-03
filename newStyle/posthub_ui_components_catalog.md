# PostHub.work - Kompletní UI/UX Katalog Komponent

**Verze:** 1.0.0  
**Datum:** December 2025  
**Účel:** Detailní seznam všech UI/UX komponent pro plnou funkčnost SaaS platformy

---

## 📑 OBSAH

1. [Globální Navigace & Layout](#1-globální-navigace--layout)
2. [Autentizace & Onboarding](#2-autentizace--onboarding)
3. [Dashboardy - Role-based](#3-dashboardy---role-based)
4. [User Management](#4-user-management)
5. [Organization & Company Management](#5-organization--company-management)
6. [AI Content Pipeline](#6-ai-content-pipeline)
7. [Content Management](#7-content-management)
8. [Billing & Subscription](#8-billing--subscription)
9. [Affiliate System](#9-affiliate-system)
10. [Settings & Configuration](#10-settings--configuration)
11. [Reporting & Analytics](#11-reporting--analytics)
12. [Komunikační komponenty](#12-komunikační-komponenty)
13. [Utility komponenty](#13-utility-komponenty)

---

## 1. GLOBÁLNÍ NAVIGACE & LAYOUT

### 1.1 Main Navigation (Role-based)

**Top Navigation Bar:**
- Logo (PostHub.work) + link na dashboard
- Role badge (Admin/Manager/Marketer/Supervisor)
- Global search (s ikonkou 🔍)
- Notifications dropdown (ikona 🔔 s badge count)
- User menu dropdown (avatar/initials)
  - User profile
  - Settings
  - Logout
  - Switch Organization (pro Supervisor s více orgs - future)

**Side Navigation (Collapsible):**

**Pro ADMIN:**
- 📊 Dashboard
- 👥 Managers (list)
- 👥 Marketers (list)
- 🏢 All Organizations
- 📈 Analytics & Reports
- 💰 Platform Revenue
- ⚙️ System Settings
- 📧 Email Templates
- 🔑 API Keys (future)

**Pro MANAGER:**
- 📊 Dashboard
- 👥 My Marketers
- 🏢 All Organizations (přiřazené)
- 📈 Team Performance
- 📋 Content Review Queue
- 💼 Assign Supervisors
- ⚙️ Settings

**Pro MARKETER:**
- 📊 Dashboard
- 🏢 My Supervisors
- 📋 Pending Approvals
- 📅 Content Calendar (all)
- 💡 Generate Content (bulk)
- 🔗 Affiliate Dashboard
- 📊 My Performance
- ⚙️ Settings

**Pro SUPERVISOR:**
- 📊 Dashboard
- 🏢 My Organization
- 🏭 Companies (1-3 dle tieru)
- 👤 Personas
- 📝 Topics
- 📋 Content Library
- 📅 Content Calendar
- 💰 Billing & Subscription
- 🔗 Invite & Earn
- ⚙️ Settings

### 1.2 Breadcrumb Navigation
- Hierarchický breadcrumb pro vnořené stránky
- Formát: Dashboard > Organizations > Company Name > Personas

### 1.3 Mobile Navigation
- Hamburger menu (☰)
- Bottom navigation bar (hlavní 4-5 akcí)
- Swipe gestures pro drawer menu

---

## 2. AUTENTIZACE & ONBOARDING

### 2.1 Login & Registration

**Login Page:**
- Email input field
- Password input field (s show/hide toggle)
- "Remember me" checkbox
- "Forgot password?" link
- Login button (primární CTA)
- Social login buttons (Google, LinkedIn - future)
- "Don't have an account? Sign up" link

**Registration Page (Supervisor only):**
- Email input
- Password input (s strength indicator)
- Confirm password input
- Full name input
- Organization name input
- Phone (optional)
- Terms & Conditions checkbox
- Privacy Policy checkbox
- "Create Account" button
- "Already have account? Login" link
- Affiliate referral code input (auto-fill z URL)

**Forgot Password Flow:**
- Email input
- "Send reset link" button
- Success confirmation screen
- Password reset page (z email link)
  - New password input
  - Confirm password input
  - "Reset Password" button

### 2.2 Onboarding Wizard (Supervisor - po registraci)

**Step 1: Welcome**
- Uvítací text
- Video tutorial (embedded)
- "Let's Start" button

**Step 2: Choose Plan**
- Tier cards (TRIAL, BASIC, PRO, ULTIMATE)
  - Feature checklist
  - Price/month
  - "Select" button
  - "Most Popular" badge (PRO)
- "Skip for now" link (default TRIAL)

**Step 3: Company Setup**
- Company name input
- Website URL input
- Industry dropdown
- "Start DNA Analysis" button

**Step 4: DNA Scraping (Live)**
- Progress bar + SSE updates
- Status text ("Analyzing website...")
- Cancel button
- Auto-redirect po dokončení

**Step 5: Review DNA**
- DNA preview (30+ points)
- Edit mode toggle
- "Approve DNA" button
- "Regenerate" button

**Step 6: Select Personas**
- Grid 6 AI-generated personas
  - Avatar/icon
  - Name
  - Role
  - Brief description
  - Select checkbox (max 3 pro TRIAL)
- "Continue" button

**Step 7: Done!**
- Success message
- "Go to Dashboard" button
- Quick tips sidebar

### 2.3 Role-specific User Creation

**Admin creates Manager:**
- Modal/Form
  - Full name
  - Email
  - Auto-generated temporary password (zobrazit + copy button)
  - "Create Manager" button

**Manager creates Marketer:**
- Stejný formulář jako Admin
- "Create Marketer" button

**Marketer invites Supervisor:**
- Affiliate invite link generator
- Email invite form
  - Recipient email
  - Personal message (optional)
  - "Send Invite" button

---

## 3. DASHBOARDY - ROLE-BASED

### 3.1 Admin Dashboard

**KPI Cards (4 karty v row):**
- Total Revenue (Kč s trendem ↑↓)
- Active Supervisors (číslo + měsíční změna)
- Content Generated (posts/month)
- System Health (🟢/🟡/🔴)

**Charts:**
- Revenue Chart (line/bar - 12 měsíců)
- User Growth (stacked area - Managers/Marketers/Supervisors)
- Tier Distribution (pie chart)
- Top Performing Marketers (bar chart - affiliate conversion)

**Quick Actions:**
- "Create Manager" button
- "View All Organizations" button
- "System Health Report" button
- "Export Data" button

**Recent Activity Feed:**
- Timeline view (posledních 20 akcí)
  - User registered
  - Subscription upgraded
  - Payment received
  - Content approved
  - Každý item má timestamp + user

### 3.2 Manager Dashboard

**KPI Cards:**
- My Marketers Count
- Total Supervisors Under Me
- Content Pending Review
- Team Performance Score (0-100)

**Charts:**
- Marketer Performance Comparison (bar chart)
- Content Approval Rate (line - týdenní)
- Supervisor Satisfaction (gauge - z ratings)

**My Marketers Table:**
- Name | Supervisors Count | Content This Month | Performance | Actions
- Actions: View Details, Message

**Pending Reviews:**
- List 10 nejnovějších contentů čekajících na review
- Quick approve/reject buttons

**Quick Actions:**
- "Add Marketer" button
- "Assign Supervisor" button
- "Team Report" button

### 3.3 Marketer Dashboard

**KPI Cards:**
- My Supervisors (active count)
- Pending Approvals (count)
- Generated This Month (posts)
- Affiliate Earnings (Kč)

**Content Calendar Widget:**
- Mini calendar view (tento měsíc)
- Barevné indikátory (pending/approved/published)
- Click → detail

**My Supervisors Table:**
- Organization | Companies | Active Posts | Last Activity | Actions
- Actions: View Dashboard, Generate Content, Message

**Affiliate Performance:**
- Total Clicks
- Conversions
- Earnings This Month
- Top Referral Link
- "Generate New Link" button

**Quick Actions:**
- "Bulk Generate Content" button
- "View Affiliate Dashboard" button

### 3.4 Supervisor Dashboard

**Welcome Card:**
- Greeting (Dobrý den, [Name]!)
- Current Tier Badge
- Days until next billing
- Upgrade prompt (pokud ne ULTIMATE)

**KPI Cards:**
- Active Companies (1-3)
- Active Personas (celkem)
- Posts This Month
- Next Scheduled Post (datum)

**Content Calendar Widget:**
- Calendar view (tento + další měsíc)
- Hover → post preview
- Click → detail & edit

**Recent Content:**
- Grid view (poslední 6 posts)
  - Thumbnail/image
  - Platform icon
  - Status badge
  - Click → detail

**Quick Actions:**
- "Add Company" button (pokud < tier limit)
- "Review Pending Topics" button (pokud pending)
- "View Full Calendar" button
- "Upgrade Plan" button

**Affiliate Widget (pokud má aktivní link):**
- Clicks count
- Potential earnings
- "Share Link" button

---

## 4. USER MANAGEMENT

### 4.1 Manager List (Admin view)

**Page Layout:**
- Search bar (name/email)
- Filter dropdown (Active/Inactive)
- "Add Manager" button (primární CTA)

**Table:**
- Name | Email | Marketers Count | Supervisors (indirect) | Status | Created | Actions
- Actions dropdown:
  - View Details
  - Edit
  - Deactivate/Activate
  - Reset Password
  - View Activity Log

**Manager Detail Modal/Page:**
- Info tab:
  - Personal info (edit mode)
  - Contact info
  - Status toggle
- Marketers tab:
  - List marketérů pod tímto managerem
  - "Add Marketer to Team" button
- Activity tab:
  - Timeline všech akcí

### 4.2 Marketer List (Manager view)

**Page Layout:**
- Search + filter (jako Manager list)
- "Add Marketer" button

**Table:**
- Name | Email | Supervisors | Performance Score | Active Since | Actions
- Performance Score: progress bar nebo gauge (0-100)
- Actions:
  - View Dashboard
  - Assign Supervisors
  - Edit
  - Deactivate
  - View Reports

**Assign Supervisors Modal:**
- Dvě kolony:
  - Available Supervisors (multi-select list)
  - Assigned Supervisors (list s remove button)
- Search v obou
- "Save Assignment" button

### 4.3 Supervisor Management (Marketer view)

**My Supervisors List:**
- Search + filter (Tier, Status, Last Activity)
- Grid/Table toggle view

**Grid View:**
- Cards s:
  - Organization name
  - Tier badge
  - Companies count
  - Active personas
  - Posts this month
  - Last login
  - Quick actions (icons)

**Table View:**
- Org Name | Tier | Companies | Personas | Posts | Status | Last Activity | Actions

**Supervisor Detail Page:**
- Tabs:
  - Overview (KPIs + recent content)
  - Companies (list s links)
  - Content Calendar
  - Billing History
  - Activity Log
  - Notes (Marketer může psát notes)

---

## 5. ORGANIZATION & COMPANY MANAGEMENT

### 5.1 Organization Detail (All Roles - read-only pro non-owners)

**Header:**
- Organization name (editable inline - Supervisor only)
- Tier badge
- Status indicator (Active/Suspended/Cancelled)
- Actions:
  - Edit (icon)
  - Settings (icon)
  - Billing (icon)

**Info Section:**
- Owner name (Supervisor)
- Email
- Phone
- Created date
- Assigned Marketer (s avatar + link)
- Subscription status
- Next billing date

**Companies Section:**
- Grid nebo list view toggle
- "Add Company" button (pokud < tier limit)
- Company cards:
  - Logo/icon
  - Name
  - Website
  - DNA status (Complete/Pending/Missing)
  - Personas count
  - Content count
  - Actions: View, Edit, Regenerate DNA, Delete

### 5.2 Company Creation/Edit

**Modal nebo Full Page:**

**Step 1: Basic Info**
- Company name (required)
- Website URL (required) - validace formátu
- Industry dropdown (optional)
- Logo upload (drag & drop zone)
  - Preview
  - Remove button
- "Next" button

**Step 2: DNA Source**
- Radio buttons:
  - 🌐 Scrape from website (default)
  - ✍️ Enter manually
  - 📤 Upload document (PDF/DOCX)

**If Scrape:**
- "Start Scraping" button
- → Progress overlay (SSE updates)
- → Auto-fill DNA po dokončení

**If Manual:**
- Show DNA form (30+ fields - viz sekce 5.3)

**Step 3: Review DNA**
- DNA preview (readonly nebo edit mode)
- "Approve" button
- "Regenerate" button

**Step 4: Done**
- Success message
- "View Company" button
- "Generate Personas" button

### 5.3 Company DNA Form/View

**Organization DNA Fields (expandable sections):**

**Section: Základní Informace**
- Název firmy
- Obor podnikání
- Rok založení
- Velikost firmy (dropdown: 1-10, 11-50, 51-200, 201-500, 501+)
- Lokace (město, země)

**Section: Produkty/Služby**
- Hlavní produkty/služby (textarea nebo multi-input)
- USP (Unique Selling Proposition)
- Cenová úroveň (Low/Mid/Premium)

**Section: Cílová skupina**
- B2B/B2C (radio)
- Demografika (věk, pohlaví, vzdělání) - multiple inputs
- Psychografika (zájmy, hodnoty) - textarea
- Pain points (textarea)

**Section: Brand Voice**
- Tone (dropdown: Professional, Friendly, Casual, Authoritative, etc.)
- Personality traits (multi-select chips)
- Language style (dropdown)
- Do's and Don'ts (textarea)

**Section: Konkurence**
- Hlavní konkurenti (multi-input)
- Konkurenční výhody (textarea)

**Section: Hodnoty a Mise**
- Brand values (multi-input chips)
- Mission statement (textarea)
- Vision (textarea)

**Section: Social Media**
- Aktivní platformy (checkboxes: FB, IG, LI, X, TikTok, YT)
- Posting frequency preference (dropdown)
- Hashtag preferences (multi-input)
- Visual style (dropdown: Minimalist, Colorful, Corporate, etc.)

**Section: Content Preferences**
- Témata k vyhnutí (textarea)
- Must-have topics (multi-input)
- Content types preference (checkboxes: Educational, Promotional, Inspirational, etc.)

**Edit Mode:**
- Toggle button "Edit DNA"
- Všechna pole editable
- "Save Changes" button (sticky bottom)
- "Cancel" button

**Actions:**
- "Regenerate DNA" button (trigger full scrape)
- "Export DNA" button (download JSON/PDF)

---

## 6. AI CONTENT PIPELINE

### 6.1 Persona Generation & Management

**Personas Page (per Company):**

**Header:**
- Company name breadcrumb
- Persona count (X of Y available) - progress bar
- "Generate Personas" button (primární CTA)
  - Disabled pokud company nemá DNA
  - Disabled pokud limit reached

**Generation Modal:**
- Confirmation dialog
  - "This will generate 6 AI personas based on Company DNA"
  - DNA status check (zobrazit chybějící body)
  - "Cancel" / "Generate" buttons

**Generation Progress Overlay:**
- Full screen nebo modal overlay
- Progress bar + percentage
- SSE status updates:
  - "Analyzing Company DNA... 15%"
  - "Creating persona profiles... 40%"
  - "Generating writing samples... 75%"
  - "Finalizing personas... 100% ✓"
- Cancel button (možnost zrušit)

**Persona Selection Screen (po generování):**
- Grid 6 personas (2x3 nebo 3x2)
- Každá karta:
  - Avatar/icon (AI generated nebo default)
  - Full name
  - Role/Title
  - Brief bio (2-3 věty)
  - Writing style tags (chips)
  - Sample headline (example)
  - Select checkbox
- Selection counter: "X of Y selected" (max dle tieru)
- Bulk actions:
  - "Select All"
  - "Deselect All"
- "Save Selection" button
- "Regenerate All" button (warning dialog)

**Persona Detail/Edit:**
- Modal nebo full page
- Tabs:
  - **Profile:**
    - Avatar upload/change
    - Name (editable)
    - Role (editable)
    - Bio (textarea)
    - Age, Education, Background (inputs)
    - Personality traits (multi-select chips)
  - **Writing Style:**
    - Tone (dropdown)
    - Vocabulary level (slider: Simple ←→ Advanced)
    - Sentence structure (dropdown: Short/Mixed/Complex)
    - Favorite phrases (multi-input)
    - Topics expertise (multi-select)
  - **Sample Content:**
    - Zobrazit 2-3 sample posts v tomto stylu
    - "Generate New Sample" button
  - **Activity:**
    - Počet postů vytvořených touto personou
    - Last used date
    - Performance stats (future)

**Actions:**
- Edit (icon)
- Deactivate/Activate (toggle)
- Delete (icon - warning dialog)
- Clone (icon)

### 6.2 Topic Planning

**Topics Page (per Company per Month):**

**Header:**
- Company breadcrumb
- Month selector (dropdown nebo calendar picker)
- Status badge (Pending/Approved/Generating)
- "Generate Topics" button

**Topic Generation Modal:**
- Confirmation
  - "Generate topics for [Month] [Year]"
  - Company: [Name]
  - Using personas: [list]
  - "Cancel" / "Generate"

**Generation Progress:**
- Overlay s SSE updates
- "Analyzing market trends..."
- "Matching topics to personas..."
- "Creating content calendar..."

**Topic Review Screen:**

**Calendar View:**
- Měsíční kalendář
- Každý den má 1-3 topicy (dle plánu)
- Barvy dle status:
  - 🟡 Pending review
  - 🟢 Approved
  - 🔴 Rejected
- Hover → topic preview
- Click → topic detail

**List View:**
- Table:
  - Date | Topic | Persona | Platforms | Status | Actions
- Filter: Status, Persona, Platform
- Bulk select checkboxes
- Bulk actions:
  - Approve Selected
  - Reject Selected
  - Delete Selected

**Topic Detail Modal:**
- Topic title (editable)
- Description (editable textarea)
- Scheduled date (date picker)
- Assigned persona (dropdown)
- Target platforms (checkboxes)
- Keywords/hashtags (multi-input)
- Content type (dropdown: Educational, Promotional, etc.)
- Notes (textarea)
- Status (radio: Pending/Approved/Rejected)
- Rejection reason (textarea - pokud rejected)
- Actions:
  - "Approve & Generate" button
  - "Reject" button
  - "Save Changes" button
  - "Delete" button

**Approval Flow:**
- Supervisor vidí notifikaci "X topics awaiting approval"
- Click → Topic Review page
- Může:
  - Hromadně approve
  - Individuálně review
  - Reject s feedback
  - Edit a approve

**Post-Approval:**
- Approved topics → trigger BlogPost generation
- Progress tracking per topic
- Notification po dokončení všech

### 6.3 Blog Post Generation

**Blog Posts Page:**

**Filters:**
- Company (dropdown)
- Persona (dropdown)
- Month (dropdown)
- Status (dropdown: Pending/Generating/Ready/Approved)
- Search (keyword v názvu)

**Views:**
- Grid view (cards)
- Table view

**Grid View Cards:**
- Thumbnail (generated nebo default)
- Title (truncated)
- Persona badge
- Date
- Word count
- Status badge
- Quick actions (icons)

**Table View:**
- Title | Persona | Date | Word Count | Status | Generated At | Actions

**Blog Post Detail Page:**

**Header:**
- Title (editable headline)
- Status badge
- Company + Persona breadcrumb
- Actions:
  - Edit (icon)
  - Regenerate (icon)
  - Approve (button - pokud pending)
  - Reject (button)
  - Export (PDF/DOCX)
  - Delete (icon)

**Content Section:**
- Rich text editor (WYSIWYG)
  - Bold, Italic, Underline
  - Headings (H1-H6)
  - Lists (UL, OL)
  - Links
  - Images (upload/embed)
  - Quotes
  - Code blocks (optional)
- Live preview toggle
- Word count indicator
- Reading time estimate

**Meta Section:**
- SEO Title (input)
- Meta Description (textarea - char counter)
- Focus Keywords (multi-input chips)
- Hashtags (multi-input)

**Social Posts Preview:**
- List generovaných social postů z tohoto blogu
- Mini cards s platform ikonou
- Click → edit social post

**Version History (future):**
- Dropdown verze
- Compare mode

**Comments/Notes:**
- Thread pro Marketer/Supervisor komunikaci
- Add note textarea + submit

**Generation Progress (když se generuje):**
- Progress bar
- SSE updates
- ETA indicator
- Cancel button

**Approval Actions:**
- "Approve & Generate Social Posts" button (primární)
- "Request Changes" button (modal s feedback textarea)
- "Reject" button (warning dialog)

### 6.4 Social Post Generation

**Social Posts Page:**

**Filters:**
- Platform (multi-select: FB, IG, LI, X, TikTok, YT)
- Company
- Persona  
- Date range
- Status
- Has image/video (toggle)

**Views:**
- Grid view (platform-specific layouts)
- Table view
- Calendar view

**Grid View:**
- Platform-specific cards (vypadají jako skutečné posty)
  - Instagram: square, caption, hashtags
  - LinkedIn: rectangular, professional layout
  - Twitter/X: compact, char count
  - Facebook: wider, engagement buttons preview
- Status badge overlay
- Quick actions

**Social Post Detail/Edit:**

**Layout: Split View**

**Left Panel (50%):**
- Platform selector (tabs nebo dropdown)
- Při změně → update preview vpravo

**Platform-specific Form:**

**Facebook:**
- Post text (textarea - char counter)
- Link preview (pokud contains URL)
  - Title, Description, Image
- Image upload (drag & drop zone)
  - Multiple images support (carousel)
  - Image editor (crop, filter, text overlay - basic)
- Video upload (pokud ULTIMATE tier)
  - Thumbnail selector
  - Captions upload (future)
- Call-to-Action button config
  - Type (Learn More, Shop Now, etc.)
  - URL
- Hashtags (multi-input)
- Tag people/pages (autocomplete input - future)
- Schedule settings
  - Date + Time picker
  - Timezone indicator

**Instagram:**
- Post caption (textarea - 2,200 char limit)
- Image upload (square aspect ratio recommended)
  - Instagram filters preview
  - Alt text input
- Carousel support (multiple images)
- First comment (pro extra hashtags)
- Hashtags (multi-input - limit 30)
- Location tag (autocomplete input - future)
- Schedule settings

**LinkedIn:**
- Post text (textarea - 3,000 char limit)
- Document/PDF upload (future)
- Image upload
- Video upload
- Poll creation (future)
  - Question
  - Options (up to 4)
  - Duration
- Hashtags
- Tag people/companies
- Schedule settings

**Twitter/X:**
- Tweet text (280 char limit - live counter)
- Thread support
  - Add tweet button
  - Reorder tweets (drag & drop)
- Image upload (up to 4)
- GIF selector (API integration - future)
- Video upload
- Poll creation
  - Question  
  - Options (up to 4)
  - Duration
- Hashtags
- Schedule settings

**TikTok (ULTIMATE only):**
- Video upload (required)
  - Vertical aspect ratio
  - Duration limit indicator
- Caption (textarea - 2,200 char)
- Cover image selector (z video frames)
- Hashtags
- Sounds (future - API integration)
- Effects tags
- Privacy settings
- Allow comments/duet/stitch toggles
- Schedule settings

**YouTube Shorts (ULTIMATE only):**
- Video upload (vertical, < 60s)
- Title (100 char limit)
- Description (textarea)
- Thumbnail upload/selector
- Hashtags
- Visibility (Public/Unlisted/Private)
- Category
- Schedule settings

**Right Panel (50%): Live Preview**
- Platform-specific post preview
- Vypadá jako skutečný post na dané platformě
- Responsive (mobile/desktop toggle)
- Includes:
  - Account avatar/name (z company DNA)
  - Post content
  - Image/video preview
  - Engagement buttons (disabled)
  - Timestamp placeholder

**Bottom Actions:**
- "Save Draft" button
- "Approve & Schedule" button (primární)
- "Request Changes" button
- "Regenerate" button
- "Delete" button

**Image Editor Modal (při click na image):**
- Crop tool (aspect ratios: 1:1, 4:5, 16:9, 9:16)
- Rotate
- Filters (Instagram-style presets)
- Adjustments:
  - Brightness slider
  - Contrast slider
  - Saturation slider
  - Warmth slider
- Text overlay tool
  - Font selector
  - Size
  - Color picker
  - Position (drag)
- Sticker tool (future)
- "Apply" / "Cancel"

**Video Editor (Basic - ULTIMATE tier):**
- Trim tool (timeline + handles)
- Thumbnail selector (frames carousel)
- Subtitles generator (auto - future)
- Filters
- Music overlay (future)
- "Apply" / "Cancel"

**Regeneration Modal:**
- Options:
  - Regenerate text only
  - Regenerate image only
  - Regenerate video only
  - Regenerate all
- "Keep current version as backup" checkbox
- "Regenerate" button

### 6.5 Image Generation (PRO+ tiers)

**Image Generation Trigger:**
- Auto: při generování social postu
- Manual: "Generate Image" button v post editoru

**Generation Modal:**

**Step 1: Style Selection**
- Preset styles (grid):
  - Minimalist
  - Modern Corporate
  - Vibrant & Colorful
  - Hand-drawn
  - 3D Render
  - Photorealistic
  - Vintage
  - Neon/Cyberpunk
- Custom style input (textarea - prompt engineering)

**Step 2: Configuration**
- Aspect ratio (dropdown: 1:1, 4:5, 16:9, 9:16)
- Include brand elements (toggle)
  - Logo placement (dropdown)
  - Brand colors (auto z DNA)
- Text overlay input (optional)
  - Position (dropdown)
  - Font style (dropdown)
- Image type:
  - Illustration
  - Photography
  - Abstract
  - Mixed

**Step 3: Generate**
- "Generate Image" button
- Progress overlay (Nanobana API)
  - Status updates
  - ETA
- Preview po dokončení
- Actions:
  - Use This Image
  - Regenerate (vracím se na Step 1)
  - Edit in Image Editor
  - Download
  - Cancel

**Batch Generation (Marketer/Admin only):**
- Select multiple posts
- "Generate Images for Selected" button
- Queue management:
  - Shows progress for všechny
  - Can cancel individual nebo všechny
  - Notification po dokončení

### 6.6 Video Generation (ULTIMATE tier only)

**Video Generation Trigger:**
- Manual: "Generate Video" button v post editoru

**Generation Modal:**

**Step 1: Video Type**
- Radio buttons:
  - Text-to-Video (z blog post excerpt)
  - Image-to-Video (animace existujícího image)
  - Script-to-Video (custom script)

**Step 2: Configuration**

**If Text-to-Video:**
- Select text source:
  - Current blog post (checkbox sections)
  - Custom text (textarea)
- Duration (slider: 15s - 60s)
- Style (dropdown):
  - Documentary
  - Commercial
  - Explainer
  - Social Media Reel

**If Image-to-Video:**
- Select image (z post nebo upload)
- Animation type:
  - Ken Burns (zoom & pan)
  - Parallax
  - Morph
  - Cinematic
- Duration (15s - 30s)

**If Script-to-Video:**
- Script textarea
- Character/Scene descriptions
- Duration estimate

**Step 3: Audio**
- Voice-over (dropdown):
  - AI Voice (male/female, language)
  - No voice
  - Upload audio file (future)
- Background music:
  - Select from library (dropdown)
  - Upload own (future)
  - No music
- Volume sliders (voice vs music)

**Step 4: Branding**
- Add logo (toggle)
  - Position
  - Size
- Intro/Outro card (toggle)
  - Text inputs
  - Duration (2-5s)

**Step 5: Generate**
- "Generate Video" button
- Progress overlay (Veo 3 API)
  - "Analyzing script... 10%"
  - "Rendering scenes... 35%"
  - "Generating visuals... 60%"
  - "Adding audio... 80%"
  - "Finalizing... 100% ✓"
  - ETA (může být i 10+ minut)
- Preview player po dokončení
- Actions:
  - Use This Video
  - Regenerate
  - Download (MP4)
  - Edit (basic trim only)
  - Cancel

**Video Queue (pokud batch):**
- List všech video generování
- Status pro každý
- Notification settings (email/push)

---

## 7. CONTENT MANAGEMENT

### 7.1 Content Calendar

**Calendar View:**

**Header:**
- View mode toggle:
  - Month view
  - Week view
  - Agenda view (list)
- Month/Week navigator (◀ Today ▶)
- Filter dropdown:
  - Company
  - Persona
  - Platform
  - Status
- "Add Content" button (manual creation)

**Month View:**
- Grid kalendář (7 columns x 4-6 rows)
- Každý den obsahuje:
  - Mini posts cards (stacked)
  - Color-coded by status:
    - 🔵 Scheduled
    - 🟢 Published
    - 🟡 Pending Approval
    - 🔴 Failed
    - ⚪ Draft
- Hover → preview tooltip
- Click → detail modal/page

**Week View:**
- Horizontal timeline (7 columns)
- Hourly slots (optional)
- Drag & drop re-scheduling
- Více detailů než month view

**Agenda View:**
- List view (chronological)
- Grouped by date
- Filterable + searchable
- Bulk actions možné

**Day Detail Modal (při click na den):**
- List všech postů ten den
- Per post:
  - Thumbnail/icon
  - Title/snippet
  - Platform badge
  - Time
  - Status
  - Quick actions

**Drag & Drop Functionality:**
- Drag post card na jiný den
- Confirmation modal:
  - "Reschedule to [new date]?"
  - Update all related posts? (pokud je více platforem)
  - "Cancel" / "Confirm"

**Add Content Manually:**
- Modal s quick form:
  - Company dropdown
  - Persona dropdown
  - Topic input
  - Date picker
  - Platform multi-select
  - "Create" button
- → Redirect na edit page

### 7.2 Content Library

**Purpose:** Archive všeho generovaného contentu

**Filters & Search:**
- Company multi-select
- Persona multi-select
- Content type (Blog Post / Social Post / Image / Video)
- Platform (pokud social)
- Date range picker
- Status
- Search input (full-text)
- Tags filter (multi-select)

**Sorting:**
- Dropdown:
  - Newest first
  - Oldest first
  - Most viewed (future)
  - Best performing (future)

**Views:**
- Grid view (cards)
- Table view
- Timeline view

**Grid View:**
- Cards s thumbnail
- Type badge (Blog/FB/IG/Video/etc.)
- Title/snippet
- Date
- Status
- Favorite toggle (star icon)
- Quick actions menu (⋮)

**Table View:**
- Type | Title | Company | Persona | Platform | Status | Date | Actions

**Bulk Actions:**
- Select multiple (checkboxes)
- Actions dropdown:
  - Download Selected (ZIP)
  - Delete Selected
  - Change Status
  - Add to Collection (future)
  - Export as Report

**Collection Feature (future):**
- User-created folders/collections
- Drag & drop do collections
- Share collection (link)

### 7.3 Content Approval Queue

**Purpose:** Centralizované místo pro review pending contentu

**Filters:**
- Content type
- Company
- Urgency (dle scheduled date)
- Assigned to me (pokud delegated approval - future)

**List View:**
- Prioritized list (nejdříve scheduled)
- Each item:
  - Thumbnail
  - Type + Platform badges
  - Title/snippet
  - Company + Persona
  - Scheduled date (highlighted pokud blízko)
  - Time in queue
  - Preview button
  - Quick approve/reject buttons
  - Detail link

**Preview Modal:**
- Split view:
  - Left: Content preview (platform-specific)
  - Right: Meta info + actions
- Actions:
  - Approve button (zelený, velký)
  - Request Changes (modal s textarea)
  - Reject (červený, warning)
  - Open in Editor

**Batch Approval:**
- Select multiple
- "Approve All Selected" button
- Confirmation dialog

**Approval History:**
- Tab "Recently Approved"
- Možnost undo (časový limit: 5 min)

---

## 8. BILLING & SUBSCRIPTION

### 8.1 Billing Dashboard (Supervisor)

**Current Plan Card:**
- Tier name + badge
- Price/month
- Features checklist (collapsed)
- "Manage Subscription" button
- Next billing date
- Payment method (last 4 digits)
- Auto-renew toggle

**Usage Stats:**
- Progress bars:
  - Companies (X of Y)
  - Personas (X of Y)
  - Posts this month (X of Y)
  - Images (X of Y) - pokud PRO+
  - Videos (X of Y) - pokud ULTIMATE
- Color-coded:
  - < 70% = 🟢
  - 70-90% = 🟡
  - > 90% = 🔴 + "Upgrade" prompt

**Quick Actions:**
- "Upgrade Plan" button
- "Purchase Add-ons" button
- "View Invoices" button

### 8.2 Plan Selection/Upgrade

**Plans Comparison Table:**
- 4 columns (TRIAL / BASIC / PRO / ULTIMATE)
- Rows:
  - Price (velký, bold)
  - Duration
  - Companies
  - Personas
  - Platforms
  - Posts/month
  - Images (✓/✗)
  - Video (✓/✗)
  - Support level
  - API Access
  - Add-ons
- "Select" button pod každým
- "Most Popular" badge (PRO)
- "Current Plan" badge

**Upgrade Flow:**

**Step 1: Select Plan**
- Click "Select" na vyšším tieru

**Step 2: Review Changes**
- Modal showing:
  - Current plan
  - New plan
  - Difference table (what you gain)
  - Price change
  - Pro-rated credit (pokud mid-cycle upgrade)
  - New billing date

**Step 3: Payment**
- Payment method selection:
  - Existující karta (radio)
  - Nová karta (radio)
    - Card details form (Stripe Elements nebo local processing)
      - Card number input
      - Expiry (MM/YY)
      - CVV
      - Cardholder name
      - Billing address (pokud required)
- Summary sidebar:
  - New plan
  - Subtotal
  - Pro-rated credit (-)
  - Tax (pokud applicable)
  - Total
- Terms checkbox
- "Confirm Upgrade" button

**Step 4: Confirmation**
- Success screen
- Confetti animation (optional)
- "Your plan is now [TIER]"
- "Receipt sent to [email]"
- "Go to Dashboard" button

**Downgrade Flow:**
- Warning dialog:
  - "You'll lose these features..."
  - "Current data will be retained but..."
  - Effective date (end of current billing period)
- Confirmation required (type "DOWNGRADE" to confirm)

### 8.3 Add-ons Marketplace

**Available Add-ons (grid cards):**

**Extra Company Slot:**
- Icon/image
- Name + description
- Price (one-time nebo recurring)
- "Add to Cart" button
- Quantity selector (pokud multiple allowed)

**Extra Personas Pack:**
- +3 personas per pack
- Price
- "Add to Cart"

**Priority Support:**
- Features list
- Price/month
- "Add to Cart"

**Extra Posts Pack:**
- +10 posts/month
- Price
- "Add to Cart"

**White-label (future):**
- Remove PostHub branding
- Price/month
- "Contact Sales" button (pokud high-tier only)

**Cart Sidebar (sticky):**
- List vybraných add-ons
- Subtotal
- "Checkout" button
- "Clear Cart" link

**Checkout Process:**
- Same jako upgrade flow
- Can combine with tier upgrade

### 8.4 Invoices & Payment History

**Invoices List:**

**Filters:**
- Date range picker
- Status (Paid/Pending/Failed/Refunded)
- Search (invoice number)

**Table:**
- Invoice # | Date | Description | Amount | Status | Actions

**Actions:**
- Download PDF
- View Online
- Resend Email

**Invoice Detail Page/Modal:**
- Header:
  - PostHub logo + info
  - Invoice # and date
  - Status badge
- Billing To:
  - Organization name
  - Address
  - Tax ID (pokud applicable)
- Line Items:
  - Description | Quantity | Price | Total
- Subtotal
- Tax
- Total
- Payment method
- Transaction ID
- Download button
- Print button

**Payment Method Management:**

**Saved Cards:**
- List karet
  - Brand icon (Visa, MC, etc.)
  - Last 4 digits
  - Expiry
  - Default badge
  - Actions:
    - Set as Default
    - Remove (warning dialog)

**Add Card:**
- Card details form
- Set as default checkbox
- "Add Card" button

**Failed Payment Banner (pokud unpaid invoice):**
- Red alert box (top of page)
- "Payment Failed! Update your payment method to continue service."
- "Update Payment" button
- "Contact Support" link

### 8.5 Subscription Management

**Subscription Detail:**
- Plan name + tier
- Status (Active/Cancelled/Past Due/Suspended)
- Start date
- Next billing date
- Billing cycle (Monthly/Yearly - pokud yearly options added)
- Auto-renew toggle
  - Warning pokud turning off

**Cancellation Flow:**

**Step 1: Feedback**
- Modal: "Why are you cancelling?"
- Radio options:
  - Too expensive
  - Not using enough
  - Missing features
  - Found alternative
  - Other (textarea)
- "Continue Cancellation" button
- "Nevermind" button

**Step 2: Retention Offer (optional):**
- "Wait! We'd like to offer you..."
  - 20% discount for 3 months
  - Free add-on
  - Extended trial
- "Accept Offer" button
- "No Thanks, Cancel" button

**Step 3: Confirmation**
- "Are you sure?"
- Impact summary:
  - Access until [date]
  - Data retention policy
  - Re-activation policy
- Type "CANCEL" to confirm
- "Confirm Cancellation" button

**Step 4: Cancelled**
- Sad message
- Feedback thank you
- "Reactivate Anytime" button
- "Export Your Data" button

**Reactivation:**
- Button "Reactivate Subscription"
- Shows previous plan
- Option to upgrade during reactivation
- Payment method confirmation
- Instant reactivation

---

## 9. AFFILIATE SYSTEM

### 9.1 Affiliate Dashboard (All Roles)

**Overview Stats Cards:**
- Total Clicks (number + trend)
- Conversions (number + conversion rate %)
- Total Earnings (Kč)
- Pending Payout (Kč)
- This Month Earnings

**Performance Chart:**
- Line chart (last 6 months)
- Metrics:
  - Clicks
  - Conversions
  - Earnings
- Toggle between metrics

**Referral Links Section:**

**Default Link:**
- URL (read-only input)
- Copy button
- QR Code generator button
- Share buttons (Email, WhatsApp, Telegram)

**Custom Links:**
- "Create Custom Link" button
- Modal:
  - Link slug input (posthub.work/ref/[custom-slug])
  - Availability check (real-time)
  - "Create" button
- List custom links:
  - Slug | Clicks | Conversions | Created | Actions
  - Actions: Copy, Edit, Delete, Stats

**Link Performance:**
- Table per link:
  - Link | Clicks | Conversions | Revenue | Conversion Rate
- Click on link → detail stats:
  - Timeline graph
  - Geographic distribution (map - future)
  - Referral sources (UTM tracking)
  - Device breakdown

### 9.2 Referral Tracking

**Referred Users List:**
- Table:
  - Name | Email | Signup Date | Plan | Status | Revenue Generated | Actions
- Filters:
  - Status (Trial/Active/Cancelled)
  - Plan Tier
  - Date range

**Individual Referral Detail:**
- User info
- Signup source (which link)
- Plan history (upgrades/downgrades)
- Revenue timeline
- Current status

### 9.3 Payout Management

**Payout History:**
- Table:
  - Date | Amount | Status | Method | Transaction ID
- Status:
  - Pending (čeká na threshold)
  - Processing
  - Paid
  - Failed

**Request Payout:**
- Button (enabled pokud >= min. amount, např. 1000 Kč)
- Modal:
  - Available balance
  - Payout method (bank transfer, PayPal - future)
  - Bank details form (pokud first time)
    - Account number
    - Bank code
    - Account name
  - "Request Payout" button
- Confirmation screen

**Payout Settings:**
- Min. payout threshold (default nebo custom)
- Auto-payout toggle
  - Frequency (monthly/quarterly)
- Tax info (pokud required)

### 9.4 Marketer Competition (Marketer only)

**Leaderboard:**
- Table (top 10):
  - Rank | Marketer Name | Conversions This Month | Revenue | Reward
- Rank badges (🥇🥈🥉)
- "My Rank: #X" card

**Prizes/Rewards:**
- Current month prize (např. "Extra 3 personas for your top client")
- Past winners showcase
- Rules & Terms link

**My Performance:**
- vs. ostatní marketers (percentile)
- Trend graph
- "What you need for #1" calculator

---

## 10. SETTINGS & CONFIGURATION

### 10.1 User Profile Settings

**Personal Information:**
- Profile photo upload
  - Crop modal
  - Remove button
- Full name input
- Email (read-only pokud verified, nebo edit with re-verification)
- Phone input (optional)
- Language dropdown (CS/EN/DE)
- Timezone dropdown
- "Save Changes" button

**Account Security:**
- Change Password section:
  - Current password
  - New password (strength meter)
  - Confirm new password
  - "Update Password" button
- Two-Factor Authentication (future):
  - Enable 2FA toggle
  - QR code setup
  - Backup codes download
- Active Sessions:
  - List devices/browsers
  - Location
  - Last active
  - "Log out" button per session
  - "Log out all other sessions" button

**Notifications Preferences:**

**Email Notifications:**
- Checkboxes:
  - Content ready for approval
  - Content approved/rejected
  - New user assigned (Manager/Marketer)
  - Payment successful/failed
  - Subscription ending soon
  - Weekly summary
  - Marketing emails
- "Save Preferences" button

**In-app Notifications:**
- Checkboxes (same categories)
- Desktop notifications toggle (browser permission)

**Push Notifications (future - mobile app):**
- Enable toggle
- Categories (same)

**Privacy Settings:**
- Profile visibility (Public/Team Only/Private)
- Show email to team (toggle)
- Data export request button
  - Generates ZIP with all user data
  - Email link when ready
- Delete account button (BIG warning)

### 10.2 Organization Settings (Supervisor)

**Organization Profile:**
- Organization name
- Logo upload
- Address inputs
- Tax ID / VAT number
- Industry
- Company size
- "Save" button

**Team Members (future - multi-user orgs):**
- List members:
  - Name | Email | Role | Last Active | Actions
- "Invite Member" button
- Roles:
  - Owner (1)
  - Admin (can manage billing)
  - Editor (can approve content)
  - Viewer (read-only)

**Billing Contact:**
- Different email for invoices (optional)
- CC additional emails (multi-input)

### 10.3 Company Settings (per Company)

**Basic Info:**
- Company name
- Logo
- Website URL
- Industry
- "Update" button

**Brand Assets:**
- Logo variations upload
  - Primary logo
  - Secondary logo
  - Icon/favicon
- Brand colors (color pickers)
  - Primary color
  - Secondary color
  - Accent colors (multiple)
  - Auto-generate color palette from logo (button)
- Fonts
  - Primary font (dropdown + preview)
  - Secondary font
  - Upload custom fonts (future)

**Social Accounts (per platform):**
- Platform tabs (FB, IG, LI, X, etc.)
- Per platform:
  - Account handle/username
  - Account ID (auto-filled pokud OAuth)
  - Connect Account button (OAuth flow - future)
    - Authorization screen
    - Permissions list
    - "Allow" / "Deny"
  - Status indicator (Connected/Disconnected)
  - Disconnect button

**Content Preferences:**
- Default posting schedule
  - Per platform frequency (dropdown: Daily, 3x/week, etc.)
  - Best times to post (time pickers)
- Automatic approval toggle (use carefully!)
  - Warning dialog
- Content language (dropdown)

**DNA Update:**
- Last updated timestamp
- "Regenerate DNA" button
- "Manual Edit DNA" button

### 10.4 Platform Settings (Admin only)

**General:**
- Platform name (PostHub.work)
- Support email
- Default language
- Default timezone
- Maintenance mode toggle

**AI Configuration:**
- Model selections per task:
  - DNA Scraping (dropdown: Perplexity/Custom)
  - Persona Generation (Gemini/Claude/GPT)
  - Topic Planning (Gemini/Claude/GPT)
  - Blog Posts (Gemini/Claude/GPT)
  - Social Posts (Gemini/Claude/GPT)
- API keys management
  - Per service:
    - Service name
    - API key (masked input)
    - Status indicator
    - Test connection button
    - "Update" button

**Rate Limits:**
- Per tier settings:
  - Max API calls per day
  - Max concurrent generations
  - Queue priority

**Email Templates:**
- List templates:
  - Template name | Type | Language | Actions
- Actions: Edit, Preview, Test Send
- Template Editor:
  - Subject line
  - HTML editor (WYSIWYG)
  - Variables list ({{name}}, {{company}}, etc.)
  - Preview pane
  - Test send (email input)

**Payment Gateway:**
- Provider selection (Stripe/Local processing)
- API keys
- Webhook configuration
- Test mode toggle

**Pricing Configuration:**
- Tier prices (inputs per tier)
- Add-on prices
- Currency
- Tax rates (per country/region)

---

## 11. REPORTING & ANALYTICS

### 11.1 Analytics Dashboard (Admin/Manager)

**Date Range Selector:**
- Presets: Today, Last 7 days, Last 30 days, Last 90 days, Custom
- Date range picker

**KPI Cards (8 cards):**
- Total Revenue (trend)
- New Signups (trend)
- Active Subscribers (trend)
- Churn Rate (percentage)
- Content Generated (count)
- Avg. Revenue Per User (ARPU)
- Customer Lifetime Value (CLV - estimate)
- System Uptime (percentage)

**Charts:**

**Revenue Chart:**
- Line/Bar chart
- Breakdown:
  - By tier
  - By add-ons
  - MRR vs. one-time
- Toggle between views

**User Growth:**
- Stacked area chart
- Segments:
  - Supervisors
  - Marketers  
  - Managers
- Cumulative vs. New (toggle)

**Content Generation:**
- Bar chart
- Per content type:
  - Blog Posts
  - Social Posts
  - Images
  - Videos
- Per month/week

**Tier Distribution:**
- Pie chart
- Shows % users per tier
- Hover → count + revenue

**Churn Analysis:**
- Line chart (churn rate over time)
- Reasons breakdown (pie chart)
- Cohort analysis (heatmap - future)

**Platform Usage:**
- Heatmap
- Metrics:
  - Posts per platform
  - Engagement (future - pokud tracking)

**Funnel Analysis (future):**
- Conversion funnel:
  - Visitor → Signup → Trial → Paid → Active
- Drop-off rates per stage

### 11.2 Supervisor Reports (per Supervisor)

**Content Performance:**
- Table:
  - Content | Platform | Published Date | Engagement | Clicks | Conversions
- Sortable columns
- Export CSV

**Engagement Metrics (future - requires platform API):**
- Per platform charts:
  - Likes, Comments, Shares over time
  - Best performing posts (thumbnails)
  - Worst performing posts

**ROI Calculator (future):**
- Input:
  - Monthly subscription cost
  - Estimated value per lead/customer
  - Conversions from content
- Output:
  - ROI %
  - Break-even analysis

### 11.3 Marketer Reports

**My Supervisors Performance:**
- Table:
  - Supervisor | Content Generated | Approval Rate | Engagement Score | Revenue
- Filters: Date range, Status
- Export CSV/PDF

**Time Saved Metric:**
- Estimate hours saved by automation
- vs. manual content creation

**Quality Score:**
- Based on:
  - Approval rate
  - Regeneration frequency
  - Feedback sentiment (future - NLP)
- Chart over time

### 11.4 Export & Reporting

**Report Builder:**
- Select metrics (checkboxes)
- Select date range
- Select format:
  - PDF (formatted report with charts)
  - CSV (raw data)
  - Excel (with charts)
  - JSON (API data)
- "Generate Report" button
- Download link v email

**Scheduled Reports (future):**
- Create scheduled report:
  - Frequency (Weekly, Monthly)
  - Day of week/month
  - Recipients (multi-email)
  - Template selection
- List scheduled reports:
  - Name | Frequency | Next Run | Recipients | Actions

---

## 12. KOMUNIKAČNÍ KOMPONENTY

### 12.1 Notifications System

**Notification Bell (Header):**
- Icon 🔔 s badge (unread count)
- Click → dropdown panel

**Notification Dropdown Panel:**
- Header:
  - "Notifications" title
  - "Mark all as read" link
  - Filter tabs: All, Unread, Important
- List (scrollable, max 10 visible):
  - Each notification:
    - Icon (type-specific)
    - Title (bold if unread)
    - Message snippet
    - Timestamp (relative: "2 min ago")
    - Unread indicator (blue dot)
    - Click → action/detail
- "View All Notifications" link (bottom)
- Empty state: "No notifications"

**Notification Types & Templates:**

**Content Ready:**
- Icon: ✅
- "[Persona Name] blog post is ready for review"
- Click → Blog post detail

**Approval Needed:**
- Icon: 👀
- "New content awaiting your approval"
- Click → Approval queue

**Content Approved:**
- Icon: 🎉
- "Your content for [Date] was approved!"

**Content Rejected:**
- Icon: ❌
- "[Marketer] requested changes to [Content]"
- Click → Content with feedback

**Payment Success:**
- Icon: 💳
- "Payment of [Amount] received. Thank you!"
- Click → Invoice

**Payment Failed:**
- Icon: ⚠️
- "Payment failed. Please update your payment method."
- Click → Billing

**Subscription Ending:**
- Icon: ⏰
- "Your subscription ends in [X] days"
- Click → Billing

**New User Assigned:**
- Icon: 👤
- "[Supervisor Name] was assigned to you"
- Click → Supervisor detail

**Affiliate Conversion:**
- Icon: 🎯
- "New referral converted! +[Amount] earned"
- Click → Affiliate dashboard

**System Announcement:**
- Icon: 📢
- "New feature available: [Feature Name]"
- Click → Feature page/changelog

**Notification Center (full page):**
- All notifications (paginated)
- Advanced filters:
  - Type
  - Date range
  - Read/Unread
  - Priority
- Bulk actions:
  - Mark as read
  - Delete
- Search

### 12.2 In-app Messaging (future)

**Messages Icon (Header):**
- Icon 💬 s badge
- Click → dropdown

**Messages Dropdown:**
- Recent conversations (last 5)
- Each:
  - Avatar
  - Name
  - Last message snippet
  - Timestamp
  - Unread badge
- "View All Messages" link

**Messages Page:**
- Two-column layout:
  - **Left:** Conversation list
    - Search conversations
    - Filter: All, Unread, Archived
    - List items:
      - Avatar
      - Name + role badge
      - Last message
      - Timestamp
      - Unread badge
  - **Right:** Conversation thread
    - Header:
      - Name + avatar
      - Role
      - Online status (future)
      - Actions menu (⋮)
    - Messages thread (scrollable)
      - Message bubbles (left/right)
      - Timestamp
      - Read receipts (future)
    - Input area:
      - Textarea
      - Emoji picker button
      - Attach file button (future)
      - Send button

**Compose New Message:**
- Modal
- To: (autocomplete - select user)
- Subject: (optional)
- Message: (textarea)
- "Send" button

### 12.3 Email System

**Automated Emails:**

**Welcome Email (po registraci):**
- Subject: "Welcome to PostHub! 🎉"
- Content:
  - Welcome message
  - Quick start guide (steps)
  - Links to resources
  - Support contact

**Trial Ending Reminder:**
- Subject: "Your PostHub trial ends in [X] days"
- Content:
  - What they've accomplished
  - What they'll lose
  - Upgrade CTA
  - FAQs link

**Payment Receipt:**
- Subject: "Payment Received - Invoice #[123]"
- Content:
  - Thank you message
  - Invoice attached (PDF)
  - Summary (plan, amount)
  - Support link

**Content Ready:**
- Subject: "[X] new content items ready for approval"
- Content:
  - List of content (links)
  - Deadline reminder
  - Quick approve link (future - magic link)

**Weekly Digest (optional):**
- Subject: "Your PostHub Weekly Summary"
- Content:
  - Content generated this week
  - Upcoming scheduled posts
  - Performance highlights (future)
  - Tips & tricks

**Email Preferences Link:**
- Footer všech emailů
- Link na Settings > Notifications

### 12.4 Support & Help

**Help Icon (Header nebo Floating):**
- Icon ❓ nebo "Help"
- Click → dropdown/modal

**Help Menu:**
- Search bar (search knowledge base)
- Quick links:
  - Getting Started Guide
  - Video Tutorials
  - FAQs
  - Contact Support
  - Feature Requests
  - Report Bug

**Knowledge Base (separate page nebo embedded):**
- Categories (collapsible):
  - Getting Started
  - Content Creation
  - Billing & Plans
  - Troubleshooting
  - API Documentation (future)
- Search + filter
- Article view:
  - Breadcrumb
  - Title
  - Content (rich text)
  - "Was this helpful?" (👍👎)
  - Related articles

**Contact Support:**
- Form modal:
  - Category dropdown (Technical, Billing, Feature Request, etc.)
  - Subject input
  - Message textarea
  - Attach screenshot/file (drag & drop)
  - Priority (Low/Medium/High)
  - "Submit Ticket" button
- Success:
  - "Ticket #[XXX] created"
  - "We'll respond within [X] hours"
  - Email notification

**Live Chat (future):**
- Floating chat button (bottom right)
- Chat window:
  - Agent avatar + name
  - Chat thread
  - Typing indicators
  - File sharing
  - End chat button

---

## 13. UTILITY KOMPONENTY

### 13.1 Loading States

**Page Loading:**
- Full-page loader
  - Logo animation nebo spinner
  - "Loading..." text
  - Progress bar (pokud dlouhé)

**Component Loading:**
- Skeleton screens (placeholder shapes)
- For:
  - Cards (rectangle placeholders)
  - Lists (line placeholders)
  - Images (gray box)
- Shimmer animation (optional)

**Button Loading:**
- Spinner icon místo text
- Button disabled state
- Text "Processing..." (optional)

**SSE Progress (AI generation):**
- Modal overlay nebo in-page section
- Components:
  - Progress bar (0-100%)
  - Percentage text
  - Status message (SSE updates)
  - ETA (estimated time)
  - Animation (pulsing nebo rotating icon)
  - Cancel button
- Example updates:
  - "Initializing... 0%"
  - "Analyzing DNA... 15%"
  - "Generating personas... 40%"
  - "Finalizing... 95%"
  - "Done! ✓ 100%"

### 13.2 Error States

**Error Messages (inline):**
- Per form field:
  - Red text under input
  - Red border on input
  - Error icon
- Example: "Email is required"

**Error Banners:**
- Alert box (top of page nebo section)
- Colors:
  - Red = error
  - Yellow = warning
  - Blue = info
  - Green = success
- Icons
- Dismissable (X button)
- Action button (optional)

**Error Pages:**

**404 Not Found:**
- Large "404" text
- "Page not found" message
- Friendly illustration
- "Go to Dashboard" button
- Search bar (optional)

**403 Forbidden:**
- "Access Denied" message
- Explanation (role permissions)
- "Contact support" link
- "Go Back" button

**500 Server Error:**
- "Oops! Something went wrong"
- Technical details (collapsible - for debug)
- "Refresh" button
- "Contact Support" button
- Error ID (for support reference)

**Network Error:**
- "No internet connection"
- "Retrying..." indicator
- Auto-retry mechanism
- "Try Again" manual button

**API Error Handling:**
- Toast notification (bottom right)
  - Error message
  - Action button (Retry/Dismiss)
  - Auto-dismiss after X seconds
- Console log (pokud dev mode)

### 13.3 Empty States

**Empty List/Table:**
- Icon/illustration
- Primary message: "No [items] yet"
- Secondary message: "Get started by [action]"
- CTA button: "Create [item]"
- Link to guide/help (optional)

**Empty Search Results:**
- Search icon
- "No results for '[query]'"
- Suggestions:
  - Check spelling
  - Try different keywords
  - "Clear filters" button
- "Browse all [items]" link

**Empty Calendar:**
- Calendar icon
- "No content scheduled"
- "Start by generating topics" CTA

**Empty Notifications:**
- Bell icon
- "You're all caught up!"
- Friendly message

### 13.4 Confirmations & Dialogs

**Modal Structure:**
- Overlay (semi-transparent background)
- Modal window (centered)
  - Close button (X - top right)
  - Header (title + optional icon)
  - Body (content/form)
  - Footer (actions)
- Click outside → close (optional, not for critical)
- ESC key → close

**Confirmation Dialogs:**

**Delete Confirmation:**
- Icon: ⚠️ (warning)
- Title: "Delete [item]?"
- Message: "This action cannot be undone."
- Buttons:
  - "Cancel" (secondary, gray)
  - "Delete" (danger, red)
- Optional: Type to confirm (input field)

**Destructive Action:**
- Similar to delete
- Examples:
  - Cancel subscription
  - Remove user
  - Reject content

**Success Confirmation:**
- Icon: ✅
- Title: "[Action] successful!"
- Message: brief confirmation
- Auto-close after 2-3s OR
- "OK" button

**Save Changes Prompt (unsaved work):**
- Trigger: navigating away with unsaved changes
- "You have unsaved changes"
- "Save" / "Discard" / "Cancel" buttons

### 13.5 Tooltips & Popovers

**Tooltip:**
- Hover over element (icon, text, button)
- Small popup (dark background, white text)
- Arrow pointing to element
- Brief explanation (max 1-2 lines)
- Auto-hide on mouse out

**Popover (larger tooltip):**
- Click to open (instead of hover)
- Can contain:
  - Rich text
  - Links
  - Small forms
  - Images
- Close button
- Click outside to close

**Info Icon (ℹ️):**
- Next to labels/headings
- Hover/click → tooltip/popover
- Explains feature or field

### 13.6 Forms & Inputs

**Input Field:**
- Label (above or floating)
- Input box
- Placeholder text (light gray)
- Helper text (below, small font)
- Error message (red, replaces helper)
- Success state (green border, optional)
- Required indicator (red asterisk)
- Character counter (for limited inputs)
- Icons (left or right):
  - Search icon in search input
  - Eye icon for password (show/hide)
  - Calendar icon for date picker

**Textarea:**
- Resizable (vertical only, optional)
- Character/word counter
- Auto-grow (optional)

**Dropdown/Select:**
- Select box
- Arrow icon
- Options list (scrollable)
- Search within dropdown (pokud many options)
- Multi-select (checkboxes)
- "Select All" / "Clear All" (multi-select)

**Date Picker:**
- Input field + calendar icon
- Click → calendar popup
- Month/Year navigation
- Today button
- Presets (Today, Tomorrow, Next Week, etc.)
- Range picker (start + end dates)

**Time Picker:**
- Input field + clock icon
- Hour : Minute
- AM/PM toggle (pokud 12-hour format)
- Dropdown lists (optional)

**Color Picker:**
- Color preview box
- Click → picker popup
- Hex input
- RGB sliders (optional)
- Saved colors (palette)
- Eyedropper tool (future)

**File Upload:**
- **Drag & Drop Zone:**
  - Dashed border
  - "Drag files here or click to browse"
  - Accept formats indicator
  - Size limit indicator
- **After upload:**
  - File preview (thumbnail pokud image)
  - File name
  - File size
  - Progress bar (during upload)
  - Remove button (X)
  - Re-upload button
- **Multiple files:**
  - List of files
  - Reorder (drag handles)

**Switch/Toggle:**
- iOS-style toggle
- ON/OFF states (color change)
- Label (left or right)
- Disabled state

**Checkbox:**
- Box with checkmark
- Label (right)
- Intermediate state (pokud parent of group)
- Disabled state

**Radio Buttons:**
- Circle with dot when selected
- Label (right)
- Group (only one selectable)
- Disabled state

**Slider:**
- Track (line)
- Handle (draggable)
- Min/Max labels
- Current value display
- Step markers (optional)
- Dual handles (range slider)

**Multi-Input (Tags/Chips):**
- Input field
- Enter → add chip
- Chips displayed:
  - Text
  - Remove button (X)
- Autocomplete suggestions (optional)

### 13.7 Tables & Lists

**Table Features:**
- Headers (bold)
- Sortable columns (click header → sort icon)
  - ASC/DESC toggle
- Filterable columns (filter icon → dropdown)
- Search (global or per column)
- Pagination:
  - Page numbers
  - Prev/Next buttons
  - Rows per page dropdown (10, 20, 50, 100)
  - Total count indicator
- Selectable rows (checkboxes)
  - Select all (header checkbox)
  - Bulk actions toolbar (appears when selected)
- Row actions (dropdown menu ⋮ nebo icons)
- Row expand (detail view)
- Sticky header (when scrolling)
- Horizontal scroll (pokud wide)
- Loading state (skeleton rows)
- Empty state

**List View:**
- Item cards (stacked)
- Each card:
  - Primary info (bold/large)
  - Secondary info (smaller)
  - Thumbnail/icon (left)
  - Actions (right)
- Hover state (highlight)
- Click → detail
- Pagination (same as table)

**Grid View:**
- Cards in grid (responsive columns)
- Hover effects (shadow, scale)
- Image/icon top
- Text content
- Actions bottom
- Loading state (skeleton cards)

**Infinite Scroll (optional alternative to pagination):**
- Load more on scroll to bottom
- Loading indicator
- "End of list" message

### 13.8 Navigation & Breadcrumbs

**Breadcrumb:**
- Dashboard > Organizations > Acme Corp > Companies
- Separator: > nebo /
- Clickable links (except last)
- Truncate if too long (... middle parts)
- Mobile: show only last 2 levels

**Tabs:**
- Horizontal tabs (primary navigation within page)
- Active tab highlighted (underline nebo background)
- Click → switch content
- Mobile: scrollable horizontally
- Badge on tab (count, optional)

**Stepper (multi-step form):**
- Horizontal steps indicator
- Completed (✓, green)
- Current (highlighted)
- Upcoming (gray)
- Click previous step to edit (optional)
- Progress bar under steps

**Accordion:**
- Collapsible sections
- Click header → expand/collapse
- Icon (▼/▶) indicates state
- One or multiple open (configurable)

### 13.9 Cards & Panels

**Card Structure:**
- Container (border, shadow)
- Header:
  - Title
  - Subtitle (optional)
  - Actions (icons/buttons)
- Body:
  - Content
  - Image/media (optional)
- Footer:
  - Secondary actions
  - Meta info (date, author, etc.)

**Card Variants:**
- Basic card (white background)
- Hover card (interactive - scale/shadow on hover)
- Clickable card (entire card is link)
- Stats card (KPI - large number + label + trend)
- Media card (image dominant)

**Panel:**
- Larger than card
- Used for complex content
- Collapsible (optional)
- Full-width or column-based

### 13.10 Badges & Labels

**Badge:**
- Small, rounded label
- Used for status, counts, tags
- Colors:
  - Blue = info
  - Green = success/active
  - Yellow = warning/pending
  - Red = error/failed
  - Gray = neutral/inactive
- Sizes: small, medium, large
- Pill shape nebo square

**Status Indicator:**
- Dot (colored circle) + text
- Online/offline
- Active/inactive

**Count Badge:**
- Number in circle
- Used on icons (notifications, messages)
- Max display (e.g., 99+)

### 13.11 Animations & Transitions

**Page Transitions:**
- Fade in/out
- Slide in (from right for forward, left for back)
- Duration: 200-300ms

**Hover Effects:**
- Scale (1.05)
- Shadow increase
- Color change
- Underline (links)

**Loading Animations:**
- Spinner (rotating)
- Dots (pulsing)
- Skeleton (shimmer)
- Progress bar (indeterminate)

**Success Animations:**
- Checkmark draw (SVG animation)
- Confetti (celebration - optional)
- Fade in + slight bounce

**Micro-interactions:**
- Button press (scale down)
- Checkbox check (smooth transition)
- Toggle switch slide
- Ripple effect (material design)

### 13.12 Responsive Design Components

**Mobile Menu:**
- Hamburger icon (☰)
- Slide-in drawer (from left)
- Close button (X)
- Collapsed navigation items
- Swipe to close

**Mobile Cards:**
- Full-width
- Stacked layout
- Tap targets min 44x44px

**Mobile Tables:**
- Horizontal scroll OR
- Card view (each row as card) OR
- Collapsible rows

**Mobile Forms:**
- Full-width inputs
- Larger touch targets
- Sticky submit button (bottom)

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768-1024px
- Desktop: > 1024px
- Wide: > 1440px

---

## 14. SPECIALIZED COMPONENTS

### 14.1 Rich Text Editor (WYSIWYG)

**Toolbar:**
- Formatting:
  - Bold, Italic, Underline, Strikethrough
  - Headings (H1-H6 dropdown)
  - Font size
  - Font family (optional)
- Alignment:
  - Left, Center, Right, Justify
- Lists:
  - Bullet list
  - Numbered list
  - Indent/outdent
- Insert:
  - Link (modal: URL, text, open in new tab)
  - Image (upload nebo URL)
  - Video embed (YouTube, Vimeo)
  - Table (rows x columns)
  - Horizontal rule
  - Special characters
- Advanced:
  - Code block (syntax highlighting)
  - Quote block
  - Clear formatting
- Modes:
  - Visual mode (WYSIWYG)
  - HTML mode (code view)
  - Preview mode (read-only)

**Editor Area:**
- Contenteditable div
- Placeholder text
- Auto-save indicator
- Version history (future - dropdown)

### 14.2 Code Editor (for developer features)

**If API access nebo custom scripts:**
- Syntax highlighting (per language)
- Line numbers
- Autocomplete
- Error highlighting
- Themes (light/dark)
- Full-screen mode
- Copy button

### 14.3 Kanban Board (future - content workflow)

**Columns:**
- Draft
- In Review
- Approved
- Scheduled
- Published

**Cards:**
- Content title
- Type badge
- Persona avatar
- Date
- Drag & drop between columns
- Click → detail

### 14.4 Chart Components

**Library:** Chart.js nebo Recharts

**Chart Types:**
- Line chart (trends)
- Bar chart (comparisons)
- Pie chart (distributions)
- Area chart (cumulative)
- Gauge chart (progress)
- Heatmap (intensity)

**Chart Features:**
- Legend
- Tooltips (hover → values)
- Zoom & pan (optional)
- Export (PNG/SVG)
- Responsive (resize)
- Animations (on load)

### 14.5 Image Gallery

**Grid Layout:**
- Thumbnail grid
- Click → lightbox/modal
- Arrows for next/prev
- Zoom in/out
- Download button
- Delete button (pokud editable)
- Captions overlay

**Lightbox:**
- Full-screen overlay
- Image centered
- Close button (X)
- Navigation arrows
- Thumbnail strip (bottom)
- Click outside → close

### 14.6 Video Player

**Controls:**
- Play/Pause
- Progress bar (seek)
- Volume slider
- Mute button
- Full-screen button
- Playback speed (0.5x, 1x, 1.5x, 2x)
- Captions/subtitles (pokud available)
- Picture-in-Picture (future)

**Thumbnail Preview:**
- Hover progress bar → thumbnail preview
- Time indicator

---

## 15. ONBOARDING & TOURS

### 15.1 Product Tour (first login)

**Tour Steps:**
- Welcome modal:
  - "Welcome to PostHub!"
  - "Let's take a quick tour"
  - "Skip" / "Start Tour" buttons

**Step-by-step highlights:**
- Highlight element (spotlight effect)
- Tooltip bubble:
  - Title
  - Description
  - Image/GIF (optional)
  - Step indicator (1/5)
  - "Next" / "Back" / "Skip Tour" buttons
- Steps:
  1. Navigation menu
  2. Companies section
  3. Content Calendar
  4. Billing
  5. Help & Support

**End of tour:**
- "You're ready to go!"
- "Go to Dashboard" button
- "Replay Tour" link (in help menu)

### 15.2 Contextual Tips

**Feature Highlights:**
- Small badge "NEW" nebo "BETA"
- Tooltip on hover
- Dismissable (X button)
- Don't show again checkbox

**Tooltips for First-time Actions:**
- Appears on first encounter
- Example: "Click here to generate your first persona!"
- Dimissable
- Cookie/localStorage to track shown

### 15.3 Progress Indicators (onboarding checklist)

**Dashboard Widget:**
- "Getting Started" card
- Checklist:
  - ✅ Complete profile (done)
  - ✅ Add company (done)
  - ☐ Generate personas
  - ☐ Create first content
  - ☐ Schedule post
- Progress bar (X of 5 complete)
- Collapse after completion (optional)

---

## 16. ACCESSIBILITY COMPONENTS

### 16.1 Keyboard Navigation

**Shortcuts:**
- Tab: Navigate between elements
- Shift+Tab: Navigate backwards
- Enter/Space: Activate button/link
- Esc: Close modal/dropdown
- Arrow keys: Navigate lists/menus

**Focus Indicators:**
- Visible outline on focused elements
- Skip to main content link (for screen readers)

### 16.2 Screen Reader Support

**ARIA Labels:**
- aria-label for icons without text
- aria-describedby for helper text
- aria-live for dynamic updates (notifications, SSE)
- role attributes (button, navigation, etc.)

**Alt Text:**
- All images have alt text
- Decorative images: alt=""

### 16.3 Color Contrast

**WCAG AA Compliance:**
- Text: min contrast ratio 4.5:1
- Large text: min 3:1
- Interactive elements: min 3:1

**Color-blind Friendly:**
- Don't rely on color alone (use icons + text)
- Patterns for chart differentiation

### 16.4 Text Scaling

**Support text resize up to 200%**
- Layout doesn't break
- No horizontal scroll
- All text remains readable

---

## 17. SECURITY & COMPLIANCE UI

### 17.1 Cookie Consent Banner

**First visit:**
- Bottom banner
- Message: "We use cookies to improve your experience"
- Buttons:
  - "Accept All"
  - "Reject All"
  - "Customize" (modal)

**Customize Modal:**
- Categories:
  - Necessary (always on, disabled toggle)
  - Analytics (toggle)
  - Marketing (toggle)
- Description per category
- "Save Preferences" button

### 17.2 Terms & Privacy

**Links (Footer):**
- Terms of Service
- Privacy Policy
- Cookie Policy
- GDPR info

**Pages:**
- Long-form text
- Last updated date
- Print/Download buttons
- "I Agree" button (during signup)

### 17.3 Data Export (GDPR)

**Settings > Privacy > Export Data:**
- "Request Data Export" button
- Confirmation modal
- Processing indicator
- Email notification when ready
- Download link (expires in 7 days)
- ZIP file contains:
  - User profile (JSON)
  - Organizations (JSON)
  - Companies (JSON)
  - Content (files)
  - Billing history (CSV)

### 17.4 Account Deletion

**Settings > Privacy > Delete Account:**
- Big red button
- Warning dialog:
  - List of consequences:
    - All data will be permanently deleted
    - Active subscriptions will be cancelled
    - Cannot be undone
  - Type "DELETE MY ACCOUNT" to confirm
  - "Cancel" / "Delete Account" buttons
- Confirmation email sent
- Retention period notice (e.g., 30 days grace)

---

## 18. ADMIN-SPECIFIC COMPONENTS

### 18.1 System Health Dashboard

**Server Status:**
- List services:
  - API Server
  - Database
  - Redis Cache
  - Celery Workers
  - AI Services (Gemini, Perplexity, etc.)
- Status: 🟢 Healthy / 🟡 Degraded / 🔴 Down
- Uptime percentage
- Last check timestamp
- "Refresh" button

**Resource Usage:**
- Gauges:
  - CPU usage (%)
  - Memory usage (%)
  - Disk usage (%)
  - Network I/O
- Alerts pokud > threshold

**Queue Status:**
- Celery task queues:
  - Queue name
  - Pending tasks
  - Active workers
  - Avg. processing time
- "Clear Queue" button (admin)

**Error Logs:**
- Recent errors (last 50)
  - Timestamp
  - Level (ERROR, WARNING)
  - Message
  - Traceback (collapsible)
- Filter by level
- Search
- Export logs

### 18.2 User Impersonation (Admin/Manager)

**"Login as User" Feature:**
- From user list → Actions → "Login as"
- Warning dialog:
  - "You'll be logged in as [Name]"
  - "Your actions will be logged"
  - "Original session: [Admin Name]"
- Button: "Proceed"

**During impersonation:**
- Top banner (red/orange):
  - "You are logged in as [Name]"
  - "Exit Impersonation" button
- All actions logged with both identities

### 18.3 Feature Flags (Admin)

**Feature Flags Page:**
- Table:
  - Feature Name | Description | Status | Rollout % | Updated | Actions
- Toggle per feature:
  - Enabled/Disabled
  - Rollout percentage slider (gradual rollout)
  - Whitelist users (multi-select)
- Save button

**Examples:**
- Enable video generation
- Enable API access
- Enable new editor
- Beta features

### 18.4 Audit Logs (Admin/Manager)

**Audit Log Page:**
- Filters:
  - User (search/select)
  - Action type (dropdown: Create, Update, Delete, Login, etc.)
  - Resource (Organization, Company, Content, etc.)
  - Date range
- Table:
  - Timestamp | User | Action | Resource | Details | IP Address
- Click row → detail modal (JSON view)
- Export CSV

---

## SUMMARY & PRIORITY MATRIX

### Component Priority (MVP)

**P0 - Must Have (MVP Launch):**
- [ ] Všechny autentizace components
- [ ] All 4 role dashboardy
- [ ] Company creation + DNA forms
- [ ] Persona generation UI
- [ ] Topic planning UI
- [ ] Blog post editor + approval
- [ ] Social post editor (FB, IG, LI, X)
- [ ] Content calendar
- [ ] Billing & subscription UI
- [ ] Basic notifications
- [ ] Mobile responsive layouts

**P1 - Important (Post-MVP, 1-2 měsíce):**
- [ ] Image generation UI
- [ ] Analytics & reporting
- [ ] Affiliate dashboard (úplný)
- [ ] Advanced filters/search
- [ ] Bulk actions
- [ ] Email templates UI
- [ ] Help center integration
- [ ] User management (full)

**P2 - Nice to Have (3-6 měsíců):**
- [ ] Video generation UI (ULTIMATE)
- [ ] In-app messaging
- [ ] Advanced analytics (cohorts, funnels)
- [ ] API playground (dev console)
- [ ] White-label options
- [ ] Multi-language UI
- [ ] Advanced image editor
- [ ] Kanban board view

**P3 - Future:**
- [ ] Mobile apps (iOS, Android)
- [ ] Voice interface (future)
- [ ] AI chat assistant
- [ ] Browser extensions
- [ ] Integrations marketplace

---

## DESIGN SYSTEM RECOMMENDATIONS

### UI Framework Options:
1. **Material-UI (MUI)** - React, comprehensive, enterprise
2. **Ant Design** - React, business applications
3. **Chakra UI** - React, accessible, customizable
4. **Tailwind CSS** - Utility-first, custom design
5. **Shadcn/ui** - Modern, composable components

### Color Palette Suggestion:
- **Primary:** #2563EB (Blue) - trust, professionalism
- **Secondary:** #7C3AED (Purple) - creativity, AI
- **Success:** #10B981 (Green)
- **Warning:** #F59E0B (Amber)
- **Error:** #EF4444 (Red)
- **Neutral:** Gray scale (50-900)

### Typography:
- **Headings:** Inter nebo Poppins (sans-serif)
- **Body:** Inter nebo Open Sans
- **Code:** Fira Code nebo JetBrains Mono

### Spacing Scale:
- 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

### Border Radius:
- Small: 4px
- Medium: 8px
- Large: 16px
- Full: 9999px (pills)

---

**Celkem odhadovaný počet komponent: 300+**

**Celkem odhadovaný počet stránek/views: 80+**

**Celkem odhadovaný počet modal dialogů: 50+**

**Odhadovaný vývoj (full-stack tým 3 lidé):**
- MVP (P0): 4-6 měsíců
- P1 features: +2-3 měsíce
- P2 features: +3-4 měsíce
- **Celkem do plné funkčnosti: 9-13 měsíců**

---

*Tento dokument slouží jako master reference pro všechny UI/UX komponenty PostHub.work SaaS platformy.*
