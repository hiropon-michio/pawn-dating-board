# Pawn Dating Board 🐉

ドラゴンズドグマ2のポーンをTinder風にスワイプして指名できるマッチングボード

## セットアップ

### 1. 必要なパッケージをインストール

```bash
npm install
```

### 2. 環境変数設定

`.env.example`をコピーして`.env`を作成：

```bash
cp .env.example .env
```

### 3. サーバー起動

開発モード：
```bash
npm run dev
```

または本番モード：
```bash
npm start
```

### 4. ブラウザでアクセス

```
http://localhost:5000
```

## 使い方

1. **登録/ログイン**：ユーザー名、メール、パスワードで登録
2. **ポーン投稿**：写真 + ポーン情報（名前、職業、レベル）を投稿
3. **スワイプ**：大きなカードでポーンを閲覧
   - 左スワイプ（またはパスボタン）：パス
   - 右スワイプ（またはハートボタン）：指名
4. **指名済み**：指名したポーンを一覧表示

## 機能

- ✅ ユーザー認証（登録・ログイン）
- ✅ ポーン投稿（画像アップロード）
- ✅ Tinder風スワイプUI
- ✅ 指名機能（お気に入り登録）
- ✅ レスポンシブデザイン

## 技術スタック

- **フロントエンド**：HTML/CSS/JavaScript
- **バックエンド**：Node.js + Express
- **データベース**：SQLite3
- **ファイル保存**：��ーカルストレージ

## API エンドポイント

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン

### ポーン
- `GET /api/pawns` - 全ポーン取得
- `GET /api/pawns/:id` - ポーン詳細
- `POST /api/pawns` - ポーン投稿（認証必須）
- `DELETE /api/pawns/:id` - ポーン削除（認証必須）

### 指名
- `GET /api/favorites` - 指名済みポーン取得（認証必須）
- `POST /api/favorites` - ポーン指名（認証必須）
- `DELETE /api/favorites/:pawn_id` - 指名取り消し（認証必須）

## ファイル構成

```
pawn-dating-board/
├── index.js                  # メインサーバーファイル
├── server/
│   ├── db.js                 # データベース初期化・ユーティリティ
│   └── routes/
│       ├── auth.js           # 認証エンドポイント
│       ├── pawns.js          # ポーンエンドポイント
│       └── favorites.js      # 指名エンドポイント
├── public/
│   ├── index.html            # フロントエンド
│   └── uploads/              # アップロード画像保存先
├── package.json
└── README.md
```

## デプロイ

### Herokuへデプロイ

```bash
heroku create <app-name>
git push heroku main
```

### Vercel（フロントエンドのみ）

バックエンドはVercel Functions で対応可能ですが、SQLiteは永続化が難しいため、
本番環境ではPostgreSQLなどのマネージドDB に切り替えることをお勧めします。

## ライセンス

MIT
