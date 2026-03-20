-- ============================================
-- Plush ID Bank - Supabase 資料庫設定
-- ============================================
-- 請在 Supabase Dashboard > SQL Editor 中
-- 按順序執行以下 4 個步驟
-- ============================================


-- ============================================
-- 步驟 1: 建立 profiles 表（用戶資料）
-- ============================================

CREATE TABLE profiles (
  id       UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role     TEXT NOT NULL DEFAULT 'viewer'
    CHECK (role IN ('admin', 'editor', 'viewer'))
);

-- 啟用 Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 所有已登入用戶可查看所有 profiles
CREATE POLICY "profiles_select" ON profiles
  FOR SELECT TO authenticated USING (true);

-- 用戶只能修改自己的 profile
CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 允許新用戶在註冊時建立自己的 profile
CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Admin 可以更新任何人的角色
CREATE POLICY "profiles_admin_update" ON profiles
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );


-- ============================================
-- 步驟 2: 建立 plush_toys 表（毛絨公仔主表）
-- ============================================

CREATE TABLE plush_toys (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  id_number     TEXT UNIQUE NOT NULL,          -- "PLUSH-0001" 格式，自動產生
  name          TEXT NOT NULL,                 -- 名字
  birthday      DATE,                          -- 生日
  origin        TEXT,                          -- 戶籍
  species       TEXT NOT NULL,                 -- 品種/物種
  height_cm     NUMERIC(5,1),                  -- 身高 (cm)
  weight_g      NUMERIC(7,1),                  -- 體重 (g)
  personality   TEXT[] DEFAULT '{}',           -- 性格標籤
  acquired_date DATE,                          -- 入住日期
  source        TEXT,                          -- 來源
  photo_front   TEXT,                          -- Cloudinary public_id (正面)
  photo_side    TEXT,                          -- Cloudinary public_id (側面)
  photo_back    TEXT,                          -- Cloudinary public_id (背面)
  notes         TEXT,                          -- 備註
  created_by    UUID REFERENCES profiles(id),  -- 建立者
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

-- 索引
CREATE INDEX idx_plush_toys_id_number ON plush_toys (id_number);
CREATE INDEX idx_plush_toys_species ON plush_toys (species);
CREATE INDEX idx_plush_toys_name ON plush_toys (name);

-- 啟用 Row Level Security
ALTER TABLE plush_toys ENABLE ROW LEVEL SECURITY;

-- 所有人（含未登入）可瀏覽公仔
CREATE POLICY "plush_toys_select" ON plush_toys
  FOR SELECT USING (true);

-- editor 和 admin 可新增
CREATE POLICY "plush_toys_insert" ON plush_toys
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
  );

-- editor 和 admin 可修改
CREATE POLICY "plush_toys_update" ON plush_toys
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
  );

-- 只有 admin 可刪除
CREATE POLICY "plush_toys_delete" ON plush_toys
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );


-- ============================================
-- 步驟 3: 自動更新 updated_at 觸發器
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER plush_toys_updated_at
  BEFORE UPDATE ON plush_toys
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- ============================================
-- 步驟 4: 自動產生 id_number 觸發器
-- ============================================

CREATE OR REPLACE FUNCTION generate_id_number()
RETURNS TRIGGER AS $$
DECLARE
  max_num INTEGER;
BEGIN
  IF NEW.id_number IS NULL OR NEW.id_number = '' THEN
    SELECT COALESCE(MAX(
      CAST(REPLACE(id_number, 'PLUSH-', '') AS INTEGER)
    ), 0) + 1 INTO max_num FROM plush_toys;
    NEW.id_number = 'PLUSH-' || LPAD(max_num::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER plush_toys_auto_id
  BEFORE INSERT ON plush_toys
  FOR EACH ROW
  EXECUTE FUNCTION generate_id_number();


-- ============================================
-- 設定完成後：把第一個用戶設為 admin
-- ============================================
-- 註冊帳號後，執行以下指令（把 '你的用戶名' 換成你的）：
--
-- UPDATE profiles SET role = 'admin' WHERE username = '你的用戶名';
