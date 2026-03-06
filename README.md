# 🚀 VOID DROP - Secure Ephemeral File Sharing Platform

<div align="center">

<img width="1962" height="406" alt="image" src="https://github.com/user-attachments/assets/22202ba8-f27f-43b6-9ed2-14e06ed40347" />


**A military-grade, self-destructing file sharing platform built for privacy-conscious users**

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![AWS](https://img.shields.io/badge/AWS-S3%20%7C%20CloudFront-orange?style=for-the-badge&logo=amazon-aws)](https://aws.amazon.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?style=for-the-badge&logo=vercel)](https://vercel.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

[Live Demo]([Check out](https://void-drop-six.vercel.app/)) • [Documentation](#documentation) • [Architecture](#architecture) • [Security](#security)

</div>

---

## ⚠️ SECURITY DISCLAIMER

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ⚡ CRITICAL SECURITY NOTICE ⚡                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  This platform is designed for TEMPORARY, EPHEMERAL file sharing only.  │
│                                                                         │
│  🔒 ENCRYPTION: All retrieval codes are encrypted using AES-256-CBC     │
│  🔒 PASSWORDS: User passwords are hashed with bcrypt (10 rounds)        │
│  🔒 ZERO-KNOWLEDGE: Server never stores decryption keys                 │
│  🔒 AUTO-SHRED: Files are permanently deleted after expiration          │
│                                                                         │
│  ⚠️  DO NOT use this platform for:                                      │
│      • Long-term storage of sensitive data                              │
│      • Illegal content distribution                                     │
│      • Sharing credentials or API keys                                  │
│      • HIPAA/PCI-DSS regulated data without proper compliance           │
│                                                                         │
│  ⚠️  USERS ARE RESPONSIBLE FOR:                                         │
│      • Content legality in their jurisdiction                           │
│      • Compliance with data protection regulations                      │
│      • Proper handling of sensitive information                         │
│                                                                         │
│  📊 MONITORING: All uploads are logged for security auditing            │
│  🔍 RATE LIMITING: Aggressive limits prevent abuse                      │
│  ⏰ EXPIRATION: Maximum file lifetime is configurable                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Security & Encryption](#security--encryption)
- [AWS Infrastructure](#aws-infrastructure)
- [Rate Limiting](#rate-limiting)
- [Observability](#observability)
- [PWA Implementation](#pwa-implementation)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**Void Drop** is a next-generation, privacy-first file sharing platform that treats data like it should disappear. Built with a "zero-trust" philosophy, every file uploaded is encrypted, time-bombed, and designed to self-destruct after retrieval or expiration.

### Why Void Drop?

- **🔐 Military-Grade Encryption**: AES-256-CBC encryption for retrieval codes, bcrypt password hashing
- **⏰ Self-Destructing Files**: Automatic cleanup via scheduled cron jobs
- **🚀 Blazing Fast**: CloudFront CDN + S3 for global edge delivery
- **📱 Progressive Web App**: Install as native app on any device
- **🔍 Full Observability**: Grafana + Loki + CloudWatch integration
- **🛡️ Rate Limited**: Upstash Redis-based protection against abuse
- **📊 Real-Time Metrics**: Live telemetry dashboard for system health

---

## ✨ Features

### 🎨 Core Features

- **Multi-Format Support**: 
  - 📝 Text & Code (Raw text, source code, markdown)
  - 📊 Data & Config (JSON, CSV, XML, YAML, TOML)
  - 🖼️ Media (Images, PDFs, Audio, Video)
  - 📦 Archives (ZIP, RAR, TAR.GZ)
  - 🗄️ Database (SQL dumps)

- **Smart File Detection**: Automatic MIME type detection and classification
- **Password Protection**: Optional bcrypt-hashed password layer
- **QR Code Sharing**: Instant QR generation for mobile sharing
- **Preview System**: In-browser preview for 15+ file types

### 🎭 User Experience

- **Dark Mode UI**: Cyberpunk-inspired terminal aesthetic
- **Drag & Drop**: Intuitive file upload interface
- **Progress Tracking**: Real-time upload progress bars
- **Mobile Optimized**: Responsive design for all devices
- **Offline Support**: Service Worker caching for PWA

### 🔧 Developer Features

- **TypeScript**: Full type safety across the stack
- **API Routes**: RESTful API with Next.js App Router
- **ORM**: Prisma for type-safe database queries
- **State Management**: Redux Toolkit for client state
- **React Query**: Server state management with caching
- **Structured Logging**: Pino logger with Loki integration

---

## 🏗️ Architecture

### High-Level System Design
<img width="3328" height="2031" alt="image" src="https://github.com/user-attachments/assets/9bcc70b9-dd9c-4ed3-bd1b-f17adf1a1680" />


```
┌─────────────────────────────────────────────────────────────────────────┐
│                            CLIENT LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │   Browser    │  │  Mobile PWA  │  │   Desktop    │                   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                   │
│         │                  │                  │                         │
│         └──────────────────┴──────────────────┘                         │
│                            │                                            │
└────────────────────────────┼────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         VERCEL EDGE NETWORK                             │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  Next.js 16 App Router (React 19 Server Components)                │ │
│  │  • API Routes (Serverless Functions)                               │ │
│  │  • Server-Side Rendering (SSR)                                     │ │
│  │  • Edge Middleware                                                 │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        RATE LIMITING LAYER                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  Upstash Redis (Serverless Redis)                                  │ │
│  │  • Upload Limit: 10 requests / 3 minutes                           │ │
│  │  • Retrieve Limit: 20 requests / 6 minutes                         │ │
│  │  • Sliding Window Algorithm                                        │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        DATABASE LAYER                                   │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  PostgreSQL (Vercel Postgres / Neon / Supabase)                    │ │
│  │  • Prisma ORM with PgAdapter                                       │ │
│  │  • Connection Pooling                                              │ │
│  │  • Encrypted retrieval codes                                       │ │
│  │  • Hashed passwords (bcrypt)                                       │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        STORAGE LAYER (AWS)                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  S3 Bucket (Primary Storage)                                       │ │
│  │  • Stores all uploaded files                                       │ │
│  │  • Pre-signed URLs for direct upload/download                      │ │
│  │  • Lifecycle policies for auto-deletion                            │ │
│  │  • Server-side encryption (SSE-S3)                                 │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                             │                                           │
│                             ▼                                           │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  CloudFront CDN (Global Distribution)                              │ │
│  │  • Edge caching for faster downloads                               │ │
│  │  • HTTPS enforcement                                               │ │
│  │  • Custom domain support                                           │ │
│  │  • Origin Access Identity (OAI) for S3 security                    │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     OBSERVABILITY LAYER                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │
│  │  Grafana Loki    │  │  CloudWatch      │  │  Vercel Analytics│       │
│  │  (Log Aggregation)│  │  (AWS Metrics)   │  │  (Performance)   │      │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘       │
└─────────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        CRON JOBS (Cleanup)                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  Vercel Cron / External Scheduler                                  │ │
│  │  • Runs every 15 minutes                                           │ │
│  │  • Deletes expired files from S3                                   │ │
│  │  • Removes database records                                        │ │
│  │  • Updates telemetry counters                                      │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Flow

#### Upload Flow
```
User → Frontend → Rate Limit Check → Generate Secure Code → 
Encrypt Code → Store Metadata in DB → Get S3 Pre-signed URL → 
Direct Upload to S3 → Return Retrieval Code to User
```

#### Download Flow
```
User Enters Code → Decrypt Code → Verify in DB → Check Password (if set) → 
Rate Limit Check → Generate S3 Pre-signed URL → CloudFront CDN → 
Stream File to User → Log Access
```

#### Cleanup Flow
```
Cron Trigger → Query Expired Files → Batch Delete from S3 → 
Delete DB Records → Update Telemetry → Log Results
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16.1.6 (App Router)
- **UI Library**: React 19.2.3
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + Custom CSS
- **State Management**: Redux Toolkit 2.11.2
- **Server State**: TanStack Query 5.90.21
- **Animations**: Framer Motion 12.34.3
- **Icons**: Lucide React 0.575.0
- **UI Components**: Radix UI primitives
- **File Previews**: 
  - PDF: `react-pdf-viewer`, `pdfjs-dist`
  - Video: `@vidstack/react`
  - Code: `react-syntax-highlighter`
  - Markdown: `react-markdown`, `remark-gfm`
  - JSON: `react18-json-view`
  - CSV: `papaparse`
- **QR Codes**: `qrcode.react`
- **Notifications**: `react-hot-toast`

### Backend
- **Runtime**: Node.js (Vercel Serverless)
- **API**: Next.js API Routes (App Router)
- **Database**: PostgreSQL
- **ORM**: Prisma 7.4.1 with PgAdapter
- **Authentication**: Custom bcrypt-based password hashing
- **File Storage**: AWS S3 SDK 3.995.0
- **Rate Limiting**: Upstash Redis + Ratelimit
- **Logging**: Pino + Pino-Loki
- **Observability**: Vercel OTEL + OpenTelemetry

### Infrastructure
- **Hosting**: Vercel (Serverless Functions + Edge Network)
- **CDN**: AWS CloudFront
- **Storage**: AWS S3
- **Database**: PostgreSQL (Vercel Postgres / Neon)
- **Cache**: Upstash Redis (Serverless)
- **Monitoring**: Grafana Cloud (Loki + Prometheus)
- **Logs**: CloudWatch + Grafana Loki
- **Cron**: Vercel Cron Jobs

### DevOps
- **Version Control**: Git
- **Package Manager**: npm
- **Linting**: ESLint 9
- **Type Checking**: TypeScript
- **Database Migrations**: Prisma Migrate
- **Environment**: dotenv

---

## 📁 Project Structure

```
null-share/
├── 📂 prisma/
│   ├── migrations/              # Database migration history
│   └── schema.prisma           # Prisma schema definition
│
├── 📂 public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service Worker
│   ├── icon-192.png            # PWA icon (192x192)
│   ├── icon-512.png            # PWA icon (512x512)
│   ├── apple-touch-icon.png    # iOS icon
│   └── splash.html             # PWA splash screen
│
├── 📂 src/
│   ├── 📂 app/                 # Next.js App Router
│   │   ├── 📂 api/             # API Routes
│   │   │   ├── sender/         # Upload endpoint
│   │   │   ├── receiver/       # Download endpoint
│   │   │   ├── verify/         # Code verification
│   │   │   ├── metrics/        # Telemetry endpoint
│   │   │   └── cron/
│   │   │       └── shred/      # Cleanup cron job
│   │   ├── 📂 receive/         # Download pages
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   ├── globals.css         # Global styles
│   │   └── template.tsx        # Page template
│   │
│   ├── 📂 aws/
│   │   └── s3.ts               # S3 service wrapper
│   │
│   ├── 📂 components/
│   │   ├── loader/             # Loading animations
│   │   ├── metrics/            # Telemetry dashboard
│   │   ├── preview/            # File preview components
│   │   ├── provider/           # Context providers
│   │   ├── receive/            # Download UI
│   │   ├── success/            # Success states
│   │   └── ui/                 # Reusable UI components
│   │
│   ├── 📂 lib/
│   │   ├── en-de-cryption.ts   # Encryption utilities
│   │   ├── password-encrypt-decrypt.ts  # Password hashing
│   │   ├── rateLimit.ts        # Rate limiting config
│   │   ├── prisma.ts           # Prisma client
│   │   ├── logger.ts           # Pino logger setup
│   │   ├── detectFileType.ts   # MIME detection
│   │   ├── classifyUploads.ts  # File classification
│   │   └── utils.ts            # Helper functions
│   │
│   ├── 📂 services/
│   │   ├── uploads/            # Upload business logic
│   │   └── metrics/            # Metrics service
│   │
│   ├── 📂 store/
│   │   ├── store.ts            # Redux store
│   │   ├── hooks.ts            # Typed Redux hooks
│   │   └── reducer/
│   │       └── privacyStore.ts # Privacy state slice
│   │
│   ├── instrumentation.ts      # OpenTelemetry setup
│   └── proxy.ts                # CloudFront proxy
│
├── 📂 generated/
│   └── prisma/                 # Generated Prisma client
│
├── .env                        # Environment variables
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

### Key Directories Explained

#### `/src/app/api/`
Contains all serverless API endpoints:
- **sender**: Handles file uploads, generates retrieval codes
- **receiver**: Handles file downloads, verifies codes
- **verify**: Pre-download code verification
- **metrics**: System telemetry and statistics
- **cron/shred**: Scheduled cleanup job

#### `/src/aws/`
AWS service integrations:
- S3 upload/download with pre-signed URLs
- Batch deletion for cleanup
- CloudFront proxy configuration

#### `/src/lib/`
Core utilities and helpers:
- **en-de-cryption.ts**: AES-256-CBC encryption for retrieval codes
- **password-encrypt-decrypt.ts**: bcrypt password hashing
- **rateLimit.ts**: Upstash Redis rate limiting
- **logger.ts**: Pino logger with Grafana Loki integration
- **prisma.ts**: Database client with connection pooling

#### `/src/components/`
React components organized by feature:
- **preview/**: File preview components (PDF, video, code, etc.)
- **loader/**: Loading states and animations
- **metrics/**: Real-time telemetry dashboard

---

## 🗄️ Database Schema

### Prisma ORM Configuration

**ORM**: Prisma 7.4.1  
**Database**: PostgreSQL  
**Adapter**: `@prisma/adapter-pg` (for Vercel Postgres compatibility)  
**Client Location**: `generated/prisma/`

### Schema Models

#### 1. Upload Model

Stores metadata for all uploaded files.

```prisma
model Upload {
  id           String        @id @default(uuid()) @db.Uuid
  type         UploadType    // Enum: File classification
  name         String        // Original filename
  size         Int           // File size in bytes
  status       UploadStatus  @default(PENDING) // PENDING | FAILED | COMPLETED
  code         String        @unique // Encrypted retrieval code (AES-256-CBC)
  s3_key       String        @unique // S3 object key
  content_hash String?       // bcrypt hash of user password (optional)
  mime_type    String        // MIME type (e.g., image/png)
  expires_at   DateTime      // Auto-deletion timestamp
  created_at   DateTime      @default(now())
}
```

**Fields Explained**:
- `id`: UUID primary key
- `type`: File classification (see UploadType enum)
- `code`: **Encrypted** retrieval code (never stored in plaintext)
- `s3_key`: Unique S3 object identifier
- `content_hash`: bcrypt hash of optional password (10 rounds)
- `expires_at`: Expiration timestamp for auto-shredding

#### 2. SystemTelemetry Model

Tracks platform-wide statistics.

```prisma
model SystemTelemetry {
  id                Int @id @default(1)
  total_uploads     Int @default(0)
  total_shreds      Int @default(0)
  
  // Text & Code
  raw_text_count    Int @default(0)
  text_file_count   Int @default(0)
  code_count        Int @default(0)
  markdown_count    Int @default(0)
  
  // Data & Config
  data_struct_count Int @default(0)
  config_file_count Int @default(0)
  
  // Media
  image_raster_count Int @default(0)
  image_vector_count Int @default(0)
  pdf_count          Int @default(0)
  audio_count        Int @default(0)
  video_count        Int @default(0)
  
  // System
  archive_count      Int @default(0)
  executable_count   Int @default(0)
  sql_count          Int @default(0)
  unknown_count      Int @default(0)
}
```

**Purpose**: Single-row table (id=1) for atomic counter updates.

### Enums

#### UploadType
```prisma
enum UploadType {
  // Text & Code
  RAW_TEXT        // Terminal-style textarea input
  TEXT_FILE       // .txt files
  SOURCE_CODE     // .py, .js, .java, .rs, etc.
  MARKDOWN        // .md, .mdx
  
  // Data & Config
  DATA_STRUCTURE  // .json, .csv, .xml
  CONFIG_FILE     // .yaml, .toml, .env, .conf
  
  // Media
  IMAGE_RASTER    // .png, .jpg, .webp, .gif
  IMAGE_VECTOR    // .svg
  PDF_DOCUMENT    // .pdf
  AUDIO_PAYLOAD   // .mp3, .wav, .m4a
  VIDEO_CLIP      // .mp4, .webm
  
  // System & Compressed
  ARCHIVED_BLOB   // .zip, .rar, .tar.gz
  EXECUTABLE      // .exe, .bin, .dmg
  DATABASE_SQL    // .sql dumps
  UNKNOWN_BINARY  // Unclassified
}
```

#### UploadStatus
```prisma
enum UploadStatus {
  PENDING    // Upload initiated
  FAILED     // Upload failed
  COMPLETED  // Upload successful
}
```

### Database Migrations

Run migrations with:
```bash
npx prisma migrate dev --name migration_name --schema=./prisma/schema.prisma
```

Generate Prisma client:
```bash
npx prisma generate --schema=./prisma/schema.prisma
```

---

## 🔐 Security & Encryption

### Multi-Layer Security Architecture

#### Layer 1: Retrieval Code Encryption (AES-256-CBC)

**Algorithm**: AES-256-CBC (Advanced Encryption Standard)  
**Key Size**: 256 bits (32 bytes)  
**IV**: Fixed 16-byte initialization vector  
**Purpose**: Encrypt retrieval codes before database storage

```typescript
// Code Generation (Cryptographically Secure)
function generatePerfectlySecureCode(length: number = 6): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const maxSafeByte = 256 - (256 % characters.length);
  
  let result = '';
  while (result.length < length) {
    const byte = randomBytes(1)[0];
    if (byte < maxSafeByte) {
      result += characters[byte % characters.length];
    }
  }
  return result;
}

// Encryption
function encryptCode(text: string): string {
  const cipher = createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// Decryption
function decryptCode(encryptedText: string): string {
  const decipher = createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

**Why AES-256-CBC?**
- Industry standard for symmetric encryption
- NIST-approved algorithm
- Resistant to brute-force attacks (2^256 possible keys)
- Fast encryption/decryption for short strings

#### Layer 2: Password Hashing (bcrypt)

**Algorithm**: bcrypt  
**Salt Rounds**: 10 (2^10 = 1024 iterations)  
**Purpose**: Hash optional user passwords for file protection

```typescript
// Hashing
async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

// Verification
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}
```

**Why bcrypt?**
- Adaptive hashing (configurable work factor)
- Built-in salt generation
- Resistant to rainbow table attacks
- Slow by design (prevents brute-force)

#### Layer 3: S3 Pre-Signed URLs

**Expiration**: 15 minutes (900 seconds)  
**Purpose**: Temporary, time-limited access to S3 objects

```typescript
async function getUploadUrl(key: string, mimeType: string, fileSize: number) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
    ContentType: mimeType,
    ContentLength: fileSize,
  });
  return await getSignedUrl(s3, command, { expiresIn: 900 });
}
```

**Benefits**:
- No credentials exposed to client
- Automatic expiration
- Direct upload/download (bypasses server)

#### Layer 4: HTTPS Enforcement

- All traffic encrypted with TLS 1.3
- CloudFront enforces HTTPS
- HSTS headers enabled

### Security Best Practices Implemented

✅ **No Plaintext Storage**: Retrieval codes encrypted at rest  
✅ **Password Hashing**: bcrypt with 10 rounds  
✅ **Rate Limiting**: Prevents brute-force attacks  
✅ **Input Validation**: File type and size checks  
✅ **CORS Protection**: Restricted origins  
✅ **SQL Injection Prevention**: Prisma ORM parameterized queries  
✅ **XSS Protection**: React auto-escaping  
✅ **CSRF Protection**: SameSite cookies  
✅ **Secure Headers**: CSP, X-Frame-Options, etc.  
✅ **Audit Logging**: All operations logged to Grafana Loki  

---

## ☁️ AWS Infrastructure

### S3 Bucket Configuration

**Bucket Name**: Configured via `S3_BUCKET_NAME` environment variable  
**Region**: Configured via `AWS_REGION` environment variable  
**Purpose**: Primary storage for all uploaded files

#### What S3 Stores

```
S3 Bucket Structure:
└── uploads/
    ├── {uuid-1}.png          # Image files
    ├── {uuid-2}.pdf          # PDF documents
    ├── {uuid-3}.mp4          # Video files
    ├── {uuid-4}.json         # Data files
    ├── {uuid-5}.zip          # Archives
    └── ...                   # All file types
```

**Storage Strategy**:
- Each file stored with UUID-based key (e.g., `a3f2b1c4-5678-90ab-cdef-1234567890ab.pdf`)
- Original filename stored in database, not S3
- MIME type preserved in S3 metadata
- No folder structure (flat namespace)

#### S3 Operations

##### 1. Direct Upload (Pre-Signed URL)
```typescript
// Generate pre-signed PUT URL
const uploadUrl = await s3Service.getUploadUrl(s3Key, mimeType, fileSize);

// Client uploads directly to S3 (bypasses server)
await fetch(uploadUrl, {
  method: 'PUT',
  body: file,
  headers: { 'Content-Type': mimeType }
});
```

**Benefits**:
- Reduces server load
- Faster uploads (direct to S3)
- No file size limits on server
- Automatic multipart upload for large files

##### 2. Download (Pre-Signed URL)
```typescript
// Generate pre-signed GET URL
const downloadUrl = await s3Service.getDownloadUrl(s3Key);

// Client downloads directly from S3 (via CloudFront)
window.location.href = downloadUrl;
```

##### 3. Batch Deletion (Cleanup)
```typescript
// Delete multiple files in one request
await s3Service.deleteFiles([
  'uuid-1.png',
  'uuid-2.pdf',
  'uuid-3.mp4'
]);
```

**Optimization**: Batch deletion reduces API calls during cleanup.

#### S3 Security

- **Bucket Policy**: Private (no public access)
- **Access Control**: IAM credentials only
- **Encryption**: Server-side encryption (SSE-S3)
- **Versioning**: Disabled (ephemeral storage)
- **Lifecycle Rules**: Optional (can be configured for auto-deletion)

### CloudFront CDN

**Distribution**: Configured via `NEXT_PUBLIC_CLOUDFRONT_DOMAIN` environment variable  
**Purpose**: Global edge caching and HTTPS delivery

#### How CloudFront Works

```
User Request → CloudFront Edge Location → Origin (S3) → Cache → User
                    ↓
              (Cached for 24h)
                    ↓
          Subsequent requests served from edge
```

#### CloudFront Configuration

```typescript
// next.config.ts
async rewrites() {
  return [
    {
      source: '/get-file/:path*',
      destination: `${cloudFrontDomain}/:path*`,
    },
  ];
}
```

**Rewrite Flow**:
```
Client Request: /get-file/uuid-123.png
      ↓
CloudFront: https://d1234567890.cloudfront.net/uuid-123.png
      ↓
S3 Origin: s3://bucket-name/uuid-123.png
```

#### CloudFront Benefits

✅ **Global Edge Network**: 400+ edge locations worldwide  
✅ **Low Latency**: Files cached near users  
✅ **HTTPS Enforcement**: Automatic SSL/TLS  
✅ **DDoS Protection**: AWS Shield Standard included  
✅ **Cost Optimization**: Reduced S3 data transfer costs  
✅ **Custom Domain**: Support for custom domains  

#### CloudFront Security

- **Origin Access Identity (OAI)**: S3 bucket only accessible via CloudFront
- **HTTPS Only**: HTTP requests redirected to HTTPS
- **Signed URLs**: Pre-signed URLs expire after 15 minutes
- **Geo-Restrictions**: Optional (can block specific countries)

### AWS SDK Integration

**SDK Version**: `@aws-sdk/client-s3` v3.995.0  
**Features Used**:
- `PutObjectCommand`: Upload files
- `GetObjectCommand`: Download files
- `DeleteObjectCommand`: Delete single file
- `DeleteObjectsCommand`: Batch delete
- `@aws-sdk/s3-request-presigner`: Generate signed URLs
- `@aws-sdk/lib-storage`: Multipart upload for large files

#### Multipart Upload Configuration

```typescript
const parallelUploads3 = new Upload({
  client: s3,
  params: {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: mimeType,
  },
  partSize: 1024 * 1024 * 5,  // 5 MB per part
  queueSize: 4,                // 4 concurrent uploads
});
```

**Benefits**:
- Handles files > 5 GB
- Automatic retry on failure
- Progress tracking
- Parallel part uploads

---

## 🚦 Rate Limiting

### Upstash Redis Configuration

**Provider**: Upstash (Serverless Redis)  
**Algorithm**: Sliding Window  
**Purpose**: Prevent abuse and DDoS attacks

### Rate Limit Rules

#### 1. Upload Endpoint
```typescript
export const uploadLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "3 m"),
  analytics: true,
  prefix: "void_limit_upload"
});
```

**Limits**:
- **10 uploads per 3 minutes** per IP address
- Sliding window (not fixed window)
- Analytics enabled for monitoring

**Why 10/3m?**
- Prevents spam uploads
- Allows legitimate batch uploads
- Balances UX and security

#### 2. Retrieve Endpoint
```typescript
export const retrieveLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "6 m"),
  analytics: true,
  prefix: "void_limit_retrieve",
});
```

**Limits**:
- **20 retrievals per 6 minutes** per IP address
- More lenient than uploads (read-heavy workload)

### How Sliding Window Works

```
Time:     0s    60s   120s   180s   240s   300s
          |-----|-----|-----|-----|-----|
Requests: 3     2     4     1     0     5

At 180s: Count = 3 + 2 + 4 = 9 (within limit)
At 240s: Count = 2 + 4 + 1 = 7 (within limit)
At 300s: Count = 4 + 1 + 0 + 5 = 10 (at limit)
At 301s: Count = 1 + 0 + 5 = 6 (oldest request dropped)
```

**Advantages over Fixed Window**:
- No burst at window boundaries
- Smoother rate limiting
- More accurate request counting

### Rate Limit Response

When limit exceeded:
```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 120,
  "limit": 10,
  "remaining": 0
}
```

HTTP Status: `429 Too Many Requests`

### Bypass Rate Limits (Admin)

For testing or admin access, add IP whitelist:
```typescript
const whitelistedIPs = ['127.0.0.1', '::1'];
if (whitelistedIPs.includes(clientIP)) {
  // Skip rate limit check
}
```

---

## 📊 Observability & Monitoring

### Logging Stack

#### Pino Logger

**Library**: `pino` v10.3.1  
**Transport**: `pino-loki` v3.0.0  
**Purpose**: Structured JSON logging

```typescript
logger.info({
  event: 'S3_UPLOAD_SUCCESS',
  s3Key: 'uuid-123.png',
  mimeType: 'image/png',
  status: 'success'
}, 'File uploaded to S3');
```

**Log Levels**:
- `info`: Normal operations
- `warn`: Potential issues
- `error`: Failures and exceptions

#### Grafana Loki Integration

**Provider**: Grafana Cloud  
**Endpoint**: Configured via `GRAFANA_LOKI_URL`  
**Authentication**: Basic Auth (username + token)

**Log Shipping**:
```typescript
// Serverless environment (Vercel)
async function sendToLoki(data: any, level: string, msg?: string) {
  await fetch(`${GRAFANA_LOKI_URL}/loki/api/v1/push`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${btoa(`${USER_ID}:${TOKEN}`)}`
    },
    body: JSON.stringify({
      streams: [{
        stream: { application: 'void-drop', level },
        values: [[timestamp, JSON.stringify({ ...data, msg, level })]]
      }]
    })
  });
}
```

**Log Labels**:
- `application`: "void-drop"
- `level`: "info" | "warn" | "error"
- `event`: Custom event type (e.g., "S3_UPLOAD_SUCCESS")

### OpenTelemetry (OTEL)

**Library**: `@vercel/otel` v2.1.1  
**Purpose**: Distributed tracing and performance monitoring

```typescript
// instrumentation.ts
import { registerOTel } from '@vercel/otel';

export function register() {
  registerOTel({
    serviceName: "void-drop",
  });
}
```

**Metrics Collected**:
- Request duration
- Function execution time
- Database query latency
- S3 operation timing
- Error rates

### CloudWatch Integration

**AWS Service**: CloudWatch Logs + Metrics  
**Purpose**: AWS-specific monitoring

**Metrics Tracked**:
- S3 bucket size
- S3 request count
- CloudFront cache hit ratio
- Lambda function errors (if using Lambda)

### Grafana Dashboards

**Recommended Panels**:

1. **Upload Metrics**
   - Total uploads (counter)
   - Uploads per minute (rate)
   - Upload failures (error rate)

2. **Download Metrics**
   - Total downloads (counter)
   - Downloads per minute (rate)
   - Average download time

3. **Storage Metrics**
   - Total files in S3
   - Total storage size
   - Files by type (pie chart)

4. **Rate Limiting**
   - Rate limit hits per minute
   - Top blocked IPs
   - Limit utilization percentage

5. **Error Tracking**
   - Error rate by endpoint
   - Error types (grouped)
   - Failed operations timeline

### Sample Grafana Query (LogQL)

```logql
# Count uploads in last 1 hour
count_over_time({application="void-drop", event="S3_UPLOAD_SUCCESS"}[1h])

# Error rate
sum(rate({application="void-drop", level="error"}[5m]))

# Top error types
topk(10, sum by (event) (count_over_time({application="void-drop", level="error"}[1h])))
```

### Alerting

**Recommended Alerts**:
- Error rate > 5% for 5 minutes
- Upload failures > 10 in 1 minute
- S3 bucket size > 80% quota
- Rate limit hits > 100 in 1 minute
- Cron job failures

---

## 📱 PWA Implementation

### Progressive Web App Features

**Void Drop** is a fully installable Progressive Web App that works offline and provides a native app experience.

#### Manifest Configuration

```json
{
  "name": "Void Drop",
  "short_name": "VoidDrop",
  "description": "Secure temporary file-sharing and payload delivery platform",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#000000",
  "theme_color": "#CCFF00",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

#### Service Worker

**File**: `public/sw.js`  
**Purpose**: Offline caching and background sync

**Caching Strategy**:
```javascript
// Cache-first for static assets
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/static/')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
```

**Cache Control Headers**:
```typescript
// next.config.ts
async headers() {
  return [
    {
      source: "/sw.js",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=0, must-revalidate",
        },
        {
          key: "Service-Worker-Allowed",
          value: "/",
        },
      ],
    },
  ];
}
```

### PWA Installation

#### Desktop (Chrome/Edge)
1. Visit the site
2. Click install icon in address bar
3. Confirm installation
4. App opens in standalone window

#### Mobile (iOS)
1. Open in Safari
2. Tap Share button
3. Select "Add to Home Screen"
4. App icon appears on home screen

#### Mobile (Android)
1. Open in Chrome
2. Tap "Add to Home Screen" prompt
3. Confirm installation
4. App appears in app drawer

### PWA Benefits

✅ **Offline Access**: Cached pages work without internet  
✅ **Install Prompt**: Native install experience  
✅ **Standalone Mode**: No browser UI  
✅ **Fast Loading**: Service Worker caching  
✅ **Push Notifications**: (Can be added)  
✅ **Background Sync**: (Can be added)  
✅ **App-Like Feel**: Full-screen experience  

### How PWA Changes the Game

#### Traditional Web App
```
User → Browser → Server → Response → Render
        ↓
   (Always online)
        ↓
   (Browser chrome visible)
```

#### PWA
```
User → Installed App → Service Worker → Cache/Network → Render
              ↓
        (Works offline)
              ↓
        (Standalone window)
              ↓
        (Native app feel)
```

**Key Differences**:
1. **Installation**: PWAs install like native apps
2. **Offline**: Service Workers cache assets
3. **Performance**: Instant loading from cache
4. **Engagement**: Home screen icon increases usage
5. **Updates**: Automatic background updates
6. **Cross-Platform**: One codebase for all devices

### PWA Metrics

**Lighthouse PWA Score**: 100/100 (Target)

**Checklist**:
- ✅ HTTPS enabled
- ✅ Manifest.json present
- ✅ Service Worker registered
- ✅ Icons (192x192, 512x512)
- ✅ Splash screen configured
- ✅ Theme color set
- ✅ Viewport meta tag
- ✅ Offline fallback page

---

## 🚀 Setup & Installation

### Prerequisites

- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **PostgreSQL**: v14 or higher
- **AWS Account**: For S3 and CloudFront
- **Upstash Account**: For Redis rate limiting
- **Grafana Cloud Account**: (Optional) For logging

### Local Development Setup

#### 1. Clone Repository

```bash
git clone https://github.com/yourusername/void-drop.git
cd void-drop/null-share
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Generate Encryption Keys

```bash
# Generate AES-256 key (32 bytes = 64 hex characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate IV (16 bytes = 32 hex characters)
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

#### 4. Configure Environment Variables

Create `.env` file in project root:

```bash
cp .env.example .env
```

See [Environment Variables](#environment-variables) section for details.

#### 5. Setup Database

```bash
# Run migrations
npx prisma migrate dev --schema=./prisma/schema.prisma

# Generate Prisma client
npx prisma generate --schema=./prisma/schema.prisma

# (Optional) Seed database
npx prisma db seed
```

#### 6. Setup AWS S3

1. Create S3 bucket
2. Enable CORS:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```
3. Create IAM user with S3 permissions
4. Save credentials to `.env`

#### 7. Setup CloudFront

1. Create CloudFront distribution
2. Set S3 bucket as origin
3. Configure Origin Access Identity (OAI)
4. Enable HTTPS only
5. Save distribution domain to `.env`

#### 8. Setup Upstash Redis

1. Create Upstash account
2. Create Redis database
3. Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
4. Add to `.env`

#### 9. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔧 Environment Variables

Create `.env` file with the following variables:

### Database
```bash
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/voiddrop?schema=public"
```

### AWS Configuration
```bash
# AWS Credentials
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="AKIA..."
AWS_SECRET_ACCESS_KEY="..."

# S3 Bucket
S3_BUCKET_NAME="void-drop-uploads"

# CloudFront
NEXT_PUBLIC_CLOUDFRONT_DOMAIN="https://d1234567890.cloudfront.net"
```

### Encryption Keys
```bash
# AES-256 encryption key (64 hex characters)
ENCRYPTION_KEY="a1b2c3d4e5f6..."

# Fixed IV for AES (32 hex characters)
FIXED_IV="1a2b3c4d5e6f..."
```

### Rate Limiting (Upstash)
```bash
# Upstash Redis
UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
UPSTASH_REDIS_REST_TOKEN="AXXXabc..."
```

### Cron Job Security
```bash
# Secret key for cron endpoint
CRON_SECRET="your-random-secret-key"
```

### Observability (Optional)
```bash
# Grafana Loki
GRAFANA_LOKI_URL=""
GRAFANA_USER_ID=""
GRAFANA_TOKEN="glc_..."

# Vercel (auto-populated on Vercel)
VERCEL="1"
```

### Example .env File

```bash
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/voiddrop"

# AWS
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
S3_BUCKET_NAME=""
NEXT_PUBLIC_CLOUDFRONT_DOMAIN=""

# Encryption
ENCRYPTION_KEY=""
FIXED_IV=""

# Rate Limiting
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# Cron
CRON_SECRET=""

# Observability
GRAFANA_LOKI_URL=""
GRAFANA_USER_ID=""
GRAFANA_TOKEN=""
```

---

## 🌐 Deployment

### Vercel Deployment (Recommended)

#### Prerequisites
- Vercel account
- GitHub repository

#### Steps

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Import to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository

3. **Configure Environment Variables**
- Add all variables from `.env`
- Vercel Dashboard → Settings → Environment Variables

4. **Configure Build Settings**
```json
{
  "buildCommand": "prisma generate --schema=./prisma/schema.prisma && next build",
  "outputDirectory": ".next",
  "installCommand": "npm install"
}
```

5. **Deploy**
- Click "Deploy"
- Wait for build to complete
- Visit your deployment URL

#### Vercel Configuration

**vercel.json** (optional):
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "DATABASE_URL": "@database-url",
    "AWS_ACCESS_KEY_ID": "@aws-access-key",
    "AWS_SECRET_ACCESS_KEY": "@aws-secret-key"
  }
}
```

#### Setup Cron Job on Vercel

**vercel.json**:
```json
{
  "crons": [
    {
      "path": "/api/cron/shred?key=YOUR_CRON_SECRET",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

**Schedule**: Every 15 minutes

---

## 📡 API Documentation

### Base URL
```
Production: https://yourdomain.com/api
Development: http://localhost:3000/api
```

### Endpoints

#### 1. Upload File

**POST** `/api/sender`

**Headers**:
```
Content-Type: multipart/form-data
```

**Body** (FormData):
```javascript
{
  file: File,
  expiresIn: "1h" | "6h" | "24h" | "7d",
  password: string (optional)
}
```

**Response** (200):
```json
{
  "code": "ABC123",
  "expiresAt": "2024-01-15T12:00:00Z",
  "s3Key": "uuid-123.png",
  "uploadUrl": "https://s3.amazonaws.com/..."
}
```

**Rate Limit**: 10 requests / 3 minutes

---

#### 2. Verify Code

**GET** `/api/verify/[code]`

**Response** (200):
```json
{
  "valid": true,
  "requiresPassword": false,
  "fileName": "document.pdf",
  "fileSize": 1024000,
  "mimeType": "application/pdf",
  "expiresAt": "2024-01-15T12:00:00Z"
}
```

**Response** (404):
```json
{
  "error": "File not found or expired"
}
```

---

#### 3. Download File

**POST** `/api/receiver/[code]`

**Body**:
```json
{
  "password": "optional-password"
}
```

**Response** (200):
```json
{
  "downloadUrl": "https://cloudfront.net/...",
  "fileName": "document.pdf",
  "mimeType": "application/pdf",
  "size": 1024000
}
```

**Response** (401):
```json
{
  "error": "Invalid password"
}
```

**Rate Limit**: 20 requests / 6 minutes

---

#### 4. System Metrics

**GET** `/api/metrics`

**Response** (200):
```json
{
  "totalUploads": 1234,
  "totalShreds": 567,
  "fileTypes": {
    "images": 450,
    "pdfs": 200,
    "videos": 100,
    "code": 300,
    "other": 184
  }
}
```

---

#### 5. Cleanup Cron

**GET** `/api/cron/shred?key=CRON_SECRET`

**Response** (200):
```json
{
  "deleted": 42
}
```

**Response** (401):
```json
{
  "error": "Unauthorized"
}
```

---

## 📸 Screenshots & Previews

### Home Page - Upload Interface
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/2ec8c7ac-7f87-4b75-a066-b302d70ebb89" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/e420d119-739f-4124-ac73-3bbf02f7b621" />

*Cyberpunk-inspired dark mode interface with drag-and-drop file upload*

---

### File Upload - Progress Tracking

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/41c65c6d-2ca7-4f51-afc0-597f60214cae" />


*Real-time upload progress with animated loader*

---

### Success State - Retrieval Code

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/c20daaee-c4fa-4f0e-93c9-ff0d495aec62" />


*Generated retrieval code with QR code for mobile sharing or web based sharing*

---

### Download Page - Code Entry

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/bd065cef-dcb8-4e3f-a41d-043560da9455" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/a71df6b9-36c1-45e2-bfcc-f2f8ada405c1" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/5d8e1061-731f-414c-9ad2-2fb6c1fe90b9" />

*Secure code entry interface with password protection option*

---

### File Preview - PDF Viewer

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/c975a9d8-99e1-48de-90a0-5b005a6e2442" />

*In-browser PDF preview with download option*

---

### File Preview - Code Syntax Highlighting

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/4a2fd865-0ff1-46af-a6c5-b498513edf08" />

*Syntax-highlighted code preview with language detection*

---

### File Preview - Image Gallery

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/b66c1b0a-aca5-406d-b965-84acc756900c" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/88c21dc7-b885-4f86-abd5-7f66c25d409e" />

*High-resolution image preview with zoom functionality*

---

### File Preview - Video Player

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/4edaeb42-e002-4561-a657-f5362626c398" />

*Custom video player with playback controls*

---

### File Preview - Audio Player

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/397ef4a5-8732-4d20-81bc-62b969e733ad" />

*Custom audio player with playback controls*

---

### File Preview - JSON Viewer

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/9fabdcd7-5e9e-4f7a-b07f-41080c76b94d" />

*Interactive JSON tree viewer with collapsible nodes*

---

### File Preview - CSV

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/5fd68188-a2d6-4e4f-bb74-ee6fff089821" />

*CSV viewer*

---

### Metrics Dashboard

<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/5f705465-24f5-42d8-838d-69204271a05a" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/3b4203b3-1c61-45a6-93d7-fab6d79cc09d" />
<img width="4096" height="2236" alt="image" src="https://github.com/user-attachments/assets/792bd6ec-aa71-45a7-a589-5f022d777b5b" />

*Real-time system telemetry and file type distribution*

---

### Mobile PWA - Installed App Home screen

<img width="872" height="1933" alt="image" src="https://github.com/user-attachments/assets/245d73a4-8ec7-4df3-a3ac-557e0404bc40" />

*Standalone PWA running without browser chrome*

---

### Desktop PWA - Standalone Window

<img width="4094" height="2490" alt="image" src="https://github.com/user-attachments/assets/b9599e4b-02a4-49d0-99ab-791cdfff6e09" />

*Desktop PWA running as native application*

---

### Error States - 404 Page

<img width="4094" height="2245" alt="image" src="https://github.com/user-attachments/assets/908c5672-d723-4e29-87f1-1a72ac91763a" />

*Custom 404 error page with navigation options*

---

## 🎨 UI/UX Features

### Design Philosophy

**Theme**: Cyberpunk Terminal Aesthetic  
**Color Palette**:
- Primary: `#CCFF00` (Neon Yellow)
- Background: `#000000` (Pure Black)
- Text: `#FFFFFF` (White)
- Accent: `#00FF00` (Matrix Green)

### Animations

- **Framer Motion**: Smooth page transitions
- **Custom Loaders**: Terminal-style loading animations
- **Hover Effects**: Interactive button states
- **Progress Bars**: Real-time upload tracking

### Responsive Design

- **Mobile First**: Optimized for touch interfaces
- **Tablet Support**: Adaptive layouts
- **Desktop**: Full-featured experience
- **4K Ready**: Scales to high-DPI displays

---

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

### Test Coverage Goals

- Unit Tests: > 80%
- Integration Tests: > 70%
- E2E Tests: Critical paths covered

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Generate Prisma Client
        run: npx prisma generate --schema=./prisma/schema.prisma
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. Prisma Client Not Generated

**Error**: `Cannot find module '@prisma/client'`

**Solution**:
```bash
npx prisma generate --schema=./prisma/schema.prisma
```

---

#### 2. S3 Upload Fails

**Error**: `Access Denied`

**Solution**:
- Check IAM permissions
- Verify CORS configuration
- Confirm bucket policy

---

#### 3. Rate Limit Not Working

**Error**: Rate limits not enforced

**Solution**:
- Verify Upstash Redis connection
- Check environment variables
- Test Redis connectivity

---

#### 4. CloudFront 403 Error

**Error**: `AccessDenied` from CloudFront

**Solution**:
- Configure Origin Access Identity
- Update S3 bucket policy
- Check CloudFront distribution settings

---

#### 5. Database Connection Failed

**Error**: `Can't reach database server`

**Solution**:
```bash
# Test connection
npx prisma db pull --schema=./prisma/schema.prisma

# Reset database
npx prisma migrate reset --schema=./prisma/schema.prisma
```


## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Development Workflow

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit changes**
   ```bash
   git commit -m "Add amazing feature"
   ```
4. **Push to branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open Pull Request**

### Code Style

- Follow TypeScript best practices
- Use Prettier for formatting
- Write meaningful commit messages
- Add tests for new features

### Pull Request Checklist

- [ ] Code follows project style
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] No console errors
- [ ] Responsive design tested

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024 Void Drop

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **Next.js Team**: For the amazing framework
- **Vercel**: For seamless deployment
- **AWS**: For reliable infrastructure
- **Upstash**: For serverless Redis
- **Grafana**: For observability tools
- **Prisma**: For type-safe database access
- **Open Source Community**: For incredible libraries

---

## 📞 Support

Need help? Reach out:

- **Email**: riteshy1802@gmail.com


<div align="center">

## ⚡ MADE WITH BRAIN VOID ENERGY ⚡

**Built with passion, secured with paranoia, deployed with confidence.**

**[⬆ Back to Top](#-void-drop---secure-ephemeral-file-sharing-platform)**

*Last Updated: March 2026*

</div>
