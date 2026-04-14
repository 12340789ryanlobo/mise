CREATE TABLE saved_recipes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL,
  recipe_id text NOT NULL,
  recipe_name text NOT NULL,
  recipe_thumbnail text NOT NULL,
  category text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT '',
  difficulty text NOT NULL DEFAULT 'medium',
  saved_at timestamptz DEFAULT now(),
  UNIQUE(user_id, recipe_id)
);

ALTER TABLE saved_recipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own recipes"
  ON saved_recipes FOR SELECT
  USING (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can insert own recipes"
  ON saved_recipes FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can delete own recipes"
  ON saved_recipes FOR DELETE
  USING (auth.jwt() ->> 'sub' = user_id);

CREATE TABLE user_preferences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL UNIQUE,
  cuisines text[] NOT NULL DEFAULT '{}',
  categories text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own preferences"
  ON user_preferences FOR SELECT
  USING (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can upsert own preferences"
  ON user_preferences FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  USING (auth.jwt() ->> 'sub' = user_id);
